import { apiError } from "./errors.js";

function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  if (a.length !== b.length) return false;
  let out = 0;
  for (let i = 0; i < a.length; i += 1) {
    out |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return out === 0;
}

export function readBearerToken(request) {
  const auth = request.headers.get("authorization") ?? "";
  if (!auth.toLowerCase().startsWith("bearer ")) return null;
  const token = auth.slice(7).trim();
  return token || null;
}

export function requireAdminToken(request, env) {
  const expected = env?.ADMIN_TOKEN;
  if (!expected || typeof expected !== "string" || expected.trim().length < 16) {
    return {
      ok: false,
      response: apiError(
        "AUTH_NOT_CONFIGURED",
        "Admin authentication is not configured",
        503,
        { hint: "Set ADMIN_TOKEN in Worker secrets" }
      ),
    };
  }

  const provided = readBearerToken(request);
  if (!provided) {
    return {
      ok: false,
      response: apiError("UNAUTHORIZED", "Missing bearer token", 401),
    };
  }

  if (!safeEqual(provided, expected.trim())) {
    return {
      ok: false,
      response: apiError("FORBIDDEN", "Invalid admin token", 403),
    };
  }

  return { ok: true };
}
