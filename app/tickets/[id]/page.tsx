import { Suspense } from "react";
import Link from "next/link";
import StatusBadge from "@/components/status-badge";
import { tickets } from "@/lib/tickets";

async function TicketDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const ticket = tickets.find((item) => String(item.id) === id);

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

export default function TicketPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-12">
      <Link href="/" className="text-sm font-medium text-blue-600 hover:underline">
        Back to list
      </Link>

      <Suspense>
        <TicketDetails params={params} />
      </Suspense>
    </main>
  );
}
