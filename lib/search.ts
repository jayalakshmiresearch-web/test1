import type { Ticket, TicketStatus } from "./tickets";

export type StatusFilter = "All" | TicketStatus;

export function searchTickets(
  tickets: Ticket[],
  search: string,
  filter: StatusFilter = "All",
): Ticket[] {
  const query = search.trim().toLowerCase();

  return tickets.filter(
    (ticket) =>
      ticket.title.toLowerCase().includes(query) &&
      (filter === "All" || ticket.status === filter),
  );
}
