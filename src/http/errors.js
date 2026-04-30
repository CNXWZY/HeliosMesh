export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...headers },
  });
}

export function apiError(code, message, status = 400, details = null) {
  return json({ ok: false, error: { code, message, details } }, status);
}

export function unauthorized(message = "Unauthorized", details = null) {
  return apiError("UNAUTHORIZED", message, 401, details);
}

export function forbidden(message = "Forbidden", details = null) {
  return apiError("FORBIDDEN", message, 403, details);
}

export function methodNotAllowed(allow) {
  return apiError("METHOD_NOT_ALLOWED", `Use one of: ${allow.join(", ")}`, 405, { allow });
}

export function notFound() {
  return apiError("NOT_FOUND", "Route not found", 404);
}
