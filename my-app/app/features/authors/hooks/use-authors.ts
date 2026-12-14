"use client";

import { useEffect, useState } from "react";
import { fetchAuthors } from "../services/authors-service";
import type { Author } from "../types";

type AuthorsState = {
  authors: Author[] | null;
  error: string | null;
};

export function useAuthors(): AuthorsState {
  const [authors, setAuthors] = useState<Author[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    void fetchAuthors(controller.signal)
      .then((loadedAuthors) => {
        if (!controller.signal.aborted) {
          setAuthors(loadedAuthors);
        }
      })
      .catch((loadError: unknown) => {
        if (!controller.signal.aborted) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load authors.",
          );
        }
      });

    return () => controller.abort();
  }, []);

  return { authors, error };
}
