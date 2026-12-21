import {
  backendErrorResponse,
  fetchAuthenticatedBackend,
  readBackendJson,
  relayBackendError,
} from "../../../lib/backend-api";
import { isRecord } from "../../../lib/type-guards";

const noPermissions = {
  authenticated: false,
  canCreatePost: false,
  canManageUsers: false,
};

export async function GET() {
  try {
    const capabilityResponse = await fetchAuthenticatedBackend(
      "auth/capabilities",
    );

    if (!capabilityResponse || capabilityResponse.status === 401) {
      return Response.json(noPermissions);
    }
    if (!capabilityResponse.ok) {
      return relayBackendError(capabilityResponse);
    }

    const payload = await readBackendJson(capabilityResponse);
    if (
      !isRecord(payload) ||
      typeof payload.can_create_post !== "boolean" ||
      typeof payload.can_manage_users !== "boolean"
    ) {
      throw new Error(
        "The backend returned an invalid auth capabilities response.",
      );
    }

    return Response.json({
      authenticated: true,
      canCreatePost: payload.can_create_post,
      canManageUsers: payload.can_manage_users,
    });
  } catch (error) {
    return backendErrorResponse(error);
  }
}
