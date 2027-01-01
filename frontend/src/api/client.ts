/** HTTP helper: attach the token, send the request, and turn failures into a readable error. */

import { token } from "./token";

const BASE = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

export class ApiError extends Error {
  /** status is 0 when the browser could not reach the server at all. */
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Pull a shop-facing message out of a FastAPI error body. */
function messageFromBody(body: { detail?: unknown }, status: number): string {
  if (typeof body.detail === "string") return body.detail;
  if (Array.isArray(body.detail)) return body.detail.map((d: { msg: string }) => d.msg).join("; ");
  return `Something went wrong (${status}).`;
}

/** Call the API and return JSON. A 401 clears the saved token. */
export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  const t = token.get();
  if (t) headers.set("Authorization", `Bearer ${t}`);
  if (init.body && !(init.body instanceof FormData) && !(init.body instanceof URLSearchParams)) {
    headers.set("Content-Type", "application/json");
  }
  let res: Response;
  try {
    res = await fetch(BASE + path, { ...init, headers });
  } catch {
    throw new ApiError(0, "Can't reach the server. Check your connection and try again.");
  }
  if (!res.ok) {
    let message = `Something went wrong (${res.status}).`;
    try {
      message = messageFromBody(await res.json(), res.status);
    } catch {
      /* not json */
    }
    if (res.status === 401) token.clear();
    throw new ApiError(res.status, message);
  }
  return res.status === 204 ? (undefined as T) : res.json();
}
