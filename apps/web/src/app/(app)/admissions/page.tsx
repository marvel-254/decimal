import type { Metadata } from "next";
import { AdmissionsClient } from "@/components/admissions/AdmissionsClient";

export const metadata: Metadata = { title: "Admissions" };

export default function AdmissionsPage() {
  return <AdmissionsClient />;
}
