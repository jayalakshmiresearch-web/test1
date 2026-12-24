"use client";

import StatusBadge from "@/components/status-badge";
import { getTickets } from "@/lib/tickets";

export default function TicketView({ id }: { id: string }) {
  const ticket = getTickets().find((item) => String(item.id) === id);

  if (!ticket) {
    return <p className="mt-8 text-gray-600">Ticket not found</p>;
  }

  return (
    <>
      <h1 className="mt-6 text-3xl font-semibold text-blue-600">
        {ticket.title}
      </h1>

      <dl className="mt-8 rounded-lg border border-gray-200">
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
