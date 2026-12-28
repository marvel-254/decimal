import type { Metadata } from "next";
import { FinanceClient } from "@/components/finance/FinanceClient";

export const metadata: Metadata = { title: "Fees & Finance" };

export default function FinancePage() {
  return <FinanceClient />;
}
