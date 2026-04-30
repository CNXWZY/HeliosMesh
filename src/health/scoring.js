export function isStale(candidate, nowMs, stalenessMs) {
  return nowMs - Number(candidate.observedAt ?? 0) > stalenessMs;
}

export function scoreCandidate(candidate, nowMs, stalenessMs) {
  if (isStale(candidate, nowMs, stalenessMs)) {
    return { score: -Infinity, state: "stale" };
  }
  const successRate = Number(candidate.successRate ?? 0);
  const latencyMs = Number(candidate.latencyMs ?? 9999);
  const score = successRate * 1000 - latencyMs;

  if (successRate >= 0.95 && latencyMs <= 100) {
    return { score, state: "healthy" };
  }
  if (successRate >= 0.7) {
    return { score, state: "degraded" };
  }
  return { score, state: "quarantined" };
}

export function scoreCandidates(candidates, nowMs, stalenessMs) {
  return candidates.map((candidate) => {
    const { score, state } = scoreCandidate(candidate, nowMs, stalenessMs);
    return { ...candidate, score, state };
  });
}
