const API_URL = import.meta.env.VITE_API_URL ?? "/api";

type Method = "GET" | "POST" | "PUT" | "DELETE";

async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    credentials: "include",
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const responseBody = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(responseBody?.message ?? "Algo deu errado. Tente de novo.");
  }

  return responseBody as T;
}

export function getJson<T>(path: string) {
  return request<T>("GET", path);
}

export function postJson<T>(path: string, body: unknown = {}) {
  return request<T>("POST", path, body);
}

export function putJson<T>(path: string, body: unknown) {
  return request<T>("PUT", path, body);
}

export function deleteJson(path: string) {
  return request<void>("DELETE", path);
}
