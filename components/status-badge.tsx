import type { TicketStatus } from "@/lib/tickets";

const styles: Record<TicketStatus, string> = {
  Open: "bg-red-100 text-red-700",
  "In progress": "bg-orange-100 text-orange-700",
  Closed: "bg-green-100 text-green-700",
};

export default function StatusBadge({ status }: { status: TicketStatus }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-sm font-medium ${styles[status]}`}
    >
      {status}
    </span>
  );
}
