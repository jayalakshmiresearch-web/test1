import { jsonResponse } from "@/app/api/tickets/http";
import {
  getErrorReason,
  getSupabaseAdmin,
} from "@/app/api/tickets/supabase";
import { isAiProviderName } from "@/lib/ai-providers";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;

  if (!isAiProviderName(name)) {
    return jsonResponse({ error: "Provider not found" }, 404);
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("ai_providers")
      .delete()
      .eq("name", name)
      .select("name");

    if (error) {
      throw error;
    }

    if (!data || data.length === 0) {
      return jsonResponse({ error: "Provider not found" }, 404);
    }

    return jsonResponse({ ok: true });
  } catch (error) {
    console.error("Failed to remove AI provider:", getErrorReason(error));
    return jsonResponse({ error: "Could not remove AI settings" }, 500);
  }
}
