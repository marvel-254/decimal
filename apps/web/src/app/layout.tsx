import type { Metadata, Viewport } from "next";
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
  themeColor: "#0f172a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-KE">
      <body className="min-h-screen bg-surface font-sans text-ink">{children}</body>
    </html>
  );
}
