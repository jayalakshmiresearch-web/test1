"use client";

import { useEffect, useState } from "react";
import StatusBadge from "@/components/status-badge";
import type { Ticket } from "@/lib/tickets";

export default function TicketView({ id }: { id: string }) {
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");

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

        const data = (await response.json()) as { ticket?: Ticket };

        if (!cancelled) {
          setTicket(data.ticket ?? null);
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

  if (loading) {
    return <p className="mt-8 text-gray-600">Loading ticket...</p>;
  }

  if (error) {
    return <p className="mt-8 text-red-600">{error}</p>;
  }

  if (notFound || !ticket) {
    return <p className="mt-8 text-gray-600">Ticket not found</p>;
  }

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
        <div className="px-4 py-3">
          <dt className="text-sm font-medium text-gray-600">Description</dt>
          <dd className="mt-2 text-gray-900">{ticket.description}</dd>
        </div>
      </dl>
    </>
  );
}
