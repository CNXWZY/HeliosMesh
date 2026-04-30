function toFiniteNumber(value, fallback) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function clamp(num, min, max) {
  return Math.min(max, Math.max(min, num));
}

export function getRuntimeConfig(env) {
  const asnCapRaw = toFiniteNumber(env.DIVERSITY_ASN_CAP ?? 0.45, 0.45);
  const fallbackDepthRaw = toFiniteNumber(env.MAX_FALLBACK_DEPTH ?? 2, 2);
  const healthStalenessRaw = toFiniteNumber(env.HEALTH_STALENESS_MS ?? 300000, 300000);

  return {
    enableVless: (env.ENABLE_VLESS ?? "yes") === "yes",
    enableTrojan: (env.ENABLE_TROJAN ?? "yes") === "yes",
    enableXhttp: (env.ENABLE_XHTTP ?? "yes") === "yes",
    asnCap: clamp(asnCapRaw, 0.01, 1),
    maxFallbackDepth: Math.floor(clamp(fallbackDepthRaw, 0, 5)),
    healthStalenessMs: Math.floor(clamp(healthStalenessRaw, 1000, 24 * 60 * 60 * 1000)),
    policyVersion: String(env.POLICY_VERSION ?? "v1.0.0"),
  };
}
