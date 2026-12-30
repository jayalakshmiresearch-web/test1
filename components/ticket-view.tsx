"use client";

import { useEffect, useState } from "react";
import StatusBadge from "@/components/status-badge";
import type { Ticket, TicketPriority, TicketStatus } from "@/lib/tickets";

type UserOption = {
  id: number;
  name: string;
};

type Reply = {
  id: number;
  ticket_id: number;
  body: string;
  created_at: string;
};

const STATUSES: TicketStatus[] = ["Open", "In progress", "Closed"];
const PRIORITIES: TicketPriority[] = ["Low", "Medium", "High"];

export default function TicketView({ id }: { id: string }) {
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [users, setUsers] = useState<UserOption[]>([]);
  const [replies, setReplies] = useState<Reply[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");

  const [status, setStatus] = useState<TicketStatus>("Open");
  const [priority, setPriority] = useState<TicketPriority>("Medium");
  const [assignedTo, setAssignedTo] = useState("");
  const [saving, setSaving] = useState(false);
  const [updateMessage, setUpdateMessage] = useState("");
  const [updateError, setUpdateError] = useState("");

  const [replyBody, setReplyBody] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [replyMessage, setReplyMessage] = useState("");
  const [replyError, setReplyError] = useState("");

  const [suggesting, setSuggesting] = useState(false);
  const [suggestion, setSuggestion] = useState<TicketPriority | null>(null);
  const [suggestError, setSuggestError] = useState("");
  const [usingSuggestion, setUsingSuggestion] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadTicket() {
      setLoading(true);
      setError("");
      setNotFound(false);

      try {
        const response = await fetch(`/api/tickets/${encodeURIComponent(id)}`, {
          cache: "no-store",
        });

        if (response.status === 404) {
          if (!cancelled) {
            setTicket(null);
            setNotFound(true);
          }
          return;
        }

        if (!response.ok) {
          throw new Error("Failed to load ticket");
        }

        const data = (await response.json()) as {
          ticket?: Ticket;
          users?: UserOption[];
          replies?: Reply[];
        };

        if (!cancelled && data.ticket) {
          setTicket(data.ticket);
          setUsers(Array.isArray(data.users) ? data.users : []);
          setReplies(Array.isArray(data.replies) ? data.replies : []);
          setStatus(data.ticket.status);
          setPriority(data.ticket.priority);
          setAssignedTo(
            data.ticket.assigned_to === null
              ? ""
              : String(data.ticket.assigned_to),
          );
        }
      } catch {
        if (!cancelled) {
          setError("Could not load ticket");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadTicket();

    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setUpdateError("");
    setUpdateMessage("");

    try {
      const response = await fetch(`/api/tickets/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          priority,
          assigned_to: assignedTo === "" ? null : Number(assignedTo),
        }),
      });

      const data = (await response.json()) as {
        ticket?: Ticket;
        error?: string;
      };

      if (!response.ok || !data.ticket) {
        setUpdateError(data.error || "Could not update ticket");
        return;
      }

      setTicket(data.ticket);
      setStatus(data.ticket.status);
      setPriority(data.ticket.priority);
      setAssignedTo(
        data.ticket.assigned_to === null
          ? ""
          : String(data.ticket.assigned_to),
      );
      setUpdateMessage("Ticket updated");
    } catch {
      setUpdateError("Could not update ticket");
    } finally {
      setSaving(false);
    }
  }

  async function handleReply(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!replyBody.trim()) {
      setReplyError("Please enter a reply");
      return;
    }

    setSendingReply(true);
    setReplyError("");
    setReplyMessage("");

    try {
      const response = await fetch(
        `/api/tickets/${encodeURIComponent(id)}/replies`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ body: replyBody }),
        },
      );

      const data = (await response.json()) as {
        reply?: Reply;
        emailSent?: boolean;
        message?: string;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        setReplyError(data.error || "Could not save reply");
        return;
      }

      setReplies((current) => [...current, data.reply as Reply]);
      setReplyBody("");
      setReplyMessage(
        data.emailSent === false
          ? data.message || "Reply saved, but the email could not be sent."
          : "Reply sent",
      );
    } catch {
      setReplyError("Could not save reply");
    } finally {
      setSendingReply(false);
    }
  }

  async function handleUseSuggestion() {
    if (!suggestion) {
      return;
    }

    setUsingSuggestion(true);
    setSuggestError("");

    try {
      const response = await fetch(`/api/tickets/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priority: suggestion }),
      });

      const data = (await response.json()) as {
        ticket?: Ticket;
        error?: string;
      };

      if (!response.ok || !data.ticket) {
        setSuggestError(data.error || "Could not update priority");
        return;
      }

      setTicket(data.ticket);
      setPriority(data.ticket.priority);
      setSuggestion(null);
      setUpdateMessage(`Priority updated to ${data.ticket.priority}`);
    } catch {
      setSuggestError("Could not update priority");
    } finally {
      setUsingSuggestion(false);
    }
  }

  async function handleSuggest() {
    setSuggesting(true);
    setSuggestError("");
    setSuggestion(null);

    try {
      const response = await fetch(
        `/api/tickets/${encodeURIComponent(id)}/suggest`,
        { method: "POST" },
      );

      const data = (await response.json()) as {
        priority?: TicketPriority;
        error?: string;
      };

      if (!response.ok || !data.priority) {
        setSuggestError(data.error || "Could not get a suggestion");
        return;
      }

      setSuggestion(data.priority);
    } catch {
      setSuggestError("Could not get a suggestion");
    } finally {
      setSuggesting(false);
    }
  }

  if (loading) {
    return <p className="mt-8 text-gray-600">Loading ticket...</p>;
  }

  if (error) {
    return <p className="mt-8 text-red-600">{error}</p>;
  }

  if (notFound || !ticket) {
    return <p className="mt-8 text-gray-600">Ticket not found</p>;
  }

  const assignedName =
    ticket.assigned_to === null
      ? "Nobody"
      : users.find((user) => String(user.id) === String(ticket.assigned_to))
          ?.name ?? "Nobody";

  return (
    <>
      <h1 className="mt-6 text-3xl font-semibold text-gray-900">
        {ticket.title}
      </h1>

      <dl className="mt-8 rounded-lg border border-gray-200 bg-white">
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
          <dt className="text-sm font-medium text-gray-600">Status</dt>
          <dd>
            <StatusBadge status={ticket.status} />
          </dd>
        </div>
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
          <dt className="text-sm font-medium text-gray-600">Priority</dt>
          <dd className="text-gray-900">{ticket.priority}</dd>
        </div>
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
          <dt className="text-sm font-medium text-gray-600">Assigned to</dt>
          <dd className="text-gray-900">{assignedName}</dd>
        </div>
        <div className="px-4 py-3">
          <dt className="text-sm font-medium text-gray-600">Description</dt>
          <dd className="mt-2 text-gray-900">{ticket.description}</dd>
        </div>
      </dl>

      <section className="mt-6 rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900">Update ticket</h2>

        <form onSubmit={handleSave} className="mt-4 flex flex-wrap items-end gap-4">
          <div>
            <label htmlFor="ticket-status" className="block text-sm font-medium text-gray-600">
              Status
            </label>
            <select
              id="ticket-status"
              value={status}
              onChange={(event) => setStatus(event.target.value as TicketStatus)}
              className="mt-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
            >
              {STATUSES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="ticket-priority" className="block text-sm font-medium text-gray-600">
              Priority
            </label>
            <select
              id="ticket-priority"
              value={priority}
              onChange={(event) => setPriority(event.target.value as TicketPriority)}
              className="mt-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
            >
              {PRIORITIES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="ticket-assigned" className="block text-sm font-medium text-gray-600">
              Assigned to
            </label>
            <select
              id="ticket-assigned"
              value={assignedTo}
              onChange={(event) => setAssignedTo(event.target.value)}
              className="mt-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
            >
              <option value="">Nobody</option>
              {users.map((user) => (
                <option key={user.id} value={String(user.id)}>
                  {user.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
        </form>

        {updateError && <p className="mt-3 text-sm text-red-600">{updateError}</p>}
        {updateMessage && <p className="mt-3 text-sm text-green-700">{updateMessage}</p>}

        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-gray-200 pt-4">
          <button
            type="button"
            onClick={handleSuggest}
            disabled={suggesting}
            className="rounded-lg border border-blue-600 px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 disabled:opacity-60"
          >
            {suggesting ? "Suggesting..." : "Suggest"}
          </button>

          {suggestion && (
            <>
              <span className="text-sm text-gray-700">
                Suggested priority: <strong>{suggestion}</strong>
              </span>
              <button
                type="button"
                onClick={handleUseSuggestion}
                disabled={usingSuggestion}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
              >
                Use
              </button>
            </>
          )}
        </div>

        {suggestError && <p className="mt-3 text-sm text-red-600">{suggestError}</p>}
      </section>

      <section className="mt-6 rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900">Replies</h2>

        <form onSubmit={handleReply} className="mt-4">
          <label htmlFor="ticket-reply" className="block text-sm font-medium text-gray-600">
            Add a reply
          </label>
          <textarea
            id="ticket-reply"
            value={replyBody}
            onChange={(event) => {
              setReplyBody(event.target.value);
              if (replyError) setReplyError("");
            }}
            rows={3}
            className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
          />
          {replyError && <p className="mt-2 text-sm text-red-600">{replyError}</p>}
          {replyMessage && <p className="mt-2 text-sm text-green-700">{replyMessage}</p>}
          <button
            type="submit"
            disabled={sendingReply}
            className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {sendingReply ? "Sending..." : "Send"}
          </button>
        </form>

        <div className="mt-6">
          {replies.length === 0 ? (
            <p className="text-gray-600">No replies yet</p>
          ) : (
            <ul className="space-y-3">
              {replies.map((reply) => (
                <li
                  key={reply.id}
                  className="rounded-lg border border-gray-200 p-3"
                >
                  <p className="whitespace-pre-wrap text-gray-900">{reply.body}</p>
                  <p className="mt-1 text-xs text-gray-500">
                    {new Date(reply.created_at).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
