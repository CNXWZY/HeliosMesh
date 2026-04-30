export function boundedFallback(lanes, maxDepth = 2) {
  const attempts = [];
  for (let i = 0; i < lanes.length && i <= maxDepth; i += 1) {
    attempts.push({ lane: lanes[i], depth: i, reason: i === 0 ? "PRIMARY" : "FALLBACK" });
  }

  if (attempts.length === 0) {
    return { ok: false, reason: "CHAIN_EXHAUSTED", attempts };
  }

  return { ok: true, reason: "BOUNDED_CHAIN_READY", attempts };
}
