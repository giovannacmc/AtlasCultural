import { AppError } from "../errors/AppError.js";

type FetchJsonOptions = {
  headers?: Record<string, string>;
  timeoutInMs?: number;
};

const DEFAULT_TIMEOUT_IN_MS = 8000;

export async function fetchJson<T>(url: string, options: FetchJsonOptions = {}): Promise<T> {
  const { headers = {}, timeoutInMs = DEFAULT_TIMEOUT_IN_MS } = options;
  let response: Response;

  try {
    response = await fetch(url, {
      headers: { Accept: "application/json", ...headers },
      signal: AbortSignal.timeout(timeoutInMs),
    });
  } catch {
    throw new AppError("Não foi possível falar com o serviço externo", 502);
  }

  if (!response.ok) {
    throw new AppError(`O serviço externo respondeu com erro ${response.status}`, 502);
  }

  return response.json() as Promise<T>;
}
