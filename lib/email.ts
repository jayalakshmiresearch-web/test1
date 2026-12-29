import nodemailer from "nodemailer";
import type { Ticket } from "@/lib/tickets";

type TicketEmail = Pick<Ticket, "id" | "title" | "description" | "priority">;

function redact(text: string, secret: string): string {
  return text.split(secret).join("[REDACTED]");
}

export async function sendTicketEmail(ticket: TicketEmail): Promise<void> {
  const user = process.env.GMAIL_USER;
  const appPassword = process.env.GMAIL_APP_PASSWORD;
  const notifyEmail = process.env.NOTIFY_EMAIL;

  if (!user || !appPassword || !notifyEmail) {
    throw new Error("Email settings are missing");
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user,
      pass: appPassword,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });

  try {
    await transporter.sendMail({
      from: user,
      to: notifyEmail,
      subject: `Ticket ${ticket.id} raised`,
      text: [
        `Ticket ID: ${ticket.id}`,
        `Title: ${ticket.title}`,
        `Priority: ${ticket.priority}`,
        "",
        "Description:",
        ticket.description,
      ].join("\n"),
    });
  } catch (error) {
    const raw =
      error instanceof Error ? error.message : "Unknown email error";
    const safe = redact(raw, appPassword);
    throw new Error(`Failed to send email: ${safe}`);
  } finally {
    transporter.close();
  }
}
