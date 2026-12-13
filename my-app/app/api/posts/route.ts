import {
  isRecord,
  normalizeAuthors,
  normalizeCategories,
  normalizePost,
  type PostWithAuthor,
} from "../../lib/posts-api";
import type { Author, Category } from "../../lib/mock-data";

const pageSize = 6;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const search =
    (searchParams.get("q") ?? searchParams.get("search"))
      ?.trim()
      .toLowerCase() ?? "";
  const category = searchParams.get("category") ?? "";
  const authorId = searchParams.get("authorId") ?? "";
  const requestedPage = Number(searchParams.get("page") ?? "1");

  let upstreamResponses: Response[];
  try {
    upstreamResponses = await Promise.all(
      ["posts", "authors", "categories"].map((resource) =>
        fetch(`http://127.0.0.1:8000/${resource}`, { cache: "no-store" }),
      ),
    );
  } catch {
    return Response.json(
      { error: "Could not connect to the posts API at http://127.0.0.1:8000." },
      { status: 502 },
    );
  }

  const failedResponse = upstreamResponses.find((response) => !response.ok);
  if (failedResponse) {
    const responseBody = await failedResponse.text();
    const contentType = failedResponse.headers.get("content-type");
    return new Response(
      responseBody || JSON.stringify({ error: "Could not load posts." }),
      {
        status: failedResponse.status,
        headers: contentType ? { "Content-Type": contentType } : undefined,
      },
    );
  }

  let payloads: unknown[];
  try {
    payloads = await Promise.all(upstreamResponses.map((response) => response.json()));
  } catch {
    return Response.json(
      { error: "The posts API returned invalid JSON." },
      { status: 502 },
    );
  }

  const [postsPayload, authorsPayload, categoriesPayload] = payloads;
  if (!isRecord(postsPayload) || !Array.isArray(postsPayload.posts)) {
    return Response.json(
      { error: "The posts API response must contain a posts array." },
      { status: 502 },
    );
  }

  let authors: Author[];
  let categories: Category[];
  let apiPosts: PostWithAuthor[];
  try {
    authors = normalizeAuthors(authorsPayload);
    categories = normalizeCategories(categoriesPayload);
    apiPosts = postsPayload.posts.map((post) =>
      normalizePost(post, authors),
    );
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

  if (category && !categories.includes(category)) {
    return Response.json({ error: "Unknown category filter." }, { status: 400 });
  }

  if (
    authorId &&
    (!/^[1-9]\d*$/.test(authorId) ||
      !authors.some((author) => author.id === Number(authorId)))
  ) {
    return Response.json({ error: "Unknown author filter." }, { status: 400 });
  }

  apiPosts.sort(
    (firstPost, secondPost) =>
      Date.parse(secondPost.createdAt) - Date.parse(firstPost.createdAt),
  );

  const matchingPosts = apiPosts.filter((post) => {
    const matchesSearch = post.title.toLowerCase().includes(search);
    const matchesCategory = !category || post.category === category;
    const matchesAuthor = !authorId || String(post.authorId) === authorId;

    return matchesSearch && matchesCategory && matchesAuthor;
  });
  const totalCount = matchingPosts.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? Math.min(requestedPage, totalPages)
      : 1;
  const start = (page - 1) * pageSize;
  const pagePosts = matchingPosts.slice(start, start + pageSize);

  return Response.json({
    posts: pagePosts,
    authors,
    categories,
    page,
    pageSize,
    totalCount,
    totalPages,
  });
}

export async function POST(request: Request) {
  let post: unknown;

  try {
    post = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (!post || typeof post !== "object" || Array.isArray(post)) {
    return Response.json({ error: "Request body must be a JSON object." }, { status: 400 });
  }

  try {
    const upstreamResponse = await fetch("http://127.0.0.1:8000/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(post),
      cache: "no-store",
    });
    const responseBody = await upstreamResponse.text();
    const headers = new Headers();
    const contentType = upstreamResponse.headers.get("content-type");
    if (contentType) {
      headers.set("content-type", contentType);
    }

    return new Response(responseBody || null, {
      status: upstreamResponse.status,
      headers,
    });
  } catch {
    return Response.json(
      { error: "Could not connect to the posts API at http://127.0.0.1:8000." },
      { status: 502 },
    );
  }
}
