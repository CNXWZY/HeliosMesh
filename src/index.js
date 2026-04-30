import { getRuntimeConfig } from "./config.js";
import { validateCandidates } from "./registry/validate.js";
import { chooseCandidate } from "./policy/select.js";
import { buildSubscription } from "./subscription/build.js";
import { boundedFallback } from "./runtime/fallback.js";
import { buildSelectionLog, buildAlert } from "./observability/telemetry.js";
import { renderPanel } from "./panel.js";
import { validateConfigInput, validatePreferredIps } from "./state/validators.js";
import {
  getConfigState,
  setConfigState,
  getPreferredIpsState,
  setPreferredIpsState,
  addPreferredIpsState,
  clearPreferredIpsState,
} from "./state/kvStore.js";
import { json, apiError, methodNotAllowed, notFound } from "./http/errors.js";
import { parseJsonOrError } from "./http/parseJson.js";

function routeKey(pathname, method) {
  return `${method} ${pathname}`;
}

const routeMethods = new Map([
  ["/health", ["GET"]],
  ["/panel", ["GET"]],
  ["/api/config", ["GET", "POST"]],
  ["/api/preferred-ips", ["GET", "POST", "PUT", "DELETE"]],
  ["/api/candidates/validate", ["POST"]],
  ["/api/policy/select", ["POST"]],
  ["/api/fallback/plan", ["POST"]],
  ["/sub", ["POST"]],
]);

async function readBody(request) {
  const parsed = await parseJsonOrError(request);
  if (!parsed.ok) return parsed;
  return { ok: true, body: parsed.body ?? {} };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const allowed = routeMethods.get(url.pathname);
    if (!allowed) return notFound();
    if (!allowed.includes(request.method)) return methodNotAllowed(allowed);

    const storedConfig = await getConfigState(env);
    const effectiveEnv = { ...env, ...storedConfig };
    const config = getRuntimeConfig(effectiveEnv);

    if (routeKey(url.pathname, request.method) === "GET /health") {
      return json({ ok: true, project: "HeliosMesh", policyVersion: config.policyVersion });
    }

    if (routeKey(url.pathname, request.method) === "GET /panel") {
      const preferred = await getPreferredIpsState(env);
      const html = renderPanel(storedConfig, preferred.length);
      return new Response(html, { status: 200, headers: { "content-type": "text/html; charset=utf-8" } });
    }

    if (routeKey(url.pathname, request.method) === "GET /api/config") {
      return json({ ok: true, config: storedConfig });
    }

    if (routeKey(url.pathname, request.method) === "POST /api/config") {
      const body = await readBody(request);
      if (!body.ok) return body.response;
      const validated = validateConfigInput(body.body);
      if (!validated.ok) {
        return apiError("INVALID_CONFIG", "Config validation failed", 400, validated.errors);
      }
      const next = await setConfigState(env, validated.normalized);
      return json({ ok: true, config: next });
    }

    if (routeKey(url.pathname, request.method) === "GET /api/preferred-ips") {
      const list = await getPreferredIpsState(env);
      return json({ ok: true, count: list.length, items: list });
    }

    if (routeKey(url.pathname, request.method) === "POST /api/preferred-ips") {
      const body = await readBody(request);
      if (!body.ok) return body.response;
      const validated = validatePreferredIps(body.body ?? []);
      if (validated.rejected.length) {
        return apiError("INVALID_PREFERRED_IPS", "Preferred IP validation failed", 400, {
          rejected: validated.rejected,
          accepted: validated.accepted.length,
        });
      }
      const list = await addPreferredIpsState(env, validated.accepted);
      return json({ ok: true, count: list.length });
    }

    if (routeKey(url.pathname, request.method) === "PUT /api/preferred-ips") {
      const body = await readBody(request);
      if (!body.ok) return body.response;
      const validated = validatePreferredIps(body.body ?? []);
      if (validated.rejected.length) {
        return apiError("INVALID_PREFERRED_IPS", "Preferred IP validation failed", 400, {
          rejected: validated.rejected,
          accepted: validated.accepted.length,
        });
      }
      const list = await setPreferredIpsState(env, validated.accepted);
      return json({ ok: true, count: list.length });
    }

    if (routeKey(url.pathname, request.method) === "DELETE /api/preferred-ips") {
      const body = await readBody(request);
      if (!body.ok) return body.response;
      if (body.body?.all !== true) {
        return apiError("INVALID_DELETE_PAYLOAD", "set { all: true }", 400);
      }
      await clearPreferredIpsState(env);
      return json({ ok: true, count: 0 });
    }

    if (routeKey(url.pathname, request.method) === "POST /api/candidates/validate") {
      const body = await readBody(request);
      if (!body.ok) return body.response;
      const source = body.body?.source ?? { sourceId: "api", trustTier: "medium", provider: "user" };
      const result = validateCandidates(body.body?.candidates ?? [], source);
      return json(result);
    }

    if (routeKey(url.pathname, request.method) === "POST /api/policy/select") {
      const body = await readBody(request);
      if (!body.ok) return body.response;
      const preferred = await getPreferredIpsState(env);
      const merged = [...(body.body?.candidates ?? []), ...preferred];
      const validated = validateCandidates(merged, body.body?.source ?? {});
      const selection = chooseCandidate(validated.accepted, {
        asnCap: config.asnCap,
        stalenessMs: config.healthStalenessMs,
      });
      const selectionLog = buildSelectionLog({
        policyVersion: config.policyVersion,
        reasonCode: selection.reason,
        candidate: selection.candidate,
        stats: selection.stats,
      });
      return json({ ...selection, validated: validated.summary, selectionLog });
    }

    if (routeKey(url.pathname, request.method) === "POST /api/fallback/plan") {
      const body = await readBody(request);
      if (!body.ok) return body.response;
      const plan = boundedFallback(body.body?.lanes ?? [], config.maxFallbackDepth);
      return json(plan);
    }

    if (routeKey(url.pathname, request.method) === "POST /sub") {
      const body = await readBody(request);
      if (!body.ok) return body.response;
      const preferred = await getPreferredIpsState(env);
      const merged = [...(body.body?.candidates ?? []), ...preferred];
      const validated = validateCandidates(
        merged,
        body.body?.source ?? { sourceId: "sub", trustTier: "medium", provider: "user" }
      );
      const selected = chooseCandidate(validated.accepted, {
        asnCap: config.asnCap,
        stalenessMs: config.healthStalenessMs,
      });

      const payload = buildSubscription({
        selected,
        uuid: body.body?.uuid ?? "00000000-0000-0000-0000-000000000000",
        host: body.body?.host ?? url.hostname,
        protocols: {
          vless: config.enableVless,
          trojan: config.enableTrojan,
          xhttp: config.enableXhttp,
        },
      });

      const selectionLog = buildSelectionLog({
        policyVersion: config.policyVersion,
        reasonCode: selected.reason,
        candidate: selected.candidate,
        stats: selected.stats,
      });

      const alerts = [];
      if (validated.anomaly?.anomalous) {
        alerts.push(buildAlert("asn_concentration", "warning", validated.anomaly));
      }

      return new Response(payload, {
        status: 200,
        headers: {
          "content-type": "text/plain; charset=utf-8",
          "x-selection-reason": selected.reason,
          "x-policy-version": config.policyVersion,
          "x-alert-count": String(alerts.length),
          "x-selection-log": JSON.stringify(selectionLog),
        },
      });
    }

    return notFound();
  },
};
