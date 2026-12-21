import {
  backendErrorResponse,
  fetchBackend,
  relayBackendError,
} from "../../../lib/backend-api";
import { isRecord } from "../../../lib/type-guards";

export async function POST(request: Request) {
  let credentials: unknown;
  try {
    credentials = await request.json();
  } catch {
    return Response.json(
      { error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  if (
    !isRecord(credentials) ||
    typeof credentials.username !== "string" ||
    !credentials.username.trim() ||
    typeof credentials.password !== "string" ||
    !credentials.password
  ) {
    return Response.json(
      { error: "Username and password are required." },
      { status: 400 },
    );
  }

  try {
    const response = await fetchBackend("auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: credentials.username.trim(),
        password: credentials.password,
      }),
    });

    if (!response.ok) {
      return relayBackendError(response);
    }

    const setCookie = response.headers.get("set-cookie");
    if (
      !setCookie ||
      !/\baccess_token=/i.test(setCookie) ||
      !/;\s*httponly\b/i.test(setCookie)
    ) {
      return Response.json(
        {
          error:
            "The backend login response must set an HttpOnly access_token cookie.",
        },
        { status: 502 },
      );
    }

    return new Response(null, {
      status: 204,
      headers: { "Set-Cookie": setCookie },
    });
  } catch (error) {
    return backendErrorResponse(error);
  }
}
