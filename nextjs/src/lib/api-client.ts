import type { ValidationErrors } from "@/types/api";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:8000/api";

const TOKEN_STORAGE_KEY = "garuda_cyber_auth_token";

export class ApiClientError extends Error {
  status: number;
  errors: ValidationErrors;

  constructor(message: string, status: number, errors: ValidationErrors = {}) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.errors = errors;
  }
}

let onUnauthorizedCallback: (() => void) | null = null;

export function registerUnauthorizedHandler(handler: () => void): void {
  onUnauthorizedCallback = handler;
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function clearStoredToken(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_STORAGE_KEY);
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  skipAuthRedirect?: boolean;
}

export async function apiFetch<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { body, headers, skipAuthRedirect = false, ...rest } = options;
  const token = getStoredToken();

  const requestHeaders: Record<string, string> = {
    Accept: "application/json",
    ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(headers as Record<string, string> | undefined),
  };

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...rest,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiClientError(
      "Tidak dapat terhubung ke server API. Pastikan backend Laravel berjalan.",
      0
    );
  }

  let data: Record<string, unknown> = {};
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  }

  if (!response.ok) {
    if (response.status === 401 && !skipAuthRedirect && onUnauthorizedCallback) {
      onUnauthorizedCallback();
    }

    const message =
      typeof data.message === "string" && data.message.trim().length > 0
        ? data.message
        : `Permintaan gagal dengan status ${response.status}.`;

    const errors =
      data.errors && typeof data.errors === "object"
        ? (data.errors as ValidationErrors)
        : {};

    throw new ApiClientError(message, response.status, errors);
  }

  return data as T;
}

