import type { Author } from "../../authors/types";
import { normalizeAuthors } from "../../authors/services/author-normalizers";
import { isRecord } from "../../../lib/type-guards";
import { normalizePageMetadata } from "./pagination-normalizers";
import type {
  Category,
  Post,
  PostWithAuthor,
  PostsResponse,
} from "../types";

export function isSupportedCoverImageUrl(url: URL) {
  return url.protocol === "https:" && url.hostname === "picsum.photos";
}

export function normalizeCategories(value: unknown): Category[] {
  if (
    !Array.isArray(value) ||
    !value.every(
      (category) => typeof category === "string" && category.trim().length > 0,
    )
  ) {
    throw new Error("Categories API response must be an array of strings.");
  }

  return value;
}

function normalizeCoverImage(value: unknown) {
  if (value === undefined || value === null) {
    return { url: null, error: undefined };
  }

  if (typeof value !== "string") {
    return {
      url: null,
      error: "Cover image unavailable because the API returned an invalid value.",
    };
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return {
      url: null,
      error: "Cover image unavailable because the API returned an invalid URL.",
    };
  }

  if (!isSupportedCoverImageUrl(url)) {
    return {
      url: null,
      error: "Cover image unavailable because the API returned an unsupported URL.",
    };
  }

  return { url: url.href, error: undefined };
}

export function normalizePost(
  value: unknown,
  authors: Author[] = [],
): PostWithAuthor {
  if (!isRecord(value)) {
    throw new Error("Posts API returned an invalid post.");
  }

  const authorId = value.authorId ?? value.author_id;
  const coverImage = value.coverImage ?? value.cover_image;
  const createdAt = value.createdAt ?? value.created_at;
  const authorName = value.authorName ?? value.author_name;
  const authorCount =
    value.authorCount ?? value.author_count ?? value.post_count;
  const coverImageError = value.coverImageError;

  if (
    typeof value.id !== "number" ||
    !Number.isSafeInteger(value.id) ||
    value.id < 1 ||
    typeof value.title !== "string" ||
    !value.title.trim() ||
    typeof value.body !== "string" ||
    !value.body.trim() ||
    typeof value.category !== "string" ||
    !value.category.trim() ||
    typeof authorId !== "number" ||
    !Number.isSafeInteger(authorId) ||
    authorId < 1 ||
    typeof createdAt !== "string" ||
    Number.isNaN(Date.parse(createdAt)) ||
    (authorName !== undefined &&
      authorName !== null &&
      typeof authorName !== "string") ||
    (authorCount !== undefined &&
      (typeof authorCount !== "number" ||
        !Number.isSafeInteger(authorCount) ||
        authorCount < 0)) ||
    (coverImageError !== undefined && typeof coverImageError !== "string")
  ) {
    throw new Error("Posts API returned a post with invalid fields.");
  }

  const normalizedCoverImage = normalizeCoverImage(coverImage);
  const post: Post = {
    id: value.id,
    title: value.title,
    body: value.body,
    category: value.category,
    authorId,
    coverImage: normalizedCoverImage.url,
    createdAt,
  };
  const imageWarning =
    normalizedCoverImage.error ??
    (typeof coverImageError === "string" ? coverImageError : undefined);

  return {
    ...post,
    ...(imageWarning ? { coverImageError: imageWarning } : {}),
    author:
      authors.find((author) => author.id === authorId) ??
      (typeof authorName === "string"
        ? {
            id: authorId,
            name: authorName,
            post_count:
              typeof authorCount === "number" ? authorCount : 0,
          }
        : null),
  };
}

export function normalizePostsPage(
  value: unknown,
  requestedPage: number,
  requestedPageSize: number,
  authors: Author[],
) {
  if (!isRecord(value) || !Array.isArray(value.posts)) {
    throw new Error("Posts API response must contain a posts array.");
  }

  const metadata = isRecord(value.pagination) ? value.pagination : value;
  const posts = value.posts.map((post) => normalizePost(post, authors));

  if (posts.length > requestedPageSize) {
    throw new Error(
      `The backend returned ${posts.length} posts for a requested page size of ${requestedPageSize}. The backend must apply page_size before returning results.`,
    );
  }

  const pageMetadata = normalizePageMetadata(
    metadata,
    requestedPage,
    requestedPageSize,
    posts.length,
  );

  return {
    posts,
    ...pageMetadata,
  };
}

export function normalizePostsResponse(
  value: unknown,
  requestedPage: number,
  requestedPageSize: number,
): PostsResponse {
  if (
    !isRecord(value) ||
    !Array.isArray(value.authors) ||
    !Array.isArray(value.categories)
  ) {
    throw new Error(
      "Posts API response must contain authors and categories arrays.",
    );
  }

  const authors = normalizeAuthors(value.authors);
  const categories = normalizeCategories(value.categories);
  const normalizedPage = normalizePostsPage(
    {
      ...value,
      pagination: isRecord(value.pagination)
        ? {
            page: value.page,
            page_size: value.pageSize,
            ...value.pagination,
          }
        : {
            page: value.page,
            page_size: value.pageSize,
            total_count: value.totalCount,
            total_pages: value.totalPages,
            has_next_page: value.hasNextPage,
          },
    },
    requestedPage,
    requestedPageSize,
    authors,
  );

  return {
    ...normalizedPage,
    authors,
    categories,
  };
}
