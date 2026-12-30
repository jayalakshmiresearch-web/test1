import { jsonResponse } from "@/app/api/tickets/http";
import {
  getErrorReason,
  getSupabaseAdmin,
} from "@/app/api/tickets/supabase";
import { isAiProviderName } from "@/lib/ai-providers";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;

  if (!isAiProviderName(name)) {
    return jsonResponse({ error: "Provider not found" }, 404);
  }

  try {
    const supabase = getSupabaseAdmin();

    const { data: existing, error: existingError } = await supabase
      .from("ai_providers")
      .select("name")
      .eq("name", name)
      .maybeSingle();

    if (existingError) {
      throw existingError;
    }

    if (!existing) {
      return jsonResponse({ error: "Provider not found" }, 404);
    }

    const { error: clearError } = await supabase
      .from("ai_providers")
      .update({ active: false })
      .eq("active", true);

    if (clearError) {
      throw clearError;
    }

    const { data: provider, error } = await supabase
      .from("ai_providers")
      .update({ active: true })
      .eq("name", name)
      .select("name, model, hint, active")
      .single();

    if (error || !provider) {
      throw error ?? new Error("Provider was not returned");
    }

    return jsonResponse({ provider });
  } catch (error) {
    console.error("Failed to activate AI provider:", getErrorReason(error));
    return jsonResponse({ error: "Could not update AI settings" }, 500);
  }
}
