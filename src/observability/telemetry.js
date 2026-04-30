export function buildSelectionLog({ policyVersion, reasonCode, candidate, stats }) {
  return {
    ts: new Date().toISOString(),
    event: "selection_decision",
    policyVersion,
    reasonCode,
    candidate: candidate
      ? {
          host: candidate.host,
          port: candidate.port,
          asn: candidate.asn,
          provider: candidate.provider,
          trustTier: candidate.trustTier,
          score: candidate.score,
        }
      : null,
    stats,
  };
}

export function buildAlert(event, severity, details = {}) {
  return {
    ts: new Date().toISOString(),
    event,
    severity,
    details,
  };
}
