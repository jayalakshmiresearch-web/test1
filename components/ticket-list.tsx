"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import StatusBadge from "@/components/status-badge";
import type { Ticket, TicketStatus } from "@/lib/tickets";

type Filter = "All" | TicketStatus;

const filters: Filter[] = ["All", "Open", "In progress", "Closed"];

export default function TicketList() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("All");

  useEffect(() => {
    let cancelled = false;

    async function loadTickets() {
      try {
        const response = await fetch("/api/tickets", { cache: "no-store" });

        if (!response.ok) {
          throw new Error("Failed to load tickets");
        }

        const data = (await response.json()) as { tickets?: Ticket[] };

        if (!cancelled) {
          setTickets(Array.isArray(data.tickets) ? data.tickets : []);
        }
      } catch {
        if (!cancelled) {
          setError("Could not load tickets");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadTickets();

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return <p className="mt-8 text-gray-600">Loading tickets...</p>;
  }

  if (error) {
    return <p className="mt-8 text-red-600">{error}</p>;
  }

  const query = search.trim().toLowerCase();
  const visible = tickets.filter(
    (ticket) =>
      ticket.title.toLowerCase().includes(query) &&
      (filter === "All" || ticket.status === filter),
  );

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center gap-4">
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
        <span className="text-sm text-gray-600">
          {visible.length} {visible.length === 1 ? "ticket" : "tickets"}
        </span>
      </div>

      <div className="mt-4 overflow-hidden rounded-lg border border-gray-200 bg-white">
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
                <tr key={ticket.id} className="hover:bg-gray-50">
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
                  <td
                    className={`px-4 py-3 ${
                      ticket.priority === "High"
                        ? "font-bold text-gray-900"
                        : "text-gray-600"
                    }`}
                  >
                    {ticket.priority}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
