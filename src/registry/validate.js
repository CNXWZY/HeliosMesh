import { detectAsnAnomaly, enrichCandidate } from "./sourceRegistry.js";

function isValidPort(port) {
  return Number.isInteger(port) && port > 0 && port <= 65535;
}

function toFiniteNumber(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function validateCandidates(candidates, source = {}) {
  const accepted = [];
  const rejected = [];
  const seen = new Set();

  for (const item of candidates) {
    const host = typeof item?.host === "string" ? item.host.trim() : "";
    const asn = typeof item?.asn === "string" ? item.asn.trim().toUpperCase() : "";
    const key = `${host}:${item?.port}:${asn}`;

    if (seen.has(key)) {
      rejected.push({ item, reason: "DUPLICATE" });
      continue;
    }

    if (!host) {
      rejected.push({ item, reason: "INVALID_HOST" });
      continue;
    }

    if (!isValidPort(item.port)) {
      rejected.push({ item, reason: "INVALID_PORT" });
      continue;
    }

    if (!asn) {
      rejected.push({ item, reason: "INVALID_ASN" });
      continue;
    }

    const latencyMs = clamp(toFiniteNumber(item.latencyMs, 9999), 1, 60000);
    const successRate = clamp(toFiniteNumber(item.successRate, 0), 0, 1);
    const observedAt = Math.floor(toFiniteNumber(item.observedAt, Date.now()));

    seen.add(key);
    const normalized = {
      host,
      port: item.port,
      asn,
      provider: String(item.provider ?? "unknown"),
      latencyMs,
      successRate,
      observedAt,
    };
    accepted.push(enrichCandidate(normalized, source));
  }

  const anomaly = detectAsnAnomaly(accepted);

  return {
    accepted,
    rejected,
    anomaly,
    summary: {
      input: candidates.length,
      accepted: accepted.length,
      rejected: rejected.length,
    },
  };
}
