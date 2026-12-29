import type { Metadata } from "next";
import { NewStudentClient } from "@/components/students/NewStudentClient";

export const metadata: Metadata = { title: "Add learner" };

export default function NewStudentPage() {
  return <NewStudentClient />;
}
