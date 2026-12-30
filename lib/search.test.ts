import { test } from "node:test";
import assert from "node:assert/strict";
import { searchTickets } from "./search.ts";
import type { Ticket } from "./tickets.ts";

const tickets: Ticket[] = [
  {
    id: 101,
    title: "WiFi not working in Library",
    description: "Students cannot connect to the campus WiFi.",
    status: "Open",
    priority: "High",
    assigned_to: null,
    created_at: "2026-01-01T00:00:00Z",
  },
  {
    id: 102,
    title: "Projector broken in Lab 3",
    description: "The projector does not turn on.",
    status: "In progress",
    priority: "High",
    assigned_to: null,
    created_at: "2026-01-01T00:00:00Z",
  },
  {
    id: 103,
    title: "Printer out of paper in main hall",
    description: "The shared printer shows a paper jam message.",
    status: "Open",
    priority: "Medium",
    assigned_to: null,
    created_at: "2026-01-01T00:00:00Z",
  },
];

test('searching "lab" finds only the ticket with "Lab" in its title', () => {
  const results = searchTickets(tickets, "lab");

  assert.deepEqual(
    results.map((ticket) => ticket.id),
    [102],
  );
});
