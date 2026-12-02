import { apiFetch } from "@/lib/api-client";
import type { PaginatedResponse, Post, PostPayload } from "@/types/api";

export interface GetPostsParams {
  page?: number;
  perPage?: 5 | 10;
  search?: string;
  mine?: boolean;
}

export async function getPosts(
  params: GetPostsParams = {}
): Promise<PaginatedResponse<Post>> {
  const searchParams = new URLSearchParams();

  if (params.page) {
    searchParams.set("page", String(params.page));
  }
  if (params.perPage) {
    searchParams.set("per_page", String(params.perPage));
  }
  if (params.search && params.search.trim().length > 0) {
    searchParams.set("search", params.search.trim());
  }
  if (params.mine) {
    searchParams.set("mine", "1");
  }

  const query = searchParams.toString();
  return apiFetch<PaginatedResponse<Post>>(`/posts${query ? `?${query}` : ""}`);
}

export async function getPost(id: number | string): Promise<{ data: Post }> {
  return apiFetch<{ data: Post }>(`/posts/${id}`);
}

export async function createPost(
  payload: PostPayload
): Promise<{ message: string; data: Post }> {
  return apiFetch<{ message: string; data: Post }>("/posts", {
    method: "POST",
    body: payload,
  });
}

export async function updatePost(
  id: number | string,
  payload: PostPayload
): Promise<{ message: string; data: Post }> {
  return apiFetch<{ message: string; data: Post }>(`/posts/${id}`, {
    method: "PUT",
    body: payload,
  });
}

export async function deletePost(
  id: number | string
): Promise<{ message: string }> {
  return apiFetch<{ message: string }>(`/posts/${id}`, {
    method: "DELETE",
  });
}

