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

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* PIN Code Fast Search Header */}
      <div
        style={{
          display: "flex",
          gap: 12,
          alignItems: "center",
          background: "#121823",
          padding: "10px 14px",
          borderRadius: 12,
          border: "1px solid rgba(46, 230, 214, 0.2)",
        }}
      >
        <div style={{ flex: 1 }}>
          <label style={{ fontSize: 11, color: "var(--text-muted, #8a98ad)", display: "block", marginBottom: 4, fontFamily: "monospace" }}>
            [AUTO-FILL] POSTAL PIN CODE
          </label>
          <input
            type="text"
            value={pinCode}
            onChange={handlePinChange}
            placeholder="e.g. 713101"
            maxLength={6}
            style={{
              width: "100%",
              background: "#0A0E14",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "var(--color-primary, #2ee6d6)",
              padding: "8px 12px",
              borderRadius: 8,
              fontSize: 14,
              fontFamily: "monospace",
              letterSpacing: 2,
            }}
          />
        </div>
        {pinResolving && (
          <span style={{ fontSize: 11, color: "var(--color-primary, #2ee6d6)", fontFamily: "monospace" }}>
            SEARCHING...
          </span>
        )}
        {policeStation && (
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: 11, color: "var(--text-muted, #8a98ad)", display: "block", marginBottom: 4, fontFamily: "monospace" }}>
              POLICE STATION
            </label>
            <div style={{ fontSize: 13, color: "var(--text-primary, #e8eef7)", fontFamily: "monospace" }}>{policeStation}</div>
          </div>
        )}
      </div>

      {/* Grid of Cascading Selectors */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {/* 1. State Selector */}
        <div>
          <label style={{ fontSize: 12, color: "var(--text-muted, #8a98ad)", display: "block", marginBottom: 6 }}>
            State / UT (Pan-India)
          </label>
          <select
            value={selectedState}
            onChange={(e) => {
              setSelectedState(e.target.value);
              setSelectedDistrict("");
              setSelectedBlock("");
              setSelectedVillage("");
              emitChange({ stateId: e.target.value, districtId: "", blockId: "", villageId: "" });
            }}
            style={{
              width: "100%",
              background: "#121823",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "var(--text-primary, #e8eef7)",
              padding: "10px 12px",
              borderRadius: 10,
              fontSize: 13,
            }}
          >
            {states.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.type === "UT" ? "UT" : `${s.districtCount} Districts`})
              </option>
            ))}
          </select>
        </div>

        {/* 2. District Selector */}
        <div>
          <label style={{ fontSize: 12, color: "var(--text-muted, #8a98ad)", display: "block", marginBottom: 6 }}>
            District
          </label>
          <select
            value={selectedDistrict}
            onChange={(e) => {
              setSelectedDistrict(e.target.value);
              setSelectedBlock("");
              setSelectedVillage("");
              emitChange({ districtId: e.target.value, blockId: "", villageId: "" });
            }}
            style={{
              width: "100%",
              background: "#121823",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "var(--text-primary, #e8eef7)",
              padding: "10px 12px",
              borderRadius: 10,
              fontSize: 13,
            }}
          >
            <option value="">-- Select District --</option>
            {districts.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} {d.headquarters ? `(HQ: ${d.headquarters})` : ""}
              </option>
            ))}
          </select>
        </div>

        {/* 3. Block / Municipality Selector */}
        <div>
          <label style={{ fontSize: 12, color: "var(--text-muted, #8a98ad)", display: "block", marginBottom: 6 }}>
            Block / Municipality
          </label>
          <select
            value={selectedBlock}
            disabled={!selectedDistrict}
            onChange={(e) => {
              setSelectedBlock(e.target.value);
              setSelectedVillage("");
              emitChange({ blockId: e.target.value, villageId: "" });
            }}
            style={{
              width: "100%",
              background: "#121823",
              border: "1px solid rgba(255,255,255,0.12)",
              color: selectedDistrict ? "#E8EEF7" : "#555",
              padding: "10px 12px",
              borderRadius: 10,
              fontSize: 13,
            }}
          >
            <option value="">-- Select Block / Municipality --</option>
            {blocks.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} [{b.type}]
              </option>
            ))}
          </select>
        </div>

        {/* 4. Village / Locality / Ward Selector */}
        <div>
          <label style={{ fontSize: 12, color: "var(--text-muted, #8a98ad)", display: "block", marginBottom: 6 }}>
            Village / Gram Panchayat / Ward
          </label>
          <select
            value={selectedVillage}
            disabled={!selectedBlock}
            onChange={(e) => handleVillageSelect(e.target.value)}
            style={{
              width: "100%",
              background: "#121823",
              border: "1px solid rgba(255,255,255,0.12)",
              color: selectedBlock ? "#E8EEF7" : "#555",
              padding: "10px 12px",
              borderRadius: 10,
              fontSize: 13,
            }}
          >
            <option value="">-- Select Village / Locality --</option>
            {villages.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} {v.gp ? `(${v.gp})` : ""} {v.boothCount ? `- ${v.boothCount} Booths` : ""}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 5. Polling Booth / Exam Vault / Pandal Venue Selector (if available) */}
      {venues.length > 0 && (
        <div style={{ background: "#0D131D", padding: 12, borderRadius: 10, border: "1px solid rgba(108, 123, 255, 0.25)" }}>
          <label style={{ fontSize: 11, color: "#6C7BFF", display: "block", marginBottom: 6, fontFamily: "monospace" }}>
            [SPECIALIZED VENUE: ELECTION / EXAM / PUJA]
          </label>
          <select
            value={selectedVenue}
            onChange={(e) => {
              setSelectedVenue(e.target.value);
              emitChange({ venueId: e.target.value });
            }}
            style={{
              width: "100%",
              background: "#121823",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "var(--text-primary, #e8eef7)",
              padding: "10px 12px",
              borderRadius: 8,
              fontSize: 13,
            }}
          >
            <option value="">-- Select Assigned Venue --</option>
            {venues.map((ven) => (
              <option key={ven.id} value={ven.id}>
                {ven.name} [{ven.category}] (CCTV Target: {ven.cctvRequirement} cams)
              </option>
            ))}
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
            color: "var(--color-primary, #2ee6d6)",
            fontSize: 12,
            fontFamily: "monospace",
            cursor: "pointer",
            textDecoration: "underline",
          }}
        >
          + Add Missing Village / Locality (Review Workflow)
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
            background: "rgba(0,0,0,0.75)",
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
              background: "#121823",
              border: "1px solid rgba(46, 230, 214, 0.3)",
              borderRadius: 16,
              padding: 24,
              maxWidth: 440,
              width: "100%",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <h4 style={{ margin: 0, color: "var(--text-primary, #e8eef7)", fontSize: 16 }}>Add Missing Location</h4>
              <button
                type="button"
                onClick={() => setCustomModalOpen(false)}
                style={{ background: "none", border: "none", color: "var(--text-muted, #8a98ad)", fontSize: 18, cursor: "pointer" }}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleAddCustomLocation} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div>
                <label style={{ fontSize: 11, color: "var(--text-muted, #8a98ad)", display: "block", marginBottom: 4 }}>
                  Location Type
                </label>
                <select
                  value={customType}
                  onChange={(e) => setCustomType(e.target.value)}
                  style={{
                    width: "100%",
                    background: "#0A0E14",
                    border: "1px solid rgba(255,255,255,0.12)",
                    color: "var(--text-primary, #e8eef7)",
                    padding: "8px 12px",
                    borderRadius: 8,
                    fontSize: 13,
                  }}
                >
                  <option value="VILLAGE">Village / Mouza</option>
                  <option value="LOCALITY">Urban Locality / Ward</option>
                  <option value="BOOTH">Polling Booth</option>
                  <option value="PUJA_PANDAL">Puja Pandal Venue</option>
                  <option value="EXAM_CENTRE">Exam Vault / Centre</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: 11, color: "var(--text-muted, #8a98ad)", display: "block", marginBottom: 4 }}>
                  Official Name
                </label>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="e.g. Nabagram North Pandal"
                  required
                  style={{
                    width: "100%",
                    background: "#0A0E14",
                    border: "1px solid rgba(255,255,255,0.12)",
                    color: "var(--text-primary, #e8eef7)",
                    padding: "8px 12px",
                    borderRadius: 8,
                    fontSize: 13,
                  }}
                />
              </div>

              {customSuccess && (
                <div style={{ color: "var(--color-success, #3ddc84)", fontSize: 12, fontFamily: "monospace" }}>
                  {customSuccess}
                </div>
              )}

              <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
                <button
                  type="button"
                  onClick={() => setCustomModalOpen(false)}
                  style={{
                    flex: 1,
                    background: "rgba(255,255,255,0.06)",
                    border: "none",
                    color: "var(--text-muted, #8a98ad)",
                    padding: "10px",
                    borderRadius: 8,
                    fontSize: 13,
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    flex: 1,
                    background: "linear-gradient(135deg, #2EE6D6, #6C7BFF)",
                    border: "none",
                    color: "#0A0E14",
                    fontWeight: 600,
                    padding: "10px",
                    borderRadius: 8,
                    fontSize: 13,
                    cursor: "pointer",
                  }}
                >
                  Submit for Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
