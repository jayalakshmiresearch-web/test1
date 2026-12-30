export const AI_PROVIDER_ADDRESSES = {
  Victopia: "https://llm.victopialabs.com/v1",
  Gemini: "https://generativelanguage.googleapis.com/v1beta/openai",
  Other: "",
} as const;

export type AiProviderName = keyof typeof AI_PROVIDER_ADDRESSES;

export const AI_PROVIDER_NAMES: AiProviderName[] = [
  "Victopia",
  "Gemini",
  "Other",
];

export function isAiProviderName(value: unknown): value is AiProviderName {
  return (
    typeof value === "string" &&
    Object.prototype.hasOwnProperty.call(AI_PROVIDER_ADDRESSES, value)
  );
}

export function isHttpsAddress(value: string): boolean {
  if (!value.startsWith("https://")) {
    return false;
  }

  try {
    const url = new URL(value);
    return url.protocol === "https:";
  } catch {
    return false;
  }
}

export function normalizeAddress(value: string): string {
  return value.trim().replace(/\/+$/, "");
}
