import type { ReactNode } from "react";
import { LandingHeader } from "@/components/marketing/LandingHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export function MarketingShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-surface text-ink">
      <LandingHeader />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}
