import dns from "node:dns";
import nodemailer from "nodemailer";
import type { Ticket } from "@/lib/tickets";

type TicketEmail = Pick<Ticket, "id" | "title" | "description" | "priority">;

function redact(text: string, secret: string): string {
  return text.split(secret).join("[REDACTED]");
}

function shouldTryNextPort(error: unknown): boolean {
  if (typeof error !== "object" || error === null) {
    return false;
  }

  const details = error as { code?: unknown; message?: unknown };
  const code = typeof details.code === "string" ? details.code : "";
  const message =
    typeof details.message === "string" ? details.message : "";

  if (code === "EAUTH" || code === "EENVELOPE") {
    return false;
  }

  return (
    code === "ECONNECTION" ||
    code === "ETIMEDOUT" ||
    code === "ESOCKET" ||
    code === "EDNS" ||
    code === "ENETUNREACH" ||
    message.includes("ENETUNREACH") ||
    message.toLowerCase().includes("timeout")
  );
}

async function sendMail(subject: string, text: string): Promise<void> {
  const user = process.env.GMAIL_USER?.trim();
  const appPassword = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "");
  const notifyEmail = process.env.NOTIFY_EMAIL?.trim();

  if (!user || !appPassword || !notifyEmail) {
    throw new Error("Email settings are missing");
  }

  // Prefer IPv4 on serverless networks that may not route IPv6.
  dns.setDefaultResultOrder("ipv4first");

  const transports = [
    { host: "smtp.gmail.com", port: 465, secure: true },
    {
      host: "smtp.gmail.com",
      port: 587,
      secure: false,
      requireTLS: true,
    },
  ];

  let lastError: unknown = null;

  for (let index = 0; index < transports.length; index += 1) {
    const transporter = nodemailer.createTransport({
      ...transports[index],
      auth: {
        user,
        pass: appPassword,
      },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 12000,
    });

    try {
      await transporter.sendMail({
        from: user,
        to: notifyEmail,
        subject,
        text,
      });
      return;
    } catch (error) {
      lastError = error;
      if (
        index === transports.length - 1 ||
        !shouldTryNextPort(error)
      ) {
        break;
      }
    } finally {
      transporter.close();
    }
  }

  const raw =
    lastError instanceof Error ? lastError.message : "Unknown email error";
  const safe = redact(raw, appPassword);
  throw new Error(`Failed to send email: ${safe}`);
}

export async function sendTicketEmail(ticket: TicketEmail): Promise<void> {
  await sendMail(
    `Ticket ${ticket.id} raised`,
    [
      `Title: ${ticket.title}`,
      `Priority: ${ticket.priority}`,
      "",
      "Description:",
      ticket.description,
    ].join("\n"),
  );
}

export async function sendReplyEmail(
  ticket: TicketEmail,
  replyBody: string,
): Promise<void> {
  await sendMail(`Ticket ${ticket.id} answered`, replyBody);
}
