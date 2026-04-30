const CONFIG_KEY = "heliosmesh:config";
const IPS_KEY = "heliosmesh:preferredIps";

const defaults = {
  config: {
    ENABLE_VLESS: "yes",
    ENABLE_TROJAN: "yes",
    ENABLE_XHTTP: "yes",
    DIVERSITY_ASN_CAP: "0.45",
    MAX_FALLBACK_DEPTH: "2",
    HEALTH_STALENESS_MS: "300000",
    POLICY_VERSION: "v1.0.0",
  },
  preferredIps: [],
};

const memoryState = {
  config: { ...defaults.config },
  preferredIps: [...defaults.preferredIps],
};

async function kvGetJson(kv, key, fallback) {
  if (!kv) return fallback;
  const text = await kv.get(key);
  if (!text) return fallback;
  try {
    return JSON.parse(text);
  } catch {
    return fallback;
  }
}

async function kvPutJson(kv, key, value) {
  if (!kv) return;
  await kv.put(key, JSON.stringify(value));
}

export async function getConfigState(env) {
  if (!env?.C) return { ...memoryState.config };
  const stored = await kvGetJson(env.C, CONFIG_KEY, null);
  if (!stored) {
    await kvPutJson(env.C, CONFIG_KEY, defaults.config);
    return { ...defaults.config };
  }
  return { ...defaults.config, ...stored };
}

export async function setConfigState(env, partial) {
  if (!env?.C) {
    memoryState.config = { ...memoryState.config, ...partial };
    return { ...memoryState.config };
  }
  const curr = await getConfigState(env);
  const next = { ...curr, ...partial };
  await kvPutJson(env.C, CONFIG_KEY, next);
  return next;
}

export async function getPreferredIpsState(env) {
  if (!env?.C) return [...memoryState.preferredIps];
  const stored = await kvGetJson(env.C, IPS_KEY, null);
  if (!stored) {
    await kvPutJson(env.C, IPS_KEY, []);
    return [];
  }
  return Array.isArray(stored) ? stored : [];
}

export async function setPreferredIpsState(env, items) {
  if (!env?.C) {
    memoryState.preferredIps = [...items];
    return [...memoryState.preferredIps];
  }
  await kvPutJson(env.C, IPS_KEY, items);
  return [...items];
}

export async function addPreferredIpsState(env, items) {
  const current = await getPreferredIpsState(env);
  const next = [...current, ...items];
  await setPreferredIpsState(env, next);
  return next;
}

export async function clearPreferredIpsState(env) {
  await setPreferredIpsState(env, []);
  return [];
}
