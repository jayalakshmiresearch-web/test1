"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { TicketPriority } from "@/lib/tickets";

export default function NewTicketPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TicketPriority>("Medium");
  const [error, setError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      setError("Please enter a title");
      return;
    }

    setError("");
    setSubmitError("");
    setSaving(true);

    try {
      const response = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: trimmedTitle,
          description: description.trim(),
          priority,
        }),
      });

      if (!response.ok) {
        let message = "Could not create ticket";

        try {
          const data = (await response.json()) as { error?: string };
          if (typeof data.error === "string") {
            message = data.error;
          }
        } catch {
          // Keep the default message.
        }

        if (message === "Please enter a title") {
          setError(message);
        } else {
          setSubmitError(message);
        }
        return;
      }

      router.push("/");
    } catch {
      setSubmitError("Could not create ticket");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-10">
      <Link href="/" className="text-sm font-medium text-blue-600 hover:underline">
        Back to list
      </Link>

      <h1 className="mt-6 text-3xl font-semibold text-gray-900">New Ticket</h1>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-8 max-w-xl space-y-5 rounded-lg border border-gray-200 bg-white p-6"
      >
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-600">
            Title
          </label>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <input
              id="title"
              type="text"
              value={title}
              maxLength={200}
              onChange={(event) => {
                setTitle(event.target.value);
                if (error) setError("");
              }}
              className="w-full max-w-sm rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
            />
            {error && <span className="text-sm text-red-600">{error}</span>}
          </div>
        </div>

        <div>
          <label
            htmlFor="description"
            className="block text-sm font-medium text-gray-600"
          >
            Description
          </label>
          <textarea
            id="description"
            value={description}
            maxLength={5000}
            onChange={(event) => setDescription(event.target.value)}
            rows={4}
            className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="priority"
            className="block text-sm font-medium text-gray-600"
          >
            Priority
          </label>
          <select
            id="priority"
            value={priority}
            onChange={(event) => setPriority(event.target.value as TicketPriority)}
            className="mt-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>

        {submitError && <p className="text-sm text-red-600">{submitError}</p>}

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {saving ? "Saving..." : "Submit"}
        </button>
      </form>
    </main>
  );
}
