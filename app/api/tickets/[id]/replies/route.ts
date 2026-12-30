import { sendReplyEmail } from "@/lib/email";
import { jsonResponse } from "../../http";
import { getSupabaseAdmin } from "../../supabase";

const ID_PATTERN = /^[1-9]\d{0,17}$/;
const MAX_REPLY_LENGTH = 5000;

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  if (!ID_PATTERN.test(id)) {
    return jsonResponse({ error: "Ticket not found" }, 404);
  }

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
  const replyBody =
    typeof input.body === "string" ? input.body.trim() : "";

  if (!replyBody) {
    return jsonResponse({ error: "Please enter a reply" }, 400);
  }

  if (replyBody.length > MAX_REPLY_LENGTH) {
    return jsonResponse(
      { error: `Reply must be ${MAX_REPLY_LENGTH} characters or fewer` },
      400,
    );
  }

  try {
    const supabase = getSupabaseAdmin();

    const { data: ticket, error: ticketError } = await supabase
      .from("tickets")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (ticketError) {
      throw ticketError;
    }

    if (!ticket) {
      return jsonResponse({ error: "Ticket not found" }, 404);
    }

    const { data: reply, error: replyError } = await supabase
      .from("replies")
      .insert({
        ticket_id: ticket.id,
        body: replyBody,
      })
      .select("*")
      .single();

    if (replyError || !reply) {
      throw replyError ?? new Error("Reply was not returned");
    }

    try {
      await sendReplyEmail(ticket, reply.body);
      return jsonResponse({ reply, emailSent: true }, 201);
    } catch (error) {
      console.error(
        "Failed to send reply email:",
        error instanceof Error ? error.message : "Unknown error",
      );
      return jsonResponse(
        {
          reply,
          emailSent: false,
          message: "Reply saved, but the email could not be sent.",
        },
        201,
      );
    }
  } catch (error) {
    console.error(
      "Failed to save reply:",
      error instanceof Error ? error.message : "Unknown error",
    );
    return jsonResponse({ error: "Could not save reply" }, 500);
  }
}
