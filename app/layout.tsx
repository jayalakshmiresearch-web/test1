import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Support Desk",
  description: "Report and track problems for students and staff.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-gray-50 text-gray-900">
        <header className="bg-blue-600 text-white">
          <div className="mx-auto w-full max-w-4xl px-6 py-4">
            <Link href="/" className="text-xl font-semibold text-white">
              Support Desk
            </Link>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
