import {
  backendErrorResponse,
  fetchAuthenticatedBackend,
  readBackendJson,
  relayBackendError,
} from "../../../lib/backend-api";
import { isRecord } from "../../../lib/type-guards";

export async function GET() {
  try {
    const response = await fetchAuthenticatedBackend("accounts/users");
    if (!response) {
      return Response.json(
        { error: "Sign in with an approved author account to manage users." },
        { status: 401 },
      );
    }
    if (!response.ok) {
      return relayBackendError(response);
    }

    const users = await readBackendJson(response);
    if (
      !Array.isArray(users) ||
      !users.every(
        (user) =>
          isRecord(user) &&
          typeof user.id === "number" &&
          typeof user.name === "string" &&
          typeof user.username === "string" &&
          typeof user.role === "string" &&
          typeof user.status === "string",
      )
    ) {
      throw new Error("The backend returned an invalid user list.");
    }

    return Response.json(users);
  } catch (error) {
    return backendErrorResponse(error);
  }
}
