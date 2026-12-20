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
    if (!isRecord(payload) || typeof payload.can_create_post !== "boolean") {
      throw new Error(
        "The backend returned an invalid auth capabilities response.",
      );
    }

    const adminResponse = await fetchAuthenticatedBackend("auth/users");
    if (!adminResponse || adminResponse.status === 401) {
      return Response.json(noPermissions);
    }
    if (!adminResponse.ok && adminResponse.status !== 403) {
      return relayBackendError(adminResponse);
    }
    if (adminResponse.body) {
      void adminResponse.body.cancel().catch((error: unknown) => {
        console.error("Could not close the admin permission response body.", error);
      });
    }

    return Response.json({
      authenticated: true,
      canCreatePost: payload.can_create_post,
      canManageUsers: adminResponse.ok,
    });
  } catch (error) {
    return backendErrorResponse(error);
  }
}
