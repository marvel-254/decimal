import type { Metadata } from "next";
import { SuperAdminClient } from "@/components/super-admin/SuperAdminClient";

export const metadata: Metadata = { title: "Super Admin" };

export default function SuperAdminPage() {
  return <SuperAdminClient />;
}
