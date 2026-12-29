/**
 * Student service - API functions for student management
 */

export interface Student {
  id: string;
  admissionNumber: string;
  firstName: string;
  lastName: string;
  grade: string;
  stream: string;
  status: "active" | "inactive" | "alumni";
  gender: "F" | "M";
  guardian: string;
  guardianPhone: string;
  attendance: number;
  feeBalance: number;
  pathway?: "STEM" | "Arts & Sports" | "Social Sciences";
  upi: string;
  lan?: string;
  createdAt: string;
}

export interface StudentsResponse {
  students: Student[];
  total: number;
  page: number;
  totalCount: number;
}

export interface StudentFilters {
  search?: string;
  grade?: string;
  status?: string;
  pathway?: string;
  page?: number;
  limit?: number;
}

/** Input shape accepted by the student API POST/PATCH routes. */
export interface StudentInput {
  admissionNumber: string;
  firstName: string;
  lastName: string;
  grade: string;
  stream?: string | null;
  status?: "active" | "inactive" | "alumni";
  gender?: "F" | "M" | null;
  guardian?: string | null;
  guardianPhone?: string | null;
  feeBalance?: number;
  pathway?: "STEM" | "Arts & Sports" | "Social Sciences" | null;
  attendancePercent?: number;
  upi?: string | null;
  lan?: string | null;
}

const API_BASE = "/api";

/**
 * Get students with filters
 */
export async function getStudents(filters: StudentFilters = {}): Promise<StudentsResponse> {
  const params = new URLSearchParams();
  
  if (filters.search) params.append("search", filters.search);
  if (filters.grade) params.append("grade", filters.grade);
  if (filters.status) params.append("status", filters.status);
  if (filters.pathway) params.append("pathway", filters.pathway);
  if (filters.page) params.append("page", String(filters.page));
  if (filters.limit) params.append("limit", String(filters.limit));

  const response = await fetch(`${API_BASE}/students?${params.toString()}`);
  
  if (!response.ok) {
    throw new Error("Failed to fetch students");
  }

  return response.json();
}

/**
 * Get a single student by ID
 */
export async function getStudent(id: string): Promise<Student> {
  const response = await fetch(`${API_BASE}/students/${id}`);
  
  if (!response.ok) {
    throw new Error("Student not found");
  }

  return response.json();
}

/**
 * Create a new student
 */
export async function createStudent(data: StudentInput): Promise<Student> {
  const payload: Record<string, unknown> = { ...data };
  // API route expects guardianName; service type uses guardian.
  if (payload.guardian !== undefined) {
    payload.guardianName = payload.guardian;
    delete payload.guardian;
  }
  const response = await fetch(`${API_BASE}/students`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to create student");
  }

  return response.json();
}

/**
 * Update a student
 */
export async function updateStudent(id: string, data: Partial<StudentInput>): Promise<Student> {
  const payload: Record<string, unknown> = { ...data };
  // API route expects guardianName; service type uses guardian.
  if (payload.guardian !== undefined) {
    payload.guardianName = payload.guardian;
    delete payload.guardian;
  }
  const response = await fetch(`${API_BASE}/students/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to update student");
  }

  return response.json();
}

/**
 * Delete a student
 */
export async function deleteStudent(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/students/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error("Failed to delete student");
  }
}

/**
 * Get student statistics
 */
export async function getStudentStats(): Promise<{
  totalActive: number;
  totalInactive: number;
  totalAlumni: number;
  avgAttendance: number;
  outstandingFees: number;
}> {
  const response = await fetch(`${API_BASE}/students/stats`);
  
  if (!response.ok) {
    throw new Error("Failed to fetch student statistics");
  }

  return response.json();
}