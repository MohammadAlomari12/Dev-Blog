import { fetchBackend, readBackendJson } from "../../../lib/backend-api";
import type { PostWithAuthor } from "../types";
import { normalizePost } from "./posts-normalizers";

export async function fetchPostById(
  id: string,
): Promise<PostWithAuthor | null> {
  const response = await fetchBackend(`posts/${encodeURIComponent(id)}`);
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}.`);
  }

  return normalizePost(await readBackendJson(response));
}
