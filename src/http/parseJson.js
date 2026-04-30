import { apiError } from "./errors.js";

export async function parseJsonOrError(request) {
  try {
    const body = await request.json();
    return { ok: true, body };
  } catch {
    return {
      ok: false,
      response: apiError("INVALID_JSON", "Request body must be valid JSON", 400),
    };
  }
}
