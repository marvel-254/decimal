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
  themeColor: "#f7f6f3",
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
          href="https://fonts.googleapis.com/css2?family=Geist:wght@300..700&family=Geist+Mono:wght@400;500;600&family=Instrument+Serif:ital@0;1&family=Newsreader:opsz,wght@6..72,400;6..72,500;6..72,600;6..72,700&display=swap"
        />
      </head>
      <body className="min-h-screen bg-surface font-sans text-ink">
        <ScrollReveal />
        {children}
      </body>
    </html>
  );
}
