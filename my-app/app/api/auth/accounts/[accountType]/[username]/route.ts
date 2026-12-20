import {
  backendErrorResponse,
  fetchAuthenticatedBackend,
  relayBackendError,
  relayBackendResponse,
} from "../../../../../lib/backend-api";

type RouteContext = {
  params: Promise<{ accountType: string; username: string }>;
};

export async function DELETE(_request: Request, { params }: RouteContext) {
  const { accountType, username } = await params;
  if (accountType !== "user" && accountType !== "author") {
    return Response.json({ error: "Unknown account type." }, { status: 404 });
  }

  try {
    const response = await fetchAuthenticatedBackend(
      `auth/accounts/${accountType}/${encodeURIComponent(username)}`,
      { method: "DELETE" },
    );
    if (!response) {
      return Response.json({ error: "Sign in is required." }, { status: 401 });
    }

    return response.ok
      ? relayBackendResponse(response)
      : relayBackendError(response);
  } catch (error) {
    return backendErrorResponse(error);
  }
}
