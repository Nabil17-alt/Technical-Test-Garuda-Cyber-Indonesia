export interface User {
  id: number;
  name: string;
  email: string;
  created_at: string | null;
}

export interface Post {
  id: number;
  title: string;
  body: string;
  user_id: number;
  is_owner: boolean;
  author?: User;
  created_at: string;
  updated_at: string;
}

export interface AuthResponse {
  message: string;
  token_type: string;
  token: string;
  user: User;
}

export interface PaginationMeta {
  current_page: number;
  from: number | null;
  last_page: number;
  per_page: number;
  to: number | null;
  total: number;
}

export interface PaginationLinks {
  first: string | null;
  last: string | null;
  prev: string | null;
  next: string | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  links: PaginationLinks;
  meta: PaginationMeta;
}

export type ValidationErrors = Record<string, string[]>;

export interface PostPayload {
  title: string;
  body: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

