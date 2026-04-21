// Base API client for WorldCup Companion backend

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'https://api.worldcupcompanion2026.com';

class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const url = `${BASE_URL}${path}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'X-App-Version': '1.0.0',
      ...options.headers,
    },
  });

  if (!response.ok) {
    throw new ApiError(response.status, `API error ${response.status} on ${path}`);
  }

  return response.json() as Promise<T>;
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
};

export { ApiError };
