import TicketList from "@/components/ticket-list";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-12">
      <h1 className="text-3xl font-semibold text-blue-600">Support Desk</h1>
      <p className="mt-2 text-gray-600">
        Report and track problems for students and staff.
      </p>

      <TicketList />
    </main>
  );
}
