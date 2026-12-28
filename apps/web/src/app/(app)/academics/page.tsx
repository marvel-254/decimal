import type { Metadata } from "next";
import { AcademicsClient } from "@/components/academics/AcademicsClient";

export const metadata: Metadata = { title: "Academics" };

export default function AcademicsPage() {
  return <AcademicsClient />;
}
