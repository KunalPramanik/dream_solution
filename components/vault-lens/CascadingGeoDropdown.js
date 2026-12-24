"use client";
import React, { useState, useEffect } from "react";

export default function CascadingGeoDropdown({ value, onChange, token }) {
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [villages, setVillages] = useState([]);
  const [venues, setVenues] = useState([]);

  const [selectedState, setSelectedState] = useState(value?.stateId || "WB");
  const [selectedDistrict, setSelectedDistrict] = useState(value?.districtId || "");
  const [selectedBlock, setSelectedBlock] = useState(value?.blockId || "");
  const [selectedVillage, setSelectedVillage] = useState(value?.villageId || "");
  const [selectedVenue, setSelectedVenue] = useState(value?.venueId || "");
  const [pinCode, setPinCode] = useState(value?.pin || "");
  const [policeStation, setPoliceStation] = useState(value?.policeStation || "");
  const [customStateName, setCustomStateName] = useState("");
  const [customDistrictName, setCustomDistrictName] = useState("");
  const [customBlockName, setCustomBlockName] = useState("");
  const [customVillageName, setCustomVillageName] = useState("");
  const [customPsMode, setCustomPsMode] = useState(false);

  const [loading, setLoading] = useState(false);
  const [pinResolving, setPinResolving] = useState(false);
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customType, setCustomType] = useState("VILLAGE");
  const [customSuccess, setCustomSuccess] = useState("");

  // 1. Load States on mount
  useEffect(() => {
    async function loadStates() {
      try {
        const cached = localStorage.getItem("ds_geo_states");
        if (cached) {
          setStates(JSON.parse(cached));
          return;
        }
        const res = await fetch("/api/v1/geo/hierarchy?level=states");
        const data = await res.json();
        if (data.success && data.states) {
          setStates(data.states);
          localStorage.setItem("ds_geo_states", JSON.stringify(data.states));
        }
      } catch (err) {}
    }
    loadStates();
  }, []);

  // 2. Load Districts when state changes
  useEffect(() => {
    if (!selectedState) return;
    async function loadDistricts() {
      setLoading(true);
      try {
        const cacheKey = `ds_geo_districts_${selectedState}`;
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
          setDistricts(JSON.parse(cached));
          setLoading(false);
          return;
        }
        const res = await fetch(`/api/v1/geo/hierarchy?level=districts&stateId=${selectedState}`);
        const data = await res.json();
        if (data.success && data.districts) {
          setDistricts(data.districts);
          localStorage.setItem(cacheKey, JSON.stringify(data.districts));
        }
      } catch (err) {
      } finally {
        setLoading(false);
      }
    }
    loadDistricts();
  }, [selectedState]);

  // 3. Load Blocks when district changes
  useEffect(() => {
    if (!selectedDistrict) {
      setBlocks([]);
      return;
    }
    async function loadBlocks() {
      setLoading(true);
      try {
        const res = await fetch(`/api/v1/geo/hierarchy?level=blocks&districtId=${selectedDistrict}`);
        const data = await res.json();
        if (data.success && data.blocks) {
          setBlocks(data.blocks);
        }
      } catch (err) {
      } finally {
        setLoading(false);
      }
    }
    loadBlocks();
  }, [selectedDistrict]);

  // 4. Load Villages when block changes
  useEffect(() => {
    if (!selectedBlock) {
      setVillages([]);
      return;
    }
    async function loadVillages() {
      setLoading(true);
      try {
        const res = await fetch(`/api/v1/geo/hierarchy?level=villages&blockId=${selectedBlock}`);
        const data = await res.json();
        if (data.success && data.villages) {
          setVillages(data.villages);
        }
      } catch (err) {
      } finally {
        setLoading(false);
      }
    }
    loadVillages();
  }, [selectedBlock]);

  // 5. Load Venues when village changes
  useEffect(() => {
    if (!selectedVillage) {
      setVenues([]);
      return;
    }
    async function loadVenues() {
      try {
        const res = await fetch(`/api/v1/geo/hierarchy?level=venues&villageId=${selectedVillage}`);
        const data = await res.json();
        if (data.success && data.venues) {
          setVenues(data.venues);
        }
      } catch (err) {}
    }
    loadVenues();
  }, [selectedVillage]);

  // Handle PIN auto-resolution
  const handlePinChange = async (e) => {
    const val = e.target.value.replace(/\D/g, "").slice(0, 6);
    setPinCode(val);

    if (val.length === 6) {
      setPinResolving(true);
      try {
        const res = await fetch(`/api/v1/geo/search?pin=${val}`);
        const data = await res.json();
        if (data.success && data.data) {
          const info = data.data;
          setSelectedState("WB");
          if (info.districtId) setSelectedDistrict(info.districtId);
          if (info.blockId) setSelectedBlock(info.blockId);
          if (info.policeStation) setPoliceStation(info.policeStation);

          emitChange({
            stateId: "WB",
            districtId: info.districtId,
            districtName: info.district,
            blockId: info.blockId,
            blockName: info.block,
            pin: val,
            policeStation: info.policeStation,
          });
        }
      } catch (err) {
      } finally {
        setPinResolving(false);
      }
    }
  };

  const emitChange = (updates) => {
    if (onChange) {
      onChange({
        stateId: selectedState,
        districtId: selectedDistrict,
        blockId: selectedBlock,
        villageId: selectedVillage,
        venueId: selectedVenue,
        pin: pinCode,
        policeStation,
        ...updates,
      });
    }
  };

  const handleVillageSelect = (villageId) => {
    setSelectedVillage(villageId);
    const found = villages.find((v) => v.id === villageId);
    if (found) {
      if (found.pin) setPinCode(found.pin);
      if (found.policeStation) setPoliceStation(found.policeStation);
      emitChange({
        villageId,
        villageName: found.name,
        pin: found.pin || pinCode,
        policeStation: found.policeStation || policeStation,
      });
    }
  };

  const handleAddCustomLocation = async (e) => {
    e.preventDefault();
    if (!customName.trim()) return;

    try {
      const parentId = selectedBlock || selectedDistrict || selectedState;
      const res = await fetch("/api/v1/geo/custom", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify({
          parentId,
          name: customName.trim(),
          type: customType,
          pin: pinCode,
          policeStation,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setCustomSuccess("Custom location submitted! Pending Owner activation.");
        setTimeout(() => {
          setCustomModalOpen(false);
          setCustomSuccess("");
          setCustomName("");
        }, 1500);
      }
    } catch (err) {}
  };

  const controlStyle = (isDisabled = false) => ({
    width: "100%",
    height: 40,
    minHeight: 40,
    boxSizing: "border-box",
    background: "var(--color-surface)",
    border: "1px solid var(--color-border)",
    color: isDisabled ? "var(--color-text-disabled)" : "var(--color-text)",
    padding: "8px 12px",
    borderRadius: "var(--radius-md)",
    fontSize: 13,
    lineHeight: "20px",
    fontFamily: "inherit",
    outline: "none",
    cursor: isDisabled ? "not-allowed" : "pointer",
  });

  const labelStyle = {
    fontSize: 12,
    fontWeight: 600,
    lineHeight: "18px",
    minHeight: 18,
    color: "var(--color-text)",
    display: "inline-flex",
    alignItems: "center",
    gap: 4,
    marginBottom: 6,
  };

  const openCustomFor = (type) => {
    setCustomType(type);
    setCustomModalOpen(true);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* PIN Code Fast Search Header */}
      <div
        style={{
          display: "flex",
          gap: 12,
          alignItems: "center",
          background: "var(--color-surface)",
          padding: "10px 14px",
          borderRadius: 12,
          border: "1px solid var(--color-border-subtle)",
        }}
      >
        <div style={{ flex: 1 }}>
          <label style={{ ...labelStyle, fontSize: 11, color: "var(--color-text-muted)", marginBottom: 4 }}>
            Auto-Fill Postal PIN Code
          </label>
          <input
            type="text"
            value={pinCode}
            onChange={handlePinChange}
            placeholder="e.g. 713101"
            maxLength={6}
            style={{
              ...controlStyle(false),
              color: "var(--color-primary)",
              fontSize: 14,
              fontFamily: "var(--font-mono)",
              letterSpacing: 2,
            }}
          />
        </div>
        {pinResolving && (
          <span style={{ fontSize: 11, color: "var(--color-primary)", fontFamily: "var(--font-mono)" }}>
            SEARCHING...
          </span>
        )}
        {policeStation && (
          <div style={{ flex: 1 }}>
            <label style={{ ...labelStyle, fontSize: 11, color: "var(--color-text-muted)", marginBottom: 4 }}>
              Police Station
            </label>
            <div style={{ fontSize: 13, color: "var(--color-text)", fontWeight: 600 }}>{policeStation}</div>
          </div>
        )}
      </div>

      {/* Grid of Cascading Selectors */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, alignItems: "start" }}>
        {/* 1. State Selector */}
        <div>
          <label style={labelStyle}>
            <span>State / UT (Pan-India)</span>
            <span style={{ color: "var(--color-danger)" }}>*</span>
          </label>
          <select
            value={selectedState}
            onChange={(e) => {
              const val = e.target.value;
              setSelectedState(val);
              setSelectedDistrict("");
              setSelectedBlock("");
              setSelectedVillage("");
              if (val === "__custom__") {
                emitChange({
                  stateId: "__custom__",
                  stateName: customStateName,
                  districtId: "",
                  blockId: "",
                  villageId: "",
                });
              } else {
                const found = states.find((s) => s.id === val);
                emitChange({ stateId: val, stateName: found?.name || val, districtId: "", blockId: "", villageId: "" });
              }
            }}
            style={controlStyle(false)}
          >
            {states.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.type === "UT" ? "UT" : `${s.districtCount} Districts`})
              </option>
            ))}
            <option value="__custom__">+ Custom State / UT (Add Manual)</option>
          </select>
          {selectedState === "__custom__" && (
            <input
              type="text"
              value={customStateName}
              onChange={(e) => {
                setCustomStateName(e.target.value);
                emitChange({ stateId: "__custom__", stateName: e.target.value });
              }}
              placeholder="Enter custom State / UT name"
              style={{ ...controlStyle(false), marginTop: 6 }}
            />
          )}
        </div>

        {/* 2. District Selector */}
        <div>
          <label style={labelStyle}>
            <span>District</span>
            <span style={{ color: "var(--color-danger)" }}>*</span>
          </label>
          <select
            value={selectedDistrict}
            onChange={(e) => {
              const val = e.target.value;
              setSelectedDistrict(val);
              setSelectedBlock("");
              setSelectedVillage("");
              if (val === "__custom__") {
                emitChange({ districtId: "__custom__", districtName: customDistrictName, blockId: "", villageId: "" });
              } else {
                const found = districts.find((d) => d.id === val);
                emitChange({ districtId: val, districtName: found?.name || "", blockId: "", villageId: "" });
              }
            }}
            style={controlStyle(false)}
          >
            <option value="">-- Select District --</option>
            {districts.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} {d.headquarters ? `(HQ: ${d.headquarters})` : ""}
              </option>
            ))}
            <option value="__custom__">+ Custom District (Add Manual)</option>
          </select>
          {selectedDistrict === "__custom__" && (
            <input
              type="text"
              value={customDistrictName}
              onChange={(e) => {
                setCustomDistrictName(e.target.value);
                emitChange({ districtId: "__custom__", districtName: e.target.value });
              }}
              placeholder="Enter custom District name"
              style={{ ...controlStyle(false), marginTop: 6 }}
            />
          )}
        </div>

        {/* 3. Block / Municipality Selector */}
        <div>
          <label style={labelStyle}>
            <span>Block / Municipality</span>
          </label>
          <select
            value={selectedBlock}
            disabled={!selectedDistrict}
            onChange={(e) => {
              const val = e.target.value;
              setSelectedBlock(val);
              setSelectedVillage("");
              if (val === "__custom__") {
                emitChange({ blockId: "__custom__", blockName: customBlockName, villageId: "" });
              } else {
                const found = blocks.find((b) => b.id === val);
                emitChange({ blockId: val, blockName: found?.name || "", villageId: "" });
              }
            }}
            style={controlStyle(!selectedDistrict)}
          >
            <option value="">-- Select Block / Municipality --</option>
            {blocks.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} [{b.type}]
              </option>
            ))}
            <option value="__custom__">+ Custom Block / Municipality (Add Manual)</option>
          </select>
          {selectedBlock === "__custom__" && (
            <input
              type="text"
              value={customBlockName}
              onChange={(e) => {
                setCustomBlockName(e.target.value);
                emitChange({ blockId: "__custom__", blockName: e.target.value });
              }}
              placeholder="Enter custom Block / Municipality"
              style={{ ...controlStyle(false), marginTop: 6 }}
            />
          )}
        </div>

        {/* 4. Village / Locality / Ward Selector */}
        <div>
          <label style={labelStyle}>
            <span>Village / Gram Panchayat / Ward</span>
          </label>
          <select
            value={selectedVillage}
            disabled={!selectedBlock}
            onChange={(e) => {
              const val = e.target.value;
              if (val === "__custom__") {
                setSelectedVillage("__custom__");
                emitChange({ villageId: "__custom__", villageName: customVillageName });
              } else {
                handleVillageSelect(val);
              }
            }}
            style={controlStyle(!selectedBlock)}
          >
            <option value="">-- Select Village / Locality --</option>
            {villages.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} {v.gp ? `(${v.gp})` : ""} {v.boothCount ? `- ${v.boothCount} Booths` : ""}
              </option>
            ))}
            <option value="__custom__">+ Custom Village / Ward (Add Manual)</option>
          </select>
          {selectedVillage === "__custom__" && (
            <input
              type="text"
              value={customVillageName}
              onChange={(e) => {
                setCustomVillageName(e.target.value);
                emitChange({ villageId: "__custom__", villageName: e.target.value });
              }}
              placeholder="Enter custom Village / Ward / GP"
              style={{ ...controlStyle(false), marginTop: 6 }}
            />
          )}
        </div>

        {/* 5. Police Station (PS) Selector + Custom PS */}
        <div style={{ gridColumn: "1 / -1" }}>
          <label style={labelStyle}>
            <span>Police Station (PS)</span>
          </label>
          <div style={{ display: "grid", gridTemplateColumns: customPsMode ? "1fr 1fr" : "1fr", gap: 8 }}>
            <select
              value={customPsMode ? "__custom__" : policeStation}
              onChange={(e) => {
                if (e.target.value === "__custom__") {
                  setCustomPsMode(true);
                  setPoliceStation("");
                  emitChange({ policeStation: "" });
                } else {
                  setCustomPsMode(false);
                  setPoliceStation(e.target.value);
                  emitChange({ policeStation: e.target.value });
                }
              }}
              style={controlStyle(false)}
            >
              <option value="">-- Select Police Station (or PIN auto-fill) --</option>
              {policeStation && !customPsMode && <option value={policeStation}>{policeStation}</option>}
              <option value="Purbasthali PS">Purbasthali PS</option>
              <option value="Kalna PS">Kalna PS</option>
              <option value="Katwa PS">Katwa PS</option>
              <option value="Bardhaman Sadar PS">Bardhaman Sadar PS</option>
              <option value="Memari PS">Memari PS</option>
              <option value="__custom__">+ Custom Police Station (Add Manual)</option>
            </select>
            {customPsMode && (
              <input
                type="text"
                value={policeStation}
                onChange={(e) => {
                  setPoliceStation(e.target.value);
                  emitChange({ policeStation: e.target.value });
                }}
                placeholder="Enter custom Police Station name"
                style={controlStyle(false)}
              />
            )}
          </div>
        </div>
      </div>

      {/* 5. Polling Booth / Exam Vault / Pandal Venue Selector (if available) */}
      {venues.length > 0 && (
        <div
          style={{
            background: "var(--color-surface)",
            padding: 12,
            borderRadius: 10,
            border: "1px solid var(--color-border-subtle)",
          }}
        >
          <label style={{ ...labelStyle, fontSize: 11, color: "var(--color-primary)" }}>
            Specialized Venue (Election / Exam / Puja)
          </label>
          <select
            value={selectedVenue}
            onChange={(e) => {
              if (e.target.value === "__custom__") return openCustomFor("BOOTH");
              setSelectedVenue(e.target.value);
              emitChange({ venueId: e.target.value });
            }}
            style={controlStyle(false)}
          >
            <option value="">-- Select Assigned Venue --</option>
            {venues.map((ven) => (
              <option key={ven.id} value={ven.id}>
                {ven.name} [{ven.category}] (CCTV Target: {ven.cctvRequirement} cams)
              </option>
            ))}
            <option value="__custom__">+ Custom Venue (Add Manual)</option>
          </select>
        </div>
      )}

      {/* Add Missing Location Trigger Button */}
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button
          type="button"
          onClick={() => setCustomModalOpen(true)}
          style={{
            background: "none",
            border: "none",
            color: "var(--color-primary)",
            fontSize: 12,
            fontWeight: 600,
            cursor: "pointer",
            textDecoration: "underline",
          }}
        >
          + Add Custom State / District / Block / Village
        </button>
      </div>

      {/* Custom Location Modal */}
      {customModalOpen && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(15, 23, 42, 0.65)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: 20,
          }}
        >
          <div
            style={{
              background: "var(--color-surface-raised)",
              border: "1px solid var(--color-border)",
              borderRadius: 16,
              padding: 24,
              maxWidth: 440,
              width: "100%",
              boxShadow: "var(--shadow-3)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <h4 style={{ margin: 0, color: "var(--color-text)", fontSize: 16, fontWeight: 600 }}>
                Add Custom Location
              </h4>
              <button
                type="button"
                onClick={() => setCustomModalOpen(false)}
                style={{
                  background: "none",
                  border: "none",
                  color: "var(--color-text-muted)",
                  fontSize: 18,
                  cursor: "pointer",
                }}
              >
                &times;
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div>
                <label style={labelStyle}>
                  <span>Location Type</span>
                  <span style={{ color: "var(--color-danger)" }}>*</span>
                </label>
                <select value={customType} onChange={(e) => setCustomType(e.target.value)} style={controlStyle(false)}>
                  <option value="STATE">State / UT</option>
                  <option value="DISTRICT">District</option>
                  <option value="BLOCK">Block / Municipality</option>
                  <option value="VILLAGE">Village / Mouza</option>
                  <option value="LOCALITY">Urban Locality / Ward</option>
                  <option value="BOOTH">Polling Booth</option>
                  <option value="PUJA_PANDAL">Puja Pandal Venue</option>
                  <option value="EXAM_CENTRE">Exam Vault / Centre</option>
                </select>
              </div>

              <div>
                <label style={labelStyle}>
                  <span>Official Name</span>
                  <span style={{ color: "var(--color-danger)" }}>*</span>
                </label>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="e.g. Nabagram North Pandal"
                  required
                  style={controlStyle(false)}
                />
              </div>

              {customSuccess && (
                <div style={{ color: "var(--color-success)", fontSize: 12, fontWeight: 600 }}>{customSuccess}</div>
              )}

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 8 }}>
                <button
                  type="button"
                  onClick={() => setCustomModalOpen(false)}
                  style={{
                    background: "var(--color-surface-2)",
                    border: "1px solid var(--color-border)",
                    color: "var(--color-text)",
                    padding: "8px 16px",
                    borderRadius: 8,
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddCustomLocation}
                  style={{
                    background: "var(--color-primary)",
                    border: "none",
                    color: "var(--color-on-primary)",
                    fontWeight: 600,
                    padding: "8px 16px",
                    borderRadius: 8,
                    fontSize: 13,
                    cursor: "pointer",
                  }}
                >
                  Submit for Review
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
