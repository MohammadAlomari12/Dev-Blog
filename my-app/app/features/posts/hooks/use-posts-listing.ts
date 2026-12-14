"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { fetchPosts } from "../services/posts-service";
import type { PostsResponse } from "../types";

const defaultPageSize = 6;
const searchDebounceMs = 500;

function getPositiveInteger(value: string | null, fallback: number) {
  if (!value || !/^[1-9]\d*$/.test(value)) return fallback;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed <= 100 ? parsed : fallback;
}

function getPageHref(queryString: string, page: number, pageSize: number) {
  const params = new URLSearchParams(queryString);
  const legacyAuthorId = params.get("authorId");
  if (legacyAuthorId !== null) {
    if (!params.has("author_id")) params.set("author_id", legacyAuthorId);
    params.delete("authorId");
  }
  if (page === 1) {
    params.delete("page");
  } else {
    params.set("page", String(page));
  }
  if (pageSize === defaultPageSize) {
    params.delete("page_size");
  } else {
    params.set("page_size", String(pageSize));
  }

  const query = params.toString();
  return query ? `/posts?${query}` : "/posts";
}

export function usePostsListing() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();
  const params = new URLSearchParams(queryString);
  const search = params.get("q") ?? "";
  const category = params.get("category") ?? "";
  const authorId = params.get("author_id") ?? params.get("authorId") ?? "";
  const page = getPositiveInteger(params.get("page"), 1);
  const pageSize = getPositiveInteger(
    params.get("page_size"),
    defaultPageSize,
  );
  const hasFilters = Boolean(search || category || authorId);
  const [result, setResult] = useState<PostsResponse | null>(null);
  const [loadedQuery, setLoadedQuery] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [searchResetKey, setSearchResetKey] = useState(0);
  const searchTimeoutRef = useRef<number | null>(null);
  const pendingSearchRef = useRef(search);

  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current !== null) {
        window.clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (searchTimeoutRef.current === null) {
      pendingSearchRef.current = search;
    }
  }, [search]);

  useEffect(() => {
    const currentHref = queryString ? `/posts?${queryString}` : "/posts";
    const requestHref = getPageHref(queryString, page, pageSize);
    if (requestHref !== currentHref) {
      router.replace(requestHref, { scroll: false });
      return;
    }

    const controller = new AbortController();

    void fetchPosts(
      { page, pageSize, search, category, authorId },
      controller.signal,
    )
      .then((response) => {
        if (controller.signal.aborted) return;

        if (
          response.pagination.totalPages !== undefined &&
          response.page > response.pagination.totalPages
        ) {
          router.replace(
            getPageHref(
              queryString,
              response.pagination.totalPages,
              response.pageSize,
            ),
            { scroll: false },
          );
          return;
        }

        setError(null);
        setResult(response);
        setLoadedQuery(queryString);

        const canonicalHref = getPageHref(
          queryString,
          response.page,
          response.pageSize,
        );
        if (canonicalHref !== currentHref) {
          router.replace(canonicalHref, { scroll: false });
        }
      })
      .catch((loadError: unknown) => {
        if (!controller.signal.aborted) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load posts.",
          );
        }
      });

    return () => controller.abort();
  }, [
    page,
    pageSize,
    search,
    category,
    authorId,
    queryString,
    reloadKey,
    router,
  ]);

  function updateFilter(key: "category" | "author_id", value: string) {
    const nextParams = new URLSearchParams(queryString);
    const currentValue =
      key === "author_id"
        ? (nextParams.get("author_id") ?? nextParams.get("authorId") ?? "")
        : (nextParams.get(key) ?? "");
    const currentSearch = nextParams.get("q") ?? "";
    const nextSearch = pendingSearchRef.current;
    const filterChanged = currentValue !== value;
    const searchChanged = currentSearch !== nextSearch;
    if (!filterChanged && !searchChanged) return;

    cancelPendingSearch();

    if (key === "author_id") {
      if (!nextParams.has("author_id") && currentValue) {
        nextParams.set("author_id", currentValue);
      }
      nextParams.delete("authorId");
    }
    if (filterChanged) {
      if (value) {
        nextParams.set(key, value);
      } else {
        nextParams.delete(key);
      }
      nextParams.delete("page");
    }
    if (searchChanged) {
      if (nextSearch) {
        nextParams.set("q", nextSearch);
      } else {
        nextParams.delete("q");
      }
      nextParams.delete("page");
    }
    const query = nextParams.toString();
    router.replace(query ? `/posts?${query}` : "/posts", { scroll: false });
  }

  function updatePage(nextPage: number, nextPageSize = pageSize) {
    const nextParams = new URLSearchParams(queryString);
    if (pendingSearchRef.current) {
      nextParams.set("q", pendingSearchRef.current);
    } else {
      nextParams.delete("q");
    }
    cancelPendingSearch();
    const nextHref = getPageHref(
      nextParams.toString(),
      nextPage,
      nextPageSize,
    );
    const currentHref = queryString ? `/posts?${queryString}` : "/posts";
    if (nextHref !== currentHref) {
      router.replace(nextHref, { scroll: false });
    }
  }

  function updateSearch(value: string) {
    const nextSearch = value.trim();
    pendingSearchRef.current = nextSearch;
    cancelPendingSearch();
    if (nextSearch === search) return;

    searchTimeoutRef.current = window.setTimeout(() => {
      const nextParams = new URLSearchParams(window.location.search);
      if (nextSearch) {
        nextParams.set("q", nextSearch);
      } else {
        nextParams.delete("q");
      }
      nextParams.delete("page");
      const query = nextParams.toString();
      searchTimeoutRef.current = null;
      const currentHref = window.location.pathname + window.location.search;
      const nextHref = query ? `/posts?${query}` : "/posts";
      if (nextHref !== currentHref) {
        router.replace(nextHref, { scroll: false });
      }
    }, searchDebounceMs);
  }

  function cancelPendingSearch() {
    if (searchTimeoutRef.current !== null) {
      window.clearTimeout(searchTimeoutRef.current);
      searchTimeoutRef.current = null;
    }
  }

  function clearPendingSearch() {
    cancelPendingSearch();
    pendingSearchRef.current = "";
    setSearchResetKey((key) => key + 1);
  }

  function retry() {
    if (hasFilters) {
      router.replace("/posts", { scroll: false });
    } else {
      setReloadKey((key) => key + 1);
    }
  }

  function reloadAfterCreate() {
    if (queryString) {
      router.replace("/posts", { scroll: false });
    } else {
      setReloadKey((key) => key + 1);
    }
  }

  return {
    result,
    error,
    isBusy: loadedQuery !== queryString,
    hasFilters,
    search,
    category,
    authorId,
    searchResetKey,
    page,
    pageSize,
    queryString,
    updateFilter,
    updatePage,
    updateSearch,
    clearPendingSearch,
    retry,
    reloadAfterCreate,
  };
}
