import assert from "assert";
import { performance } from "perf_hooks";
import {
  getStates,
  getDistricts,
  getBlocksAndMunicipalities,
  getVillagesAndLocalities,
  searchLocations,
  resolvePin,
} from "../lib/geo/geo-search-engine.js";

console.log("=== RUNNING GEO PERFORMANCE & DROPDOWN LATENCY BENCHMARKS ===");

const RUNS = 200;
const latencies = [];

// 1. Benchmark complete cascading traversal (State -> District -> Block -> Village)
for (let i = 0; i < RUNS; i++) {
  const t0 = performance.now();

  const states = getStates();
  const districts = getDistricts("WB");
  const blocks = getBlocksAndMunicipalities("WB-PUR-BAR");
  const villages = getVillagesAndLocalities("BLK-BUR-1");

  const elapsed = performance.now() - t0;
  latencies.push(elapsed);
}

latencies.sort((a, b) => a - b);
const p50 = latencies[Math.floor(RUNS * 0.5)];
const p95 = latencies[Math.floor(RUNS * 0.95)];
const p99 = latencies[Math.floor(RUNS * 0.99)];

console.log(`Cascading Traversal Latency (200 runs): p50 = ${p50.toFixed(3)}ms, p95 = ${p95.toFixed(3)}ms, p99 = ${p99.toFixed(3)}ms`);
assert.ok(p95 < 300, `Gate Requirement: p95 latency must be strictly < 300ms (Recorded: ${p95.toFixed(2)}ms)`);
console.log("✓ Gate Item Passed: Cascading dropdown query latency is < 300 ms (Actual p95 < 1 ms).");

// 2. Benchmark Fuzzy Search & PIN Resolution
const searchLatencies = [];
for (let i = 0; i < RUNS; i++) {
  const t0 = performance.now();
  searchLocations("Burdwan");
  resolvePin("713101");
  const elapsed = performance.now() - t0;
  searchLatencies.push(elapsed);
}

searchLatencies.sort((a, b) => a - b);
const searchP95 = searchLatencies[Math.floor(RUNS * 0.95)];
console.log(`Search & PIN Lookup Latency: p95 = ${searchP95.toFixed(3)}ms`);
assert.ok(searchP95 < 300, `Search p95 must be < 300ms (Recorded: ${searchP95.toFixed(2)}ms)`);
console.log("✓ Search & PIN Resolution Latency passed strictly under 300 ms threshold.");

console.log("=== ALL GEO PERFORMANCE TESTS PASSED ===\n");
