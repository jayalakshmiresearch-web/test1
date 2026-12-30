import { jsonResponse } from "@/app/api/tickets/http";
import { isHttpsAddress, normalizeAddress } from "@/lib/ai-providers";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid request body" }, 400);
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return jsonResponse({ error: "Invalid request body" }, 400);
  }

  const input = body as Record<string, unknown>;
  const address =
    typeof input.address === "string" ? normalizeAddress(input.address) : "";
  const apiKey =
    typeof input.apiKey === "string" ? input.apiKey.trim() : "";

  if (!address || !isHttpsAddress(address)) {
    return jsonResponse(
      { error: "Address must start with https://" },
      400,
    );
  }

  if (!apiKey) {
    return jsonResponse({ error: "Please enter an API key" }, 400);
  }

  try {
    const response = await fetch(`${address}/models`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        return jsonResponse({ error: "The API key was refused" }, 400);
      }

      return jsonResponse({ error: "Could not check the key" }, 502);
    }

    const data: unknown = await response.json();
    const rawModels =
      typeof data === "object" &&
      data !== null &&
      Array.isArray((data as { data?: unknown }).data)
        ? ((data as { data: unknown[] }).data ?? [])
        : [];

    const models = rawModels
      .map((item) =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as { id?: unknown }).id === "string"
          ? (item as { id: string }).id
          : null,
      )
      .filter((name): name is string => name !== null)
      .sort();

    return jsonResponse({ models });
  } catch (error) {
    const timedOut =
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError");

    console.error(
      "Failed to check AI key:",
      timedOut ? "Request timed out" : "Request failed",
    );

    return jsonResponse(
      {
        error: timedOut
          ? "The provider took too long to respond"
          : "Could not reach the provider",
      },
      timedOut ? 504 : 502,
    );
  }
}
