import type { Metadata } from "next";
import { EditStudentClient } from "@/components/students/EditStudentClient";

export const metadata: Metadata = { title: "Edit learner" };

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditStudentPage({ params }: PageProps) {
  const { id } = await params;
  return <EditStudentClient studentId={id} />;
}
