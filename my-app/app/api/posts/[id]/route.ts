import {
  backendErrorResponse,
  fetchBackend,
  readBackendJson,
  relayBackendError,
} from "../../../lib/backend-api";
import { normalizePost } from "../../../features/posts/services/posts-normalizers";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  const postId = Number(id);

  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(postId)) {
    return Response.json({ error: "Post not found" }, { status: 404 });
  }

  try {
    const response = await fetchBackend(
      `posts/${encodeURIComponent(id)}`,
    );
    if (response.status === 404) {
      return Response.json({ error: "Post not found" }, { status: 404 });
    }
    if (!response.ok) {
      return relayBackendError(response);
    }

    return Response.json(normalizePost(await readBackendJson(response)));
  } catch (error) {
    return backendErrorResponse(error);
  }
}
