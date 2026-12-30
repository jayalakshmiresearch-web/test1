import { connection } from "next/server";
import type { TicketPriority, TicketStatus } from "@/lib/tickets";
import { jsonResponse } from "../http";
import { getSupabaseAdmin } from "../supabase";

const ID_PATTERN = /^[1-9]\d{0,17}$/;
const STATUSES: TicketStatus[] = ["Open", "In progress", "Closed"];
const PRIORITIES: TicketPriority[] = ["Low", "Medium", "High"];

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
    const [ticketResult, usersResult, repliesResult] = await Promise.all([
      supabase.from("tickets").select("*").eq("id", id).maybeSingle(),
      supabase
        .from("users")
        .select("id, name")
        .order("name", { ascending: true }),
      supabase
        .from("replies")
        .select("*")
        .eq("ticket_id", id)
        .order("id", { ascending: true }),
    ]);

    if (ticketResult.error) {
      throw ticketResult.error;
    }

    if (usersResult.error) {
      throw usersResult.error;
    }

    if (repliesResult.error) {
      throw repliesResult.error;
    }

    if (!ticketResult.data) {
      return jsonResponse({ error: "Ticket not found" }, 404);
    }

    return jsonResponse({
      ticket: ticketResult.data,
      users: usersResult.data ?? [],
      replies: repliesResult.data ?? [],
    });
  } catch (error) {
    console.error(
      "Failed to load ticket:",
      error instanceof Error ? error.message : "Unknown error",
    );
    return jsonResponse({ error: "Could not load ticket" }, 500);
  }
}

export async function PATCH(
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
  const updates: Record<string, unknown> = {};
  let assignedUserId: number | null | undefined;

  if ("status" in input) {
    if (
      typeof input.status !== "string" ||
      !STATUSES.includes(input.status as TicketStatus)
    ) {
      return jsonResponse(
        { error: "Status must be Open, In progress or Closed" },
        400,
      );
    }
    updates.status = input.status;
  }

  if ("priority" in input) {
    if (
      typeof input.priority !== "string" ||
      !PRIORITIES.includes(input.priority as TicketPriority)
    ) {
      return jsonResponse(
        { error: "Priority must be Low, Medium or High" },
        400,
      );
    }
    updates.priority = input.priority;
  }

  if ("assigned_to" in input) {
    if (input.assigned_to === null) {
      assignedUserId = null;
    } else {
      let candidate: number | null = null;

      if (
        typeof input.assigned_to === "number" &&
        Number.isSafeInteger(input.assigned_to) &&
        input.assigned_to > 0
      ) {
        candidate = input.assigned_to;
      } else if (
        typeof input.assigned_to === "string" &&
        /^[1-9]\d{0,17}$/.test(input.assigned_to)
      ) {
        const parsed = Number(input.assigned_to);
        if (Number.isSafeInteger(parsed)) {
          candidate = parsed;
        }
      }

      if (candidate === null) {
        return jsonResponse({ error: "Unknown user" }, 400);
      }

      assignedUserId = candidate;
    }
    updates.assigned_to = assignedUserId;
  }

  if (Object.keys(updates).length === 0) {
    return jsonResponse({ error: "No changes provided" }, 400);
  }

  try {
    const supabase = getSupabaseAdmin();

    if (typeof assignedUserId === "number") {
      const { data: user, error: userError } = await supabase
        .from("users")
        .select("id")
        .eq("id", assignedUserId)
        .maybeSingle();

      if (userError) {
        throw userError;
      }

      if (!user) {
        return jsonResponse({ error: "Unknown user" }, 400);
      }
    }

    const { data: ticket, error } = await supabase
      .from("tickets")
      .update(updates)
      .eq("id", id)
      .select("*")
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
      "Failed to update ticket:",
      error instanceof Error ? error.message : "Unknown error",
    );
    return jsonResponse({ error: "Could not update ticket" }, 500);
  }
}
