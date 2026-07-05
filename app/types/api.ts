const DEFAULT_API_BASE_URL = "http://localhost:4000";

export function getApiBaseUrl() {
  return process.env.NEXT_PUBLIC_API_BASE_URL ?? process.env.API_BASE_URL ?? DEFAULT_API_BASE_URL;
}

export async function apiFetch<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = endpoint.startsWith("http") ? endpoint : `${getApiBaseUrl()}${endpoint}`;
  const response = await fetch(url, options);

  if (!response.ok) {
    throw new Error(`Something went wrong: ${response.status}`);
  }

  return (await response.json()) as T;
}
