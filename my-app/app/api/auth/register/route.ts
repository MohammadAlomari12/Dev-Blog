import {
  backendErrorResponse,
  fetchBackend,
  relayBackendError,
  relayBackendResponse,
} from "../../../lib/backend-api";
import { isRecord } from "../../../lib/type-guards";

export async function POST(request: Request) {
  let registration: unknown;
  try {
    registration = await request.json();
  } catch {
    return Response.json(
      { error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  if (
    !isRecord(registration) ||
    typeof registration.username !== "string" ||
    !registration.username.trim() ||
    typeof registration.password !== "string" ||
    !registration.password ||
    typeof registration.name !== "string" ||
    !registration.name.trim() ||
    (registration.role !== "user" && registration.role !== "author")
  ) {
    return Response.json(
      { error: "Name, username, password, and account type are required." },
      { status: 400 },
    );
  }

  try {
    const response = await fetchBackend("auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: registration.username.trim(),
        password: registration.password,
        name: registration.name.trim(),
        role: registration.role,
      }),
    });

    return response.ok
      ? relayBackendResponse(response)
      : relayBackendError(response);
  } catch (error) {
    return backendErrorResponse(error);
  }
}
