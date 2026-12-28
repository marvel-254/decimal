import type { Metadata } from "next";
import { ParentClient } from "@/components/parent/ParentClient";

export const metadata: Metadata = { title: "Parent portal" };

export default function ParentPage() {
  return <ParentClient />;
}
