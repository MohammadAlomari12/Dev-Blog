import {
  backendErrorResponse,
  fetchBackend,
  readBackendJson,
  relayBackendError,
} from "../../lib/backend-api";
import { normalizeAuthors } from "../../features/authors/services/author-normalizers";

export async function GET() {
  try {
    const response = await fetchBackend("authors");
    if (!response.ok) {
      return relayBackendError(response);
    }

    return Response.json(normalizeAuthors(await readBackendJson(response)));
  } catch (error) {
    return backendErrorResponse(error);
  }
}
