import { apiFetch } from "@/lib/api-client";
import type {
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  User,
} from "@/types/api";

export async function registerUser(payload: RegisterPayload): Promise<AuthResponse> {
  return apiFetch<AuthResponse>("/register", {
    method: "POST",
    body: payload,
    skipAuthRedirect: true,
  });
}

export async function loginUser(payload: LoginPayload): Promise<AuthResponse> {
  return apiFetch<AuthResponse>("/login", {
    method: "POST",
    body: payload,
    skipAuthRedirect: true,
  });
}

export async function logoutUser(): Promise<{ message: string }> {
  return apiFetch<{ message: string }>("/logout", {
    method: "POST",
    skipAuthRedirect: true,
  });
}

export async function fetchCurrentUser(): Promise<{ user: User }> {
  return apiFetch<{ user: User }>("/user", {
    method: "GET",
  });
}

