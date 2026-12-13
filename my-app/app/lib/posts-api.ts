import type { Author, Category, Post } from "./mock-data";

export type PostWithAuthor = Post & {
  author: Author | null;
};

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function normalizeAuthors(value: unknown): Author[] {
  if (!Array.isArray(value)) {
    throw new Error("Authors API response must be an array.");
  }

  return value.map((entry) => {
    if (
      !isRecord(entry) ||
      typeof entry.id !== "number" ||
      !Number.isSafeInteger(entry.id) ||
      typeof entry.name !== "string"
    ) {
      throw new Error("Authors API returned an author with invalid fields.");
    }

    return {
      id: entry.id,
      name: entry.name,
      role: typeof entry.role === "string" ? entry.role : "",
    };
  });
}

export function normalizeCategories(value: unknown): Category[] {
  if (!Array.isArray(value) || !value.every((category) => typeof category === "string")) {
    throw new Error("Categories API response must be an array of strings.");
  }

  return value;
}

function getCoverImage(value: unknown, postId: number): string {
  if (typeof value === "string") {
    try {
      const url = new URL(value);
      if (url.protocol === "https:" && url.hostname === "picsum.photos") {
        return value;
      }
    } catch {
      
    }
  }

  return `https://picsum.photos/seed/devblog-${postId}/800/450`;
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

  if (
    typeof value.id !== "number" ||
    !Number.isSafeInteger(value.id) ||
    typeof value.title !== "string" ||
    typeof value.body !== "string" ||
    typeof value.category !== "string" ||
    typeof authorId !== "number" ||
    !Number.isSafeInteger(authorId) ||
    typeof createdAt !== "string"
  ) {
    throw new Error("Posts API returned a post with invalid fields.");
  }

  const post: Post = {
    id: value.id,
    title: value.title,
    body: value.body,
    category: value.category,
    authorId,
    coverImage: getCoverImage(coverImage, value.id),
    createdAt,
  };

  return {
    ...post,
    author:
      authors.find((author) => author.id === authorId) ??
      (typeof authorName === "string"
        ? { id: authorId, name: authorName, role: "" }
        : null),
  };
}
