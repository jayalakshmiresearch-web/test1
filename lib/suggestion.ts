import type { TicketPriority } from "./tickets";

const PRIORITIES: TicketPriority[] = ["Low", "Medium", "High"];

function checkPriority(value: unknown): TicketPriority | null {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();

  return PRIORITIES.includes(trimmed as TicketPriority)
    ? (trimmed as TicketPriority)
    : null;
}

export function checkSuggestion(data: unknown): TicketPriority | null {
  if (typeof data === "string") {
    const trimmed = data.trim();

    if (!trimmed) {
      return null;
    }

    try {
      const parsed: unknown = JSON.parse(trimmed);

      if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
        return checkPriority((parsed as Record<string, unknown>).priority);
      }

      return checkPriority(parsed);
    } catch {
      return checkPriority(trimmed);
    }
  }

  if (
    typeof data === "object" &&
    data !== null &&
    !Array.isArray(data)
  ) {
    return checkPriority((data as Record<string, unknown>).priority);
  }

  return null;
}
