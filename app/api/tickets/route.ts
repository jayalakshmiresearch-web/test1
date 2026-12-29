import { connection } from "next/server";
import { sendTicketEmail } from "@/lib/email";
import type { TicketPriority } from "@/lib/tickets";
import { jsonResponse } from "./http";
import { getSupabaseAdmin } from "./supabase";

const MAX_TITLE_LENGTH = 200;
const MAX_DESCRIPTION_LENGTH = 5000;
const PRIORITIES: TicketPriority[] = ["Low", "Medium", "High"];

export async function GET() {
  await connection();

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("tickets")
      .select("*")
      .order("id", { ascending: true });

    if (error) {
      throw error;
    }

    return jsonResponse({ tickets: data ?? [] });
  } catch (error) {
    console.error(
      "Failed to load tickets:",
      error instanceof Error ? error.message : "Unknown error",
    );
    return jsonResponse({ error: "Could not load tickets" }, 500);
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
  const title = typeof input.title === "string" ? input.title.trim() : "";
  const description =
    typeof input.description === "string" ? input.description.trim() : "";

  if (!title) {
    return jsonResponse({ error: "Please enter a title" }, 400);
  }

  if (title.length > MAX_TITLE_LENGTH) {
    return jsonResponse(
      { error: `Title must be ${MAX_TITLE_LENGTH} characters or fewer` },
      400,
    );
  }

  if (description.length > MAX_DESCRIPTION_LENGTH) {
    return jsonResponse(
      {
        error: `Description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer`,
      },
      400,
    );
  }

  if (
    typeof input.priority !== "string" ||
    !PRIORITIES.includes(input.priority as TicketPriority)
  ) {
    return jsonResponse(
      { error: "Priority must be Low, Medium or High" },
      400,
    );
  }

  const priority = input.priority as TicketPriority;

  try {
    const supabase = getSupabaseAdmin();
    const { data: ticket, error } = await supabase
      .from("tickets")
      .insert({
        title,
        description,
        priority,
        status: "Open",
      })
      .select("*")
      .single();

    if (error || !ticket) {
      throw error ?? new Error("Ticket was not returned");
    }

    try {
      await sendTicketEmail(ticket);
    } catch (error) {
      console.error(
        "Failed to send ticket email:",
        error instanceof Error ? error.message : "Unknown error",
      );
    }

    return jsonResponse({ ticket }, 201);
  } catch (error) {
    console.error(
      "Failed to create ticket:",
      error instanceof Error ? error.message : "Unknown error",
    );
    return jsonResponse({ error: "Could not create ticket" }, 500);
  }
}
