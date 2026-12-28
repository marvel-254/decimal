import type { Metadata } from "next";
import { CommunicationClient } from "@/components/communication/CommunicationClient";

export const metadata: Metadata = { title: "Communication" };

export default function CommunicationPage() {
  return <CommunicationClient />;
}
