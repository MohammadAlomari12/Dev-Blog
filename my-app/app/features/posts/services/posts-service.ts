"use client";

import type { PostsResponse } from "../types";
import { getApiErrorMessage, readApiJson } from "../../../lib/client-api";
import { normalizePostsResponse } from "./posts-normalizers";

type PostsQuery = {
  page: number;
  pageSize: number;
  search: string;
  category: string;
  authorId: string;
};

export async function fetchPosts(
  query: PostsQuery,
  signal: AbortSignal,
): Promise<PostsResponse> {
  const params = new URLSearchParams({
    page: String(query.page),
    page_size: String(query.pageSize),
  });
  if (query.search) params.set("q", query.search);
  if (query.category) params.set("category", query.category);
  if (query.authorId) params.set("author_id", query.authorId);

  const response = await fetch(`/api/posts?${params}`, { signal });
  const payload = await readApiJson(response);
  if (!response.ok) {
    throw new Error(getApiErrorMessage(payload, response.status));
  }

  return normalizePostsResponse(payload, query.page, query.pageSize);
}

export async function createPost(
  post: {
    title: string;
    body: string;
    category: string;
    authorId: number;
    coverImage?: string;
  },
) {
  const response = await fetch("/api/posts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(post),
  });

  if (!response.ok) {
    const payload = await readApiJson(response);
    throw new Error(getApiErrorMessage(payload, response.status));
  }

  await readApiJson(response);
}
