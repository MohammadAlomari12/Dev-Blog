import { isRecord } from "./type-guards";

export async function readApiJson(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) {
    throw new Error("The API returned an empty response.");
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

export function getApiErrorMessage(payload: unknown, status: number) {
  if (isRecord(payload)) {
    const message = payload.detail ?? payload.error ?? payload.message;
    if (typeof message === "string") {
      return message;
    }
    if (message !== undefined) {
      return JSON.stringify(message);
    }
  }

  return `Request failed with status ${status}.`;
}
