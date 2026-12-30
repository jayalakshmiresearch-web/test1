import Link from "next/link";
import TicketList from "@/components/ticket-list";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Tickets</h1>
          <p className="mt-1 text-gray-600">
            Report and track problems for students and staff.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/settings"
            className="rounded-lg border border-blue-600 px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50"
          >
            AI Settings
          </Link>
          <Link
            href="/tickets/new"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            New Ticket
          </Link>
        </div>
      </div>

      <TicketList />
    </main>
  );
}
