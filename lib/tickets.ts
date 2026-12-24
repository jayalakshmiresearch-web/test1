export type TicketStatus = "Open" | "In progress" | "Closed";

export type TicketPriority = "Low" | "Medium" | "High";

export type Ticket = {
  id: number;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
};

export const tickets: Ticket[] = [
  {
    id: 101,
    title: "WiFi not working in Library",
    description:
      "Students on the second floor of the library cannot connect to the campus WiFi.",
    status: "Open",
    priority: "High",
  },
  {
    id: 102,
    title: "Computer Lab printer jammed",
    description:
      "The printer in Computer Lab 2 is jammed and will not print any documents.",
    status: "In progress",
    priority: "Medium",
  },
  {
    id: 103,
    title: "Projector flickering",
    description:
      "The projector in Room 204 flickers and the image cuts out during lectures.",
    status: "Open",
    priority: "Medium",
  },
  {
    id: 104,
    title: "Lab booking page slow",
    description:
      "The online Lab booking page takes over a minute to load in the evenings.",
    status: "In progress",
    priority: "Low",
  },
  {
    id: 105,
    title: "Student portal login issue",
    description:
      "Some students are unable to log in to the student portal after resetting their password.",
    status: "Closed",
    priority: "High",
  },
];

export function getTickets(): Ticket[] {
  return tickets;
}

export function addTicket(input: {
  title: string;
  description: string;
  priority: TicketPriority;
}): Ticket {
  const nextId =
    tickets.reduce((max, ticket) => Math.max(max, ticket.id), 100) + 1;
  const ticket: Ticket = {
    id: nextId,
    title: input.title,
    description: input.description,
    status: "Open",
    priority: input.priority,
  };
  tickets.push(ticket);
  return ticket;
}
