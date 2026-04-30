const state = {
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

export function getState() {
  return state;
}

export function getConfig() {
  return { ...state.config };
}

export function setConfig(partial) {
  state.config = { ...state.config, ...partial };
  return getConfig();
}

export function getPreferredIps() {
  return [...state.preferredIps];
}

export function setPreferredIps(items) {
  state.preferredIps = [...items];
  return getPreferredIps();
}

export function addPreferredIps(items) {
  state.preferredIps = [...state.preferredIps, ...items];
  return getPreferredIps();
}

export function clearPreferredIps() {
  state.preferredIps = [];
  return [];
}
