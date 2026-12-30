import type { Metadata, Viewport } from "next";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Decimal — Run your school with clarity",
    template: "%s · Decimal",
  },
  description:
    "Decimal is a Kenyan CBE school management platform for administration, academics, attendance, finance, admissions, communication and constraint-based timetabling.",
  keywords: [
    "school management system Kenya",
    "CBE",
    "CBC",
    "timetable",
    "NEMIS",
    "M-Pesa",
    "Decimal",
  ],
};

export const viewport: Viewport = {
  themeColor: "#F4F1FA",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-KE">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Nunito:wght@700;800;900&display=swap"
        />
      </head>
      <body className="min-h-screen bg-surface font-sans text-ink">
        <div className="clay-bg-blobs pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
          <div className="clay-blob -left-[10%] -top-[12%] h-[58vh] w-[58vh] animate-clay-float bg-[#8B5CF6]/20" />
          <div className="clay-blob -right-[12%] top-[8%] h-[52vh] w-[52vh] animate-clay-float-delayed bg-[#EC4899]/[0.16]" />
          <div className="clay-blob -bottom-[18%] left-[18%] h-[56vh] w-[56vh] animate-clay-float-slow bg-[#0EA5E9]/[0.16]" />
          <div className="clay-blob right-[8%] bottom-[4%] h-[40vh] w-[40vh] animate-clay-float animation-delay-2000 bg-[#10B981]/[0.12]" />
        </div>
        <ScrollReveal />
        {children}
      </body>
    </html>
  );
}
