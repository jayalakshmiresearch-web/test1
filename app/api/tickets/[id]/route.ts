import { connection } from "next/server";
import { jsonResponse } from "../http";
import { getSupabaseAdmin } from "../supabase";

const ID_PATTERN = /^[1-9]\d{0,17}$/;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  await connection();

  const { id } = await params;

  if (!ID_PATTERN.test(id)) {
    return jsonResponse({ error: "Ticket not found" }, 404);
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data: ticket, error } = await supabase
      .from("tickets")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!ticket) {
      return jsonResponse({ error: "Ticket not found" }, 404);
    }

    return jsonResponse({ ticket });
  } catch (error) {
    console.error(
      "Failed to load ticket:",
      error instanceof Error ? error.message : "Unknown error",
    );
    return jsonResponse({ error: "Could not load ticket" }, 500);
  }
}
