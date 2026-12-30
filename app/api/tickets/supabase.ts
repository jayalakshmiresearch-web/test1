import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export function getErrorReason(error: unknown): string {
  let reason = "Unknown error";

  if (error instanceof Error) {
    reason = error.message;
  } else if (typeof error === "object" && error !== null) {
    const details = error as {
      code?: unknown;
      message?: unknown;
      details?: unknown;
      hint?: unknown;
    };
    const parts: string[] = [];

    if (typeof details.code === "string" && details.code) {
      parts.push(details.code);
    }
    if (typeof details.message === "string" && details.message) {
      parts.push(details.message);
    }
    if (typeof details.details === "string" && details.details) {
      parts.push(details.details);
    }
    if (typeof details.hint === "string" && details.hint) {
      parts.push(details.hint);
    }

    if (parts.length > 0) {
      reason = parts.join(" | ");
    }
  }

  const secrets = [
    process.env.SUPABASE_SECRET_KEY,
    process.env.GMAIL_APP_PASSWORD,
    process.env.STAFF_PASSWORD,
    process.env.SETTINGS_SECRET,
  ].filter((value): value is string => typeof value === "string" && value.length > 0);

  for (const secret of secrets) {
    reason = reason.split(secret).join("[REDACTED]");
  }

  return reason;
}

export function getSupabaseAdmin(): SupabaseClient {
  const url = process.env.SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secretKey) {
    throw new Error("Server database is not configured");
  }

  return createClient(url, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
