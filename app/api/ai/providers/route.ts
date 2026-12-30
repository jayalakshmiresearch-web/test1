import { connection } from "next/server";
import { jsonResponse } from "@/app/api/tickets/http";
import {
  getErrorReason,
  getSupabaseAdmin,
} from "@/app/api/tickets/supabase";
import {
  isAiProviderName,
  isHttpsAddress,
  normalizeAddress,
} from "@/lib/ai-providers";
import { encryptSecret } from "@/lib/crypto";

const SAFE_COLUMNS = "name, model, hint, active";

export async function GET() {
  await connection();

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("ai_providers")
      .select(SAFE_COLUMNS)
      .order("name", { ascending: true });

    if (error) {
      throw error;
    }

    return jsonResponse({ providers: data ?? [] });
  } catch (error) {
    console.error("Failed to load AI providers:", getErrorReason(error));
    return jsonResponse({ error: "Could not load AI settings" }, 500);
  }
}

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
  const name = input.name;

  if (!isAiProviderName(name)) {
    return jsonResponse({ error: "Unknown provider" }, 400);
  }

  const address =
    typeof input.address === "string" ? normalizeAddress(input.address) : "";
  const model = typeof input.model === "string" ? input.model.trim() : "";
  const apiKey = typeof input.apiKey === "string" ? input.apiKey.trim() : "";

  if (!address || !isHttpsAddress(address)) {
    return jsonResponse({ error: "Address must start with https://" }, 400);
  }

  if (!model) {
    return jsonResponse({ error: "Please choose a model" }, 400);
  }

  if (!apiKey) {
    return jsonResponse({ error: "Please enter an API key" }, 400);
  }

  try {
    const secret = encryptSecret(apiKey);
    const hint = apiKey.slice(-4);
    const supabase = getSupabaseAdmin();

    const { data: existing, error: existingError } = await supabase
      .from("ai_providers")
      .select("name")
      .eq("name", name)
      .maybeSingle();

    if (existingError) {
      throw existingError;
    }

    if (existing) {
      const { data: provider, error } = await supabase
        .from("ai_providers")
        .update({ address, model, secret, hint })
        .eq("name", name)
        .select(SAFE_COLUMNS)
        .single();

      if (error || !provider) {
        throw error ?? new Error("Provider was not returned");
      }

      return jsonResponse({ provider });
    }

    const { data: provider, error } = await supabase
      .from("ai_providers")
      .insert({
        name,
        address,
        model,
        secret,
        hint,
        active: false,
      })
      .select(SAFE_COLUMNS)
      .single();

    if (error || !provider) {
      throw error ?? new Error("Provider was not returned");
    }

    return jsonResponse({ provider }, 201);
  } catch (error) {
    console.error("Failed to save AI provider:", getErrorReason(error));
    return jsonResponse({ error: "Could not save AI settings" }, 500);
  }
}
