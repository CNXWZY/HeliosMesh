import { scoreCandidates } from "../health/scoring.js";

export function chooseCandidate(candidates, options = {}) {
  const asnCap = Number(options.asnCap ?? 0.45);
  const stalenessMs = Number(options.stalenessMs ?? 300000);
  const nowMs = Number(options.nowMs ?? Date.now());

  if (!Array.isArray(candidates) || candidates.length === 0) {
    return { ok: false, reason: "POOL_EMPTY", candidate: null };
  }

  const validStruct = candidates.filter(
    (c) => c && typeof c.host === "string" && Number.isFinite(Number(c.latencyMs))
  );
  if (!validStruct.length) {
    return { ok: false, reason: "NO_VALID_CANDIDATE", candidate: null };
  }

  const scored = scoreCandidates(validStruct, nowMs, stalenessMs);
  const healthyOrDegraded = scored.filter((c) => c.state !== "stale" && c.state !== "quarantined");
  if (!healthyOrDegraded.length) {
    return { ok: false, reason: "STALE_DATA", candidate: null };
  }

  const asnCount = new Map();
  for (const c of healthyOrDegraded) {
    asnCount.set(c.asn, (asnCount.get(c.asn) ?? 0) + 1);
  }

  const maxShare = Math.max(...Array.from(asnCount.values())) / healthyOrDegraded.length;
  const sorted = [...healthyOrDegraded].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.latencyMs !== b.latencyMs) return a.latencyMs - b.latencyMs;
    return `${a.host}:${a.port}`.localeCompare(`${b.host}:${b.port}`);
  });

  const candidate = sorted[0];
  if (maxShare > asnCap) {
    return {
      ok: true,
      reason: "DEGRADED_ASN_CONCENTRATION",
      candidate,
      stats: { maxShare, asnCap, considered: healthyOrDegraded.length },
    };
  }

  return {
    ok: true,
    reason: "PRIMARY_POLICY",
    candidate,
    stats: { maxShare, asnCap, considered: healthyOrDegraded.length },
  };
}
