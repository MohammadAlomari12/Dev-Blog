"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import FilterBox from "../shared/filterbox";
import SearchBar from "../shared/searchbar";
import type { Author, Category, Post } from "../lib/mock-data";

type PostWithAuthor = Post & {
  author: Author | null;
};

type PostsResponse = {
  posts: PostWithAuthor[];
  authors: Author[];
  categories: Category[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
};

const searchDebounceMs = 500;

function getPageHref(queryString: string, page: number) {
  const params = new URLSearchParams(queryString);
  if (page === 1) {
    params.delete("page");
  } else {
    params.set("page", String(page));
  }

  const query = params.toString();
  return query ? `/posts?${query}` : "/posts";
}

export default function PostsListing() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();
  const params = new URLSearchParams(queryString);
  const searchFromUrl = params.get("q") ?? "";
  const [result, setResult] = useState<PostsResponse | null>(null);
  const [loadedQuery, setLoadedQuery] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmittingPost, setIsSubmittingPost] = useState(false);
  const [createPostError, setCreatePostError] = useState<string | null>(null);
  const [createPostStatus, setCreatePostStatus] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const createPostDialogRef = useRef<HTMLDialogElement>(null);
  const searchTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current !== null) {
        window.clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPosts() {
      setError(null);

      try {
        const query = queryString ? `?${queryString}` : "";
        const response = await fetch(`/api/posts${query}`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          const payload: { error?: unknown } = await response.json();
          throw new Error(
            typeof payload.error === "string"
              ? payload.error
              : `Request failed with status ${response.status}.`,
          );
        }

        const payload: PostsResponse = await response.json();
        if (controller.signal.aborted) {
          return;
        }

        setResult(payload);
        setLoadedQuery(queryString);
        const requestedPage =
          new URLSearchParams(queryString).get("page") ?? "1";
        if (requestedPage !== String(payload.page)) {
          router.replace(getPageHref(queryString, payload.page), {
            scroll: false,
          });
        }
      } catch (loadError) {
        if (!controller.signal.aborted) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load posts.",
          );
        }
      }
    }

    void loadPosts();
    return () => controller.abort();
  }, [queryString, reloadKey, router]);

  function updateFilter(key: "category" | "authorId", value: string) {
    const nextParams = new URLSearchParams(queryString);
    if (value) {
      nextParams.set(key, value);
    } else {
      nextParams.delete(key);
    }
    nextParams.delete("page");

    const query = nextParams.toString();
    router.replace(query ? `/posts?${query}` : "/posts", { scroll: false });
  }
  async function handleCreatePost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmittingPost(true);
    setCreatePostError(null);
    setCreatePostStatus(null);

    const formData = new FormData(event.currentTarget);
    const post = {
      title: String(formData.get("title") ?? "").trim(),
      body: String(formData.get("body") ?? "").trim(),
      category: String(formData.get("category") ?? ""),
      authorId: Number(formData.get("authorId")),
    };

    try {
      const response = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(post),
      });

      if (!response.ok) {
        const responseText = await response.text();
        let errorMessage = `Could not create post (HTTP ${response.status}).`;

        if (responseText) {
          try {
            const payload: { detail?: unknown; error?: unknown; message?: unknown } =
              JSON.parse(responseText);
            const detail = payload.detail ?? payload.error ?? payload.message;
            if (typeof detail === "string") {
              errorMessage = detail;
            } else if (detail !== undefined) {
              errorMessage = JSON.stringify(detail);
            }
          } catch {
            errorMessage = responseText;
          }
        }

        throw new Error(errorMessage);
      }

      setCreatePostStatus("Post created successfully.");
      createPostDialogRef.current?.close();
      if (queryString) {
        router.replace("/posts", { scroll: false });
      }
      setReloadKey((key) => key + 1);
    } catch (submitError) {
      setCreatePostError(
        submitError instanceof Error
          ? submitError.message
          : "Could not create post.",
      );
    } finally {
      setIsSubmittingPost(false);
    }
  }

  function handleSearchChange(value: string) {
    if (searchTimeoutRef.current !== null) {
      window.clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = window.setTimeout(() => {
      const nextParams = new URLSearchParams(window.location.search);
      if (value) {
        nextParams.set("q", value);
      } else {
        nextParams.delete("q");
      }
      nextParams.delete("page");

      const query = nextParams.toString();
      router.replace(query ? `/posts?${query}` : "/posts", { scroll: false });
      searchTimeoutRef.current = null;
    }, searchDebounceMs);
  }

  if (error) {
    return (
      <section className="page-status" role="alert">
        <h1>Posts could not be loaded</h1>
        <p>{error}</p>
        <Link className="button-link" href="/posts">
          Clear filters and retry
        </Link>
      </section>
    );
  }

  if (!result) {
    return <p className="page-status">Loading posts...</p>;
  }

  const hasFilters =
    Boolean(params.get("q")) ||
    Boolean(params.get("category")) ||
    Boolean(params.get("authorId"));
  const firstPostNumber =
    result.totalCount === 0 ? 0 : (result.page - 1) * result.pageSize + 1;
  const lastPostNumber = Math.min(
    result.page * result.pageSize,
    result.totalCount,
  );

  return (
    <section className="posts-page" aria-busy={loadedQuery !== queryString}>
      <div className="posts-page__heading">
        <h1 className="posts-page__title">Posts</h1>
        <button
          className="button-link"
          type="button"
          onClick={() => {
            setCreatePostError(null);
            setCreatePostStatus(null);
            createPostDialogRef.current?.showModal();
          }}
        >
          Create post
        </button>
      </div>
      {createPostStatus && (
        <p className="create-post-status" role="status">
          {createPostStatus}
        </p>
      )}
      <dialog
        className="create-post-dialog"
        ref={createPostDialogRef}
        aria-labelledby="create-post-title"
        onClose={() => setCreatePostError(null)}
      >
        <h2 id="create-post-title">Create a post</h2>
        <form className="create-post-form" onSubmit={handleCreatePost}>
          <label>
            Title
            <input name="title" required maxLength={200} />
          </label>
          <label>
            Body
            <textarea name="body" required rows={6} />
          </label>
          <div className="create-post-form__controls">
            <label>
              Category
              <select name="category" required defaultValue={result.categories[0]}>
                {result.categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Author
              <select name="authorId" required defaultValue={result.authors[0]?.id}>
                {result.authors.map((author) => (
                  <option key={author.id} value={author.id}>
                    {author.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {createPostError && (
            <p className="create-post-dialog__error" role="alert">
              {createPostError}
            </p>
          )}
          <div className="create-post-dialog__actions">
            <button
              className="button-link create-post-dialog__cancel"
              type="button"
              disabled={isSubmittingPost}
              onClick={() => createPostDialogRef.current?.close()}
            >
              Cancel
            </button>
            <button className="button-link" type="submit" disabled={isSubmittingPost}>
              {isSubmittingPost ? "Submitting..." : "Submit post"}
            </button>
          </div>
        </form>
      </dialog>
      <div className="listing-controls">
        <SearchBar
          value={searchFromUrl}
          onChange={handleSearchChange}
        />
        <FilterBox
          authors={result.authors}
          categories={result.categories}
          selectedAuthorId={params.get("authorId") ?? ""}
          selectedCategory={params.get("category") ?? ""}
          onAuthorChange={(value) => updateFilter("authorId", value)}
          onCategoryChange={(value) => updateFilter("category", value)}
        />
        {hasFilters && (
          <Link className="clear-filters" href="/posts">
            × Clear filters
          </Link>
        )}
      </div>

      {result.posts.length > 0 ? (
        <div className="posts-grid">
          {result.posts.map((post, index) => (
            <Link
              className="post-card"
              href={`/posts/${post.id}`}
              key={post.id}
              onClick={() => {
                const returnUrl = queryString
                  ? `/posts?${queryString}`
                  : "/posts";
                window.sessionStorage.setItem(
                  `devblog:post-return:${post.id}`,
                  returnUrl,
                );
              }}
            >
              <Image
                className="post-card__image"
                src={post.coverImage}
                alt=""
                width={800}
                height={450}
                loading={index < 3 ? "eager" : "lazy"}
                sizes="(max-width: 680px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
              <div className="post-card__content">
                <span className="category-pill">{post.category}</span>
                <h2>{post.title}</h2>
                <div className="post-card__meta">
                  <span className="post-card__author">
                    {post.author && (
                      <span
                        className={`author-avatar author-avatar--${post.author.id}`}
                        aria-hidden="true"
                      >
                        {post.author.name
                          .split(" ")
                          .map((part) => part[0])
                          .join("")}
                      </span>
                    )}
                    {post.author?.name ?? "Author unavailable"}
                  </span>
                  <time dateTime={post.createdAt}>
                    {new Date(post.createdAt).toLocaleDateString("en", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </time>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <p className="empty-state">No posts match these filters.</p>
      )}

      <nav className="pagination" aria-label="Posts pagination">
        <p className="pagination__summary">
          Showing {firstPostNumber}-{lastPostNumber} of {result.totalCount} posts
        </p>
        <div className="pagination__controls">
          {result.page > 1 ? (
            <Link
              className="pagination__arrow"
              href={getPageHref(queryString, result.page - 1)}
              aria-label="Previous page"
            >
              <span className="pagination__desktop-label">← Previous</span>
              <span className="pagination__mobile-label">← Prev</span>
            </Link>
          ) : (
            <span className="pagination__arrow is-disabled">
              <span className="pagination__desktop-label">← Previous</span>
              <span className="pagination__mobile-label">← Prev</span>
            </span>
          )}
          <p className="pagination__status">
            Page {result.page} of {result.totalPages}
          </p>
          <div className="pagination__numbers">
            {Array.from({ length: result.totalPages }, (_, index) => index + 1).map(
              (page) => (
                <Link
                  aria-current={page === result.page ? "page" : undefined}
                  className={
                    page === result.page
                      ? "pagination__number is-current"
                      : "pagination__number"
                  }
                  href={getPageHref(queryString, page)}
                  key={page}
                >
                  {page}
                </Link>
              ),
            )}
          </div>
          {result.page < result.totalPages ? (
            <Link
              className="pagination__arrow"
              href={getPageHref(queryString, result.page + 1)}
              aria-label="Next page"
            >
              <span className="pagination__desktop-label">Next →</span>
              <span className="pagination__mobile-label">Next →</span>
            </Link>
          ) : (
            <span className="pagination__arrow is-disabled">
              <span className="pagination__desktop-label">Next →</span>
              <span className="pagination__mobile-label">Next →</span>
            </span>
          )}
        </div>
      </nav>
    </section>
  );
}
