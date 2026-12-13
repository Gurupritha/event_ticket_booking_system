const BASE = import.meta.env.VITE_API_URL || "/api";

/** Calls the API with the stored token and turns error responses into exceptions. */
export async function api(path, { method = "GET", body } = {}) {
  const session = JSON.parse(localStorage.getItem("session") || "null");
  const res = await fetch(BASE + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(session && { Authorization: `Bearer ${session.token}` }),
    },
    body: body && JSON.stringify(body),
  });
  const data = res.status === 204 ? {} : await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.message || "Request failed"), { status: res.status });
  return data;
}
