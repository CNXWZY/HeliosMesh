function isYesNo(value) {
  return value === "yes" || value === "no";
}

export function validateConfigInput(input) {
  const errors = [];
  const out = {};

  if (input.ENABLE_VLESS !== undefined) {
    if (!isYesNo(input.ENABLE_VLESS)) errors.push("ENABLE_VLESS must be yes/no");
    else out.ENABLE_VLESS = input.ENABLE_VLESS;
  }

  if (input.ENABLE_TROJAN !== undefined) {
    if (!isYesNo(input.ENABLE_TROJAN)) errors.push("ENABLE_TROJAN must be yes/no");
    else out.ENABLE_TROJAN = input.ENABLE_TROJAN;
  }

  if (input.ENABLE_XHTTP !== undefined) {
    if (!isYesNo(input.ENABLE_XHTTP)) errors.push("ENABLE_XHTTP must be yes/no");
    else out.ENABLE_XHTTP = input.ENABLE_XHTTP;
  }

  if (input.DIVERSITY_ASN_CAP !== undefined) {
    const n = Number(input.DIVERSITY_ASN_CAP);
    if (!Number.isFinite(n) || n < 0.01 || n > 1) errors.push("DIVERSITY_ASN_CAP must be between 0.01 and 1");
    else out.DIVERSITY_ASN_CAP = String(n);
  }

  if (input.MAX_FALLBACK_DEPTH !== undefined) {
    const n = Number(input.MAX_FALLBACK_DEPTH);
    if (!Number.isInteger(n) || n < 0 || n > 5) errors.push("MAX_FALLBACK_DEPTH must be integer 0..5");
    else out.MAX_FALLBACK_DEPTH = String(n);
  }

  if (input.HEALTH_STALENESS_MS !== undefined) {
    const n = Number(input.HEALTH_STALENESS_MS);
    if (!Number.isFinite(n) || n < 1000 || n > 86400000) errors.push("HEALTH_STALENESS_MS must be between 1000 and 86400000");
    else out.HEALTH_STALENESS_MS = String(Math.floor(n));
  }

  if (input.POLICY_VERSION !== undefined) {
    const s = String(input.POLICY_VERSION).trim();
    if (!s) errors.push("POLICY_VERSION must be non-empty");
    else out.POLICY_VERSION = s;
  }

  return { ok: errors.length === 0, errors, normalized: out };
}

export function validatePreferredIps(input) {
  const list = Array.isArray(input) ? input : [input];
  const accepted = [];
  const rejected = [];

  for (const item of list) {
    const host = String(item?.host ?? "").trim();
    const port = Number(item?.port);
    const asn = String(item?.asn ?? "").trim().toUpperCase();
    const provider = String(item?.provider ?? "manual").trim();

    if (!host) {
      rejected.push({ item, reason: "INVALID_HOST" });
      continue;
    }
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      rejected.push({ item, reason: "INVALID_PORT" });
      continue;
    }
    if (!asn) {
      rejected.push({ item, reason: "INVALID_ASN" });
      continue;
    }

    accepted.push({ host, port, asn, provider, latencyMs: Number(item?.latencyMs ?? 9999), successRate: Number(item?.successRate ?? 0), observedAt: Number(item?.observedAt ?? Date.now()) });
  }

  return {
    ok: rejected.length === 0,
    accepted,
    rejected,
  };
}
