import type { PaginationMetadata } from "../../../common/types/pagination";

function getOptionalInteger(
  value: Record<string, unknown>,
  keys: string[],
  label: string,
  minimum: number,
) {
  const key = keys.find((candidate) => value[candidate] !== undefined);
  if (!key) return undefined;

  const result = value[key];
  if (
    typeof result !== "number" ||
    !Number.isSafeInteger(result) ||
    result < minimum
  ) {
    throw new Error(`Posts API returned invalid ${label} pagination metadata.`);
  }

  return result;
}

function normalizePaginationMetadata(
  value: Record<string, unknown>,
  page: number,
  pageSize: number,
  receivedCount: number,
): PaginationMetadata {
  const totalCount = getOptionalInteger(
    value,
    ["total_count", "totalCount", "total"],
    "total count",
    0,
  );
  const suppliedTotalPages = getOptionalInteger(
    value,
    ["total_pages", "totalPages"],
    "total pages",
    0,
  );
  const totalPages =
    suppliedTotalPages === undefined
      ? totalCount === undefined
        ? undefined
        : Math.max(1, Math.ceil(totalCount / pageSize))
      : Math.max(1, suppliedTotalPages);
  const hasNextKey = ["has_next_page", "has_next", "hasNextPage"].find(
    (key) => value[key] !== undefined,
  );
  const suppliedHasNext = hasNextKey ? value[hasNextKey] : undefined;

  if (suppliedHasNext !== undefined && typeof suppliedHasNext !== "boolean") {
    throw new Error("Posts API returned invalid has-next-page metadata.");
  }

  return {
    ...(totalCount === undefined ? {} : { totalCount }),
    hasNextPage:
      typeof suppliedHasNext === "boolean"
        ? suppliedHasNext
        : totalPages !== undefined
          ? page < totalPages
          : receivedCount === pageSize,
    ...(totalPages === undefined ? {} : { totalPages }),
  };
}

export function normalizePageMetadata(
  value: Record<string, unknown>,
  requestedPage: number,
  requestedPageSize: number,
  receivedCount: number,
) {
  const page =
    getOptionalInteger(value, ["page"], "page", 1) ?? requestedPage;
  const pageSize =
    getOptionalInteger(
      value,
      ["page_size", "pageSize"],
      "page size",
      1,
    ) ?? requestedPageSize;
  if (pageSize !== requestedPageSize) {
    throw new Error(
      `The backend returned a page size of ${pageSize} for a requested page size of ${requestedPageSize}.`,
    );
  }

  return {
    page,
    pageSize,
    pagination: normalizePaginationMetadata(
      value,
      page,
      pageSize,
      receivedCount,
    ),
  };
}
