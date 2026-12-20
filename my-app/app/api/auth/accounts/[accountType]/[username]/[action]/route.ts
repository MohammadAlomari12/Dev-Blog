import {
  backendErrorResponse,
  fetchAuthenticatedBackend,
  relayBackendError,
  relayBackendResponse,
} from "../../../../../../lib/backend-api";

type RouteContext = {
  params: Promise<{
    accountType: string;
    username: string;
    action: string;
  }>;
};

export async function POST(_request: Request, { params }: RouteContext) {
  const { accountType, username, action } = await params;
  if (
    (accountType !== "user" && accountType !== "author") ||
    (action !== "approve" && action !== "reject")
  ) {
    return Response.json({ error: "Unknown account action." }, { status: 404 });
  }

  try {
    const response = await fetchAuthenticatedBackend(
      `auth/accounts/${accountType}/${encodeURIComponent(username)}/${action}`,
      { method: "POST" },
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
