"use client";

import { getApiErrorMessage, readApiJson } from "../../../lib/client-api";
import { normalizeAuthors } from "./author-normalizers";

export async function fetchAuthors(signal: AbortSignal) {
  const response = await fetch("/api/authors", { signal });
  const payload = await readApiJson(response);
  if (!response.ok) {
    throw new Error(getApiErrorMessage(payload, response.status));
  }

  return normalizeAuthors(payload);
}
