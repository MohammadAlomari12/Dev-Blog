import {
  backendErrorResponse,
  fetchAuthenticatedBackend,
  readBackendJson,
  relayBackendError,
} from "../../../lib/backend-api";
import { isRecord } from "../../../lib/type-guards";

export async function GET() {
  try {
    const response = await fetchAuthenticatedBackend("auth/accounts");
    if (!response) {
      return Response.json(
        { error: "Sign in with an admin account to manage accounts." },
        { status: 401 },
      );
    }
    if (!response.ok) {
      return relayBackendError(response);
    }

    const accounts = await readBackendJson(response);
    if (
      !Array.isArray(accounts) ||
      !accounts.every(
        (account) =>
          isRecord(account) &&
          (account.account_type === "user" ||
            account.account_type === "author") &&
          typeof account.id === "number" &&
          Number.isSafeInteger(account.id) &&
          account.id > 0 &&
          typeof account.username === "string" &&
          typeof account.display_name === "string" &&
          (account.status === "pending" ||
            account.status === "approved" ||
            account.status === "rejected" ||
            account.status === "deleted"),
      )
    ) {
      throw new Error("The backend returned an invalid account list.");
    }

    return Response.json(accounts);
  } catch (error) {
    return backendErrorResponse(error);
  }
}
