import { isRecord } from "../../../lib/type-guards";
import type { Author } from "../types";

export function normalizeAuthors(value: unknown): Author[] {
  if (!Array.isArray(value)) {
    throw new Error("Authors API response must be an array.");
  }

  return value.map((entry) => {
    if (
      !isRecord(entry) ||
      typeof entry.id !== "number" ||
      !Number.isSafeInteger(entry.id) ||
      entry.id < 1 ||
      typeof entry.name !== "string" ||
      !entry.name.trim() ||
      (entry.role !== undefined &&
        entry.role !== null &&
        typeof entry.role !== "string") ||
      typeof entry.post_count !== "number" ||
      !Number.isSafeInteger(entry.post_count) ||
      entry.post_count < 0
    ) {
      throw new Error("Authors API returned an author with invalid fields.");
    }

    return {
      id: entry.id,
      name: entry.name,
      ...(typeof entry.role === "string" ? { role: entry.role } : {}),
      post_count: entry.post_count,
    };
  });
}
