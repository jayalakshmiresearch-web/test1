import type { TicketStatus } from "@/lib/tickets";

const styles: Record<TicketStatus, string> = {
  Open: "bg-blue-600 text-white",
  "In progress": "bg-blue-50 text-blue-700",
  Closed: "bg-gray-100 text-gray-600",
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
