import { cookies } from "next/headers";

export class BackendApiError extends Error {
  constructor(
    message: string,
    readonly status = 502,
  ) {
    super(message);
    this.name = "BackendApiError";
  }
}

export function getBackendUrl(path: string) {
  const configuredUrl = process.env.BACKEND_API_BASE_URL;
  if (!configuredUrl) {
    throw new BackendApiError(
      "BACKEND_API_BASE_URL is not configured.",
      500,
    );
  }

  let baseUrl: URL;
  try {
    baseUrl = new URL(configuredUrl);
  } catch {
    throw new BackendApiError(
      "BACKEND_API_BASE_URL must be an absolute HTTP or HTTPS URL.",
      500,
    );
  }

  if (baseUrl.protocol !== "http:" && baseUrl.protocol !== "https:") {
    throw new BackendApiError(
      "BACKEND_API_BASE_URL must use HTTP or HTTPS.",
      500,
    );
  }

  const normalizedBaseUrl = baseUrl.href.endsWith("/")
    ? baseUrl.href
    : `${baseUrl.href}/`;
  return new URL(path.replace(/^\/+/, ""), normalizedBaseUrl);
}

export async function fetchBackend(path: string, init?: RequestInit) {
  const url = getBackendUrl(path);

  try {
    return await fetch(url, { ...init, cache: "no-store" });
  } catch (error) {
    throw new BackendApiError(
      error instanceof Error
        ? `Could not connect to the backend API: ${error.message}`
        : "Could not connect to the backend API.",
    );
  }
}

export async function fetchAuthenticatedBackend(
  path: string,
  init?: RequestInit,
) {
  const accessToken = (await cookies()).get("access_token")?.value;
  if (!accessToken) {
    return null;
  }

  const headers = new Headers(init?.headers);
  headers.set("Cookie", `access_token=${accessToken}`);
  return fetchBackend(path, { ...init, headers });
}

export async function readBackendJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    throw new BackendApiError("The backend API returned invalid JSON.");
  }
}

export async function relayBackendResponse(response: Response) {
  const headers = new Headers();
  const contentType = response.headers.get("content-type");
  const setCookie = response.headers.get("set-cookie");
  if (contentType) {
    headers.set("content-type", contentType);
  }
  if (setCookie) {
    headers.append("set-cookie", setCookie);
  }

  const body =
    response.status === 204 ||
    response.status === 205 ||
    response.status === 304
      ? null
      : await response.arrayBuffer();
  return new Response(body, { status: response.status, headers });
}

export async function relayBackendError(response: Response) {
  const body = await response.text();
  const headers = new Headers();
  const contentType = response.headers.get("content-type");
  if (contentType) {
    headers.set("content-type", contentType);
  }

  return new Response(
    body || JSON.stringify({ error: `Backend request failed (${response.status}).` }),
    {
      status: response.status,
      headers,
    },
  );
}

export function backendErrorResponse(error: unknown) {
  return Response.json(
    {
      error:
        error instanceof Error
          ? error.message
          : "The backend API request failed.",
    },
    {
      status: error instanceof BackendApiError ? error.status : 502,
    },
  );
}
