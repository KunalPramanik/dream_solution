/**
 * In-process Runtime Metrics & SLI/SLO Telemetry Tracker
 */

const globalForMetrics = globalThis;
if (!globalForMetrics.__dsMetrics) {
  globalForMetrics.__dsMetrics = {
    startedAt: Date.now(),
    requestsTotal: 0,
    errorsTotal: 0,
    latenciesMs: [],
  };
}

export const SLO_TARGETS = {
  availabilityPct: 99.9,
  p95LatencyMs: 500,
  maxErrorRatePct: 0.5,
};

export function recordMetric(durationMs, isError = false) {
  const m = globalForMetrics.__dsMetrics;
  m.requestsTotal += 1;
  if (isError) m.errorsTotal += 1;
  m.latenciesMs.push(Number(durationMs) || 0);
  if (m.latenciesMs.length > 1000) m.latenciesMs.shift();
}

export function getMetricsSnapshot() {
  const m = globalForMetrics.__dsMetrics;
  const sorted = [...m.latenciesMs].sort((a, b) => a - b);
  const p50 = sorted[Math.floor(sorted.length * 0.5)] || 0;
  const p95 = sorted[Math.floor(sorted.length * 0.95)] || 0;
  const mem = process.memoryUsage();
  return {
    uptimeSeconds: Math.round(process.uptime()),
    requestsTotal: m.requestsTotal,
    errorsTotal: m.errorsTotal,
    latencyMs: { p50: Number(p50.toFixed(2)), p95: Number(p95.toFixed(2)) },
    memoryMb: {
      rss: Math.round(mem.rss / 1024 / 1024),
      heapUsed: Math.round(mem.heapUsed / 1024 / 1024),
    },
    sloTargets: SLO_TARGETS,
  };
}

export default { recordMetric, getMetricsSnapshot, SLO_TARGETS };
