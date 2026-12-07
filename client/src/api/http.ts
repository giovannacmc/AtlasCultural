const API_URL = import.meta.env.VITE_API_URL ?? "/api";

export async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`);
  const body = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(body?.message ?? "Algo deu errado. Tente de novo.");
  }

  return body as T;
}
