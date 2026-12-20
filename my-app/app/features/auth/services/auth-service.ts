"use client";

import { getApiErrorMessage, readApiJson } from "../../../lib/client-api";
import { isRecord } from "../../../lib/type-guards";
import type {
  AccountAction,
  AuthCapabilities,
  ManagedAccount,
} from "../types";

export async function fetchAuthCapabilities(
  signal: AbortSignal,
): Promise<AuthCapabilities> {
  const response = await fetch("/api/auth/capabilities", {
    cache: "no-store",
    signal,
  });
  const payload = await readApiJson(response);
  if (!response.ok) {
    throw new Error(getApiErrorMessage(payload, response.status));
  }
  if (
    !isRecord(payload) ||
    typeof payload.authenticated !== "boolean" ||
    typeof payload.canCreatePost !== "boolean" ||
    typeof payload.canManageUsers !== "boolean"
  ) {
    throw new Error("The auth capabilities API returned an invalid response.");
  }

  return {
    authenticated: payload.authenticated,
    canCreatePost: payload.canCreatePost,
    canManageUsers: payload.canManageUsers,
  };
}

export async function fetchManagedAccounts(
  signal?: AbortSignal,
): Promise<ManagedAccount[]> {
  const response = await fetch("/api/auth/accounts", {
    cache: "no-store",
    signal,
  });
  const payload = await readApiJson(response);
  if (!response.ok) {
    throw new Error(getApiErrorMessage(payload, response.status));
  }
  if (
    !Array.isArray(payload) ||
    !payload.every(
      (user) =>
        isRecord(user) &&
        (user.account_type === "user" || user.account_type === "author") &&
        typeof user.id === "number" &&
        Number.isSafeInteger(user.id) &&
        user.id > 0 &&
        typeof user.display_name === "string" &&
        typeof user.username === "string" &&
        (user.status === "pending" ||
          user.status === "approved" ||
          user.status === "rejected" ||
          user.status === "deleted"),
    )
  ) {
    throw new Error("The backend returned an invalid account list.");
  }

  return payload;
}

export async function moderateAccount(
  account: Pick<ManagedAccount, "account_type" | "username">,
  action: AccountAction,
) {
  const response = await fetch(
    `/api/auth/accounts/${account.account_type}/${encodeURIComponent(account.username)}/${action}`,
    { method: "POST" },
  );
  if (!response.ok) {
    const payload = await readApiJson(response);
    throw new Error(getApiErrorMessage(payload, response.status));
  }
}

export async function deleteAccount(
  account: Pick<ManagedAccount, "account_type" | "username">,
) {
  const response = await fetch(
    `/api/auth/accounts/${account.account_type}/${encodeURIComponent(account.username)}`,
    { method: "DELETE" },
  );
  if (!response.ok) {
    const payload = await readApiJson(response);
    throw new Error(getApiErrorMessage(payload, response.status));
  }
}
