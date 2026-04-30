const TRUST_TIERS = new Set(["high", "medium", "low"]);

export function normalizeSource(source) {
  return {
    sourceId: String(source?.sourceId ?? "unknown"),
    provider: String(source?.provider ?? "unknown"),
    trustTier: TRUST_TIERS.has(source?.trustTier) ? source.trustTier : "low",
    ttlMs: Number(source?.ttlMs ?? 300000),
    cadenceMs: Number(source?.cadenceMs ?? 60000),
  };
}

export function enrichCandidate(candidate, source) {
  const normalizedSource = normalizeSource(source);
  return {
    ...candidate,
    sourceId: normalizedSource.sourceId,
    trustTier: normalizedSource.trustTier,
    provider: candidate.provider ?? normalizedSource.provider,
    observedAt: Number(candidate.observedAt ?? Date.now()),
  };
}

export function detectAsnAnomaly(candidates, cap = 0.8) {
  if (!candidates.length) return { anomalous: false, maxShare: 0 };
  const counts = new Map();
  for (const c of candidates) counts.set(c.asn, (counts.get(c.asn) ?? 0) + 1);
  const maxShare = Math.max(...counts.values()) / candidates.length;
  return { anomalous: maxShare > cap, maxShare };
}
