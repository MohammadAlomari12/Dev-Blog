import { randomUUID } from "node:crypto";
import {
  backendErrorResponse,
  fetchBackend,
  fetchAuthenticatedBackend,
  readBackendJson,
  relayBackendError,
} from "../../lib/backend-api";
import { isRecord } from "../../lib/type-guards";
import {
  normalizeCategories,
  normalizePost,
  normalizePostsPage,
  isSupportedCoverImageUrl,
} from "../../features/posts/services/posts-normalizers";
import { normalizeAuthors } from "../../features/authors/services/author-normalizers";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const requestedPage = parsePositiveInteger(searchParams.get("page"), 1);
    const requestedPageSize = parsePositiveInteger(
      searchParams.get("page_size"),
      6,
    );
    if (requestedPage === null || requestedPageSize === null || requestedPageSize > 100) {
      return Response.json(
        { error: "page and page_size must be valid positive integers (page_size <= 100)." },
        { status: 400 },
      );
    }

    const postsParams = new URLSearchParams({
      page: String(requestedPage),
      page_size: String(requestedPageSize),
    });
    for (const key of ["q", "category"] as const) {
      const value = searchParams.get(key);
      if (value) postsParams.set(key, value);
    }
    const authorId =
      searchParams.get("author_id") ?? searchParams.get("authorId");
    if (
      authorId &&
      (!/^[1-9]\d*$/.test(authorId) ||
        !Number.isSafeInteger(Number(authorId)))
    ) {
      return Response.json(
        { error: "author_id must be a positive integer." },
        { status: 400 },
      );
    }
    if (authorId) postsParams.set("author_id", authorId);

    const responses = await Promise.all([
      fetchBackend(`posts?${postsParams}`),
      fetchBackend("authors"),
      fetchBackend("categories"),
    ]);
    const failedResponse = responses.find((response) => !response.ok);
    if (failedResponse) {
      return relayBackendError(failedResponse);
    }

    const [postsPayload, authorsPayload, categoriesPayload] =
      await Promise.all(responses.map(readBackendJson));
    const authors = normalizeAuthors(authorsPayload);
    const categories = normalizeCategories(categoriesPayload);
    const page = normalizePostsPage(
      postsPayload,
      requestedPage,
      requestedPageSize,
      authors,
    );
    const search = searchParams.get("q")?.trim().toLowerCase();
    if (
      search &&
      page.posts.some((post) => !post.title.toLowerCase().includes(search))
    ) {
      throw new Error(
        "The backend returned posts that do not match the requested title search.",
      );
    }
    const category = searchParams.get("category");
    if (
      category &&
      page.posts.some((post) => post.category !== category)
    ) {
      throw new Error(
        "The backend returned posts that do not match the requested category filter.",
      );
    }
    if (
      authorId &&
      page.posts.some((post) => String(post.authorId) !== authorId)
    ) {
      throw new Error(
        "The backend returned posts that do not match the requested author filter.",
      );
    }

    return Response.json({ ...page, authors, categories });
  } catch (error) {
    return backendErrorResponse(error);
  }
}

export async function POST(request: Request) {
  let post: unknown;
  try {
    post = await request.json();
  } catch {
    return Response.json(
      { error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  try {
    if (!isRecord(post)) {
      return Response.json(
        { error: "Request body must be a JSON object." },
        { status: 400 },
      );
    }

    const rawCoverImage = post.coverImage ?? post.cover_image;
    if (
      typeof post.title !== "string" ||
      !post.title.trim() ||
      typeof post.body !== "string" ||
      !post.body.trim() ||
      typeof post.category !== "string" ||
      !post.category.trim()
    ) {
      return Response.json(
        { error: "Post fields are missing or invalid." },
        { status: 400 },
      );
    }

    let coverImage: string;
    if (rawCoverImage === undefined || rawCoverImage === null || rawCoverImage === "") {
      coverImage = `https://picsum.photos/seed/${randomUUID()}/800/450`;
    } else {
      if (typeof rawCoverImage !== "string") {
        return Response.json(
          { error: "coverImage must be a valid https://picsum.photos URL." },
          { status: 400 },
        );
      }

      let coverImageUrl: URL;
      try {
        coverImageUrl = new URL(rawCoverImage);
      } catch {
        return Response.json(
          { error: "coverImage must be a valid https://picsum.photos URL." },
          { status: 400 },
        );
      }
      if (!isSupportedCoverImageUrl(coverImageUrl)) {
        return Response.json(
          { error: "coverImage must be a valid https://picsum.photos URL." },
          { status: 400 },
        );
      }
      coverImage = coverImageUrl.href;
    }

    const response = await fetchAuthenticatedBackend("posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: post.title,
        body: post.body,
        category: post.category,
        cover_image: coverImage,
      }),
    });
    if (!response) {
      return Response.json(
        { error: "Sign in with an approved author account to create posts." },
        { status: 401 },
      );
    }
    if (!response.ok) {
      return relayBackendError(response);
    }

    return Response.json(normalizePost(await readBackendJson(response)), {
      status: response.status,
    });
  } catch (error) {
    return backendErrorResponse(error);
  }
}

function parsePositiveInteger(value: string | null, fallback: number) {
  if (value === null) return fallback;
  if (!/^[1-9]\d*$/.test(value)) return null;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
}
