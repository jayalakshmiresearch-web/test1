import { Suspense } from "react";
import Link from "next/link";
import TicketView from "@/components/ticket-view";

async function TicketDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <TicketView id={id} />;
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
