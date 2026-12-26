"use client";
import React, { useState } from "react";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { Badge } from "../ui/Badge";
import { Field } from "../ui/Field";

export function LaptopConfigSheet() {
  const [config, setConfig] = useState({
    processor: "Intel Core i5-1135G7 @ 2.40GHz",
    ramGB: 16,
    storageGB: 512,
    storageType: "NVMe SSD",
    os: "Windows 11 Pro 64-bit",
    gpu: "Intel Iris Xe Graphics",
    purpose: "WEBCASTING_CONTROL_ROOM",
  });

  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleEvaluate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/v1/inventory/config-eval", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "evaluate",
          templateKey: config.purpose === "WEBCASTING_CONTROL_ROOM" ? "WEBCASTING_LAPTOP" : "EXAM_PROCTORING_PC",
          config: {
            ...config,
            ramGB: Number(config.ramGB),
            storageGB: Number(config.storageGB),
          },
        }),
      });
      const data = await res.json();
      if (data.evaluation) {
        setEvaluation(data.evaluation);
      }
    } catch (err) {
      alert("Evaluation failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card
      title="IT Workstation Configuration Evaluator"
      subtitle="Automated diagnostic test verifying laptop & PC hardware meets election webcasting and exam proctoring thresholds"
    >
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.2fr) minmax(300px, 1fr)", gap: 24 }}>
        <form onSubmit={handleEvaluate} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Field label="Workstation Purpose" style={{ marginBottom: 0 }}>
            <Select
              value={config.purpose}
              onChange={(val) => setConfig({ ...config, purpose: val })}
              placeholder=""
              options={[
                { value: "WEBCASTING_CONTROL_ROOM", label: "16-Channel Webcasting Control Room" },
                { value: "EXAM_PROCTORING_PC", label: "Exam Proctoring & Live Monitoring Station" },
                { value: "DATA_ENTRY_DESK", label: "High-Volume Registration Desk" },
              ]}
            />
          </Field>

          <Field label="Processor (CPU)">
            <Input
              value={config.processor}
              onChange={(e) => setConfig({ ...config, processor: e.target.value })}
              placeholder="e.g. Intel Core i5 or Ryzen 5"
            />
          </Field>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="System RAM (GB)">
              <Input
                type="number"
                min={4}
                max={128}
                value={config.ramGB}
                onChange={(e) => setConfig({ ...config, ramGB: e.target.value })}
              />
            </Field>

            <Field label="Storage (GB)">
              <Input
                type="number"
                min={128}
                max={4096}
                value={config.storageGB}
                onChange={(e) => setConfig({ ...config, storageGB: e.target.value })}
              />
            </Field>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Storage Technology" style={{ marginBottom: 0 }}>
              <Select
                value={config.storageType}
                onChange={(val) => setConfig({ ...config, storageType: val })}
                placeholder=""
                options={[
                  { value: "NVMe SSD", label: "High-Speed NVMe M.2 SSD" },
                  { value: "SATA SSD", label: "SATA Solid-State Drive" },
                  { value: "HDD", label: "Mechanical Hard Disk Drive (5400/7200 RPM)" },
                ]}
              />
            </Field>

            <Field label="Operating System">
              <Input
                value={config.os}
                onChange={(e) => setConfig({ ...config, os: e.target.value })}
                placeholder="e.g. Windows 11 Pro 64-bit"
              />
            </Field>
          </div>

          <Button type="submit" variant="primary" size="md" loading={loading} style={{ marginTop: 8 }}>
            Run Specification Evaluation →
          </Button>
        </form>

        {/* Evaluation Output Card */}
        <div
          style={{
            background: "var(--color-surface-2)",
            border: "1px solid var(--color-border)",
            borderRadius: 12,
            padding: 20,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: "var(--color-text)" }}>Diagnostic Result</span>
            {evaluation && (
              <Badge
                status={evaluation.passed ? "success" : "danger"}
                label={evaluation.passed ? "✓ PASS - APPROVED" : "✕ FAIL - SHORTFALL"}
              />
            )}
          </div>

          {evaluation ? (
            <div style={{ fontSize: 13, lineHeight: 1.6, color: "var(--color-text)" }}>
              <div style={{ marginBottom: 12 }}>
                <b>Overall Score:</b> {evaluation.score || 100}%
              </div>

              {evaluation.shortfalls && evaluation.shortfalls.length > 0 ? (
                <div style={{ marginBottom: 12 }}>
                  <div style={{ color: "var(--color-danger)", fontWeight: 600, marginBottom: 4 }}>
                    Identified Shortfalls:
                  </div>
                  <ul style={{ paddingLeft: 18, color: "var(--color-danger)", margin: 0 }}>
                    {evaluation.shortfalls.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div style={{ color: "var(--color-success)", fontWeight: 600, marginBottom: 12 }}>
                  ✓ Hardware satisfies all minimum and recommended throughput specs for high-bitrate multi-channel
                  encoding.
                </div>
              )}

              <div
                style={{
                  borderTop: "1px dashed var(--color-border-subtle)",
                  paddingTop: 10,
                  fontSize: 11,
                  color: "var(--color-text-muted)",
                }}
              >
                Evaluation Timestamp: {new Date().toLocaleTimeString()} IST • Verified against Template Matrix
              </div>
            </div>
          ) : (
            <div
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                color: "var(--color-text-muted)",
                fontSize: 13,
              }}
            >
              Enter hardware specifications and click Evaluate to verify deployment suitability.
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
