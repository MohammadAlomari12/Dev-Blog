import {
  backendErrorResponse,
  fetchAuthenticatedBackend,
  relayBackendError,
  relayBackendResponse,
} from "../../../lib/backend-api";

function expiredAccessCookie() {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `access_token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
}

export async function POST() {
  try {
    const response = await fetchAuthenticatedBackend("auth/logout", {
      method: "POST",
    });

    if (response && !response.ok) {
      return relayBackendError(response);
    }

    const setCookie = response?.headers.get("set-cookie");
    if (response && setCookie) {
      return relayBackendResponse(response);
    }

    return new Response(null, {
      status: 204,
      headers: { "Set-Cookie": expiredAccessCookie() },
    });
  } catch (error) {
    return backendErrorResponse(error);
  }
}
