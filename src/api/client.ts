import type { ProblemDetail } from './types';
import { clearAuth, getToken } from './authStore';

export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api/v1';

/** Error carrying the parsed RFC 7807 ProblemDetail. UI surfaces `problem.detail`. */
export class ApiError extends Error {
  readonly status: number;
  readonly problem: ProblemDetail;

  constructor(status: number, problem: ProblemDetail) {
    super(problem.detail ?? problem.title ?? `Erro ${status}`);
    this.name = 'ApiError';
    this.status = status;
    this.problem = problem;
  }
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: Object.keys(headers).length ? headers : undefined,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  const data: unknown = text ? JSON.parse(text) : undefined;

  if (!res.ok) {
    // An expired/invalid token on any protected call: drop it so the route
    // guard sends the user back to /login. Harmless on the login call itself.
    if (res.status === 401) {
      clearAuth();
    }
    const problem: ProblemDetail =
      data && typeof data === 'object' ? (data as ProblemDetail) : { status: res.status };
    throw new ApiError(res.status, problem);
  }

  return data as T;
}

export const http = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body),
  patch: <T>(path: string, body?: unknown) => request<T>('PATCH', path, body),
  del: <T = void>(path: string) => request<T>('DELETE', path),
};
