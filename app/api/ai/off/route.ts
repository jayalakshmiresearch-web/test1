import { jsonResponse } from "@/app/api/tickets/http";
import {
  getErrorReason,
  getSupabaseAdmin,
} from "@/app/api/tickets/supabase";

export async function POST() {
  try {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase
      .from("ai_providers")
      .update({ active: false })
      .eq("active", true);

    if (error) {
      throw error;
    }

    return jsonResponse({ ok: true });
  } catch (error) {
    console.error("Failed to turn AI off:", getErrorReason(error));
    return jsonResponse({ error: "Could not update AI settings" }, 500);
  }
}
