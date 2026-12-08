import type { ProblemDetails } from './types';

const TOKEN_KEY = "";
let token: string | null = localStorage.getItem(TOKEN_KEY);

export function getToken(): string | null {
  return token;
}

export function setToken(newToken: string): void {
  token = newToken;
  localStorage.setItem(TOKEN_KEY,newToken);
}

export function clearToken(): void {
  token = null;
  localStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

interface ApiOptions {
  method?: string;
  body?: unknown;
}


export async function apiFetch<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const headers: Record<string, string> = {};

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const currentToken = getToken();
  if (currentToken !== null) {
    headers['Authorization'] = `Bearer ${currentToken}`;
  }

  let response: Response;
  try {
    response = await fetch(`${import.meta.env.VITE_API_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: JSON.stringify(options.body),
    });
  } catch {
    throw new ApiError(0, 'Could not reach the server');
  }

  if (!response.ok) {
    let title = 'Request failed';
    try {
      const problem: ProblemDetails = await response.json();
      if (problem.title) {
        title = problem.title;
      }
    } catch {
      // The error body was not JSON, so keep the fallback title.
    }
    throw new ApiError(response.status, title);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}