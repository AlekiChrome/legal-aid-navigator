import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MessageSimulator } from "@/components/MessageSimulator";

export const metadata: Metadata = { title: "Message simulator (local only)", robots: { index: false } };

/** A local-only texting screen for trying the SMS and WhatsApp messenger. */
export default function MessagesPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <MessageSimulator aiOn={Boolean(process.env.ANTHROPIC_API_KEY)} />;
}
