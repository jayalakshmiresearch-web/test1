"use client";

import { useState } from "react";
import Link from "next/link";
import StatusBadge from "@/components/status-badge";
import { getTickets, type TicketStatus } from "@/lib/tickets";

type Filter = "All" | TicketStatus;

const filters: Filter[] = ["All", "Open", "In progress", "Closed"];

export default function TicketList() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("All");

  const query = search.trim().toLowerCase();
  const visible = getTickets().filter(
    (ticket) =>
      ticket.title.toLowerCase().includes(query) &&
      (filter === "All" || ticket.status === filter),
  );

  return (
    <>
      <div className="mt-8 flex flex-wrap gap-4">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by title"
          aria-label="Search tickets by title"
          className="w-full max-w-sm rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
        />
        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value as Filter)}
          aria-label="Filter by status"
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
        >
          {filters.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-6 overflow-hidden rounded-lg border border-gray-200">
        {visible.length === 0 ? (
          <p className="px-4 py-8 text-center text-gray-600">
            No tickets match your search
          </p>
        ) : (
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-sm font-medium text-gray-600">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Priority</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {visible.map((ticket) => (
                <tr key={ticket.id}>
                  <td className="px-4 py-3 text-gray-600">{ticket.id}</td>
                  <td className="px-4 py-3 font-medium">
                    <Link
                      href={`/tickets/${ticket.id}`}
                      className="text-blue-600 hover:underline"
                    >
                      {ticket.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={ticket.status} />
                  </td>
                  <td className="px-4 py-3 text-gray-600">{ticket.priority}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
