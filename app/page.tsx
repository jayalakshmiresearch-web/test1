import Link from "next/link";
import TicketList from "@/components/ticket-list";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-blue-600">Support Desk</h1>
          <p className="mt-2 text-gray-600">
            Report and track problems for students and staff.
          </p>
        </div>
        <Link
          href="/tickets/new"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          New Ticket
        </Link>
      </div>

      <TicketList />
    </main>
  );
}
