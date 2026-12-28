import type { Metadata } from "next";
import { TeacherClient } from "@/components/teacher/TeacherClient";

export const metadata: Metadata = { title: "Teacher portal" };

export default function TeacherPage() {
  return <TeacherClient />;
}
