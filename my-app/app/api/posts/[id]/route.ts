import {
  normalizePost,
} from "../../../lib/posts-api";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  const postId = Number(id);

  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(postId)) {
    return Response.json({ error: "Post not found" }, { status: 404 });
  }

  let upstreamResponse: Response;
  try {
    upstreamResponse = await fetch(
      `http://127.0.0.1:8000/posts/${encodeURIComponent(id)}`,
      { cache: "no-store" },
    );
  } catch {
    return Response.json(
      { error: "Could not connect to the posts API at http://127.0.0.1:8000." },
      { status: 502 },
    );
  }

  if (upstreamResponse.status === 404) {
    return Response.json({ error: "Post not found" }, { status: 404 });
  }

  if (!upstreamResponse.ok) {
    const responseBody = await upstreamResponse.text();
    return new Response(responseBody || null, {
      status: upstreamResponse.status,
      headers: {
        "Content-Type":
          upstreamResponse.headers.get("content-type") ?? "application/json",
      },
    });
  }

  let post: unknown;
  try {
    post = await upstreamResponse.json();
  } catch {
    return Response.json(
      { error: "The posts API returned invalid JSON." },
      { status: 502 },
    );
  }

  try {
    return Response.json(normalizePost(post));
  } catch (loadError) {
    return Response.json(
      {
        error:
          loadError instanceof Error
            ? loadError.message
            : "The posts API returned invalid post data.",
      },
      { status: 502 },
    );
  }
}
