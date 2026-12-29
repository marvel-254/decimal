/**
 * Teacher service - API functions for teacher/staff management
 */

export interface Teacher {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: "teacher" | "head_teacher" | "administration" | "principal";
  qualifiedSubjects: string[];
  status: "active" | "inactive";
  hireDate: string;
  salary?: number;
  gender: "F" | "M";
  idNumber?: string;
  nextOfKin?: string;
  nextOfKinPhone?: string;
  createdAt: string;
}

export interface TeachersResponse {
  teachers: Teacher[];
  total: number;
  page: number;
  totalCount: number;
}

export interface TeacherFilters {
  search?: string;
  role?: string;
  status?: string;
  subject?: string;
  page?: number;
  limit?: number;
}

const API_BASE = "/api";

/**
 * Get teachers with filters
 */
export async function getTeachers(filters: TeacherFilters = {}): Promise<TeachersResponse> {
  const params = new URLSearchParams();
  
  if (filters.search) params.append("search", filters.search);
  if (filters.role) params.append("role", filters.role);
  if (filters.status) params.append("status", filters.status);
  if (filters.subject) params.append("subject", filters.subject);
  if (filters.page) params.append("page", String(filters.page));
  if (filters.limit) params.append("limit", String(filters.limit));

  const response = await fetch(`${API_BASE}/staff?${params.toString()}`);
  
  if (!response.ok) {
    throw new Error("Failed to fetch teachers");
  }

  return response.json();
}

/**
 * Get a single teacher by ID
 */
export async function getTeacher(id: string): Promise<Teacher> {
  const response = await fetch(`${API_BASE}/staff/${id}`);
  
  if (!response.ok) {
    throw new Error("Teacher not found");
  }

  return response.json();
}

/**
 * Create a new teacher
 */
export async function createTeacher(data: Partial<Teacher>): Promise<Teacher> {
  const response = await fetch(`${API_BASE}/staff`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to create teacher");
  }

  return response.json();
}

/**
 * Update a teacher
 */
export async function updateTeacher(id: string, data: Partial<Teacher>): Promise<Teacher> {
  const response = await fetch(`${API_BASE}/staff/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to update teacher");
  }

  return response.json();
}

/**
 * Delete a teacher
 */
export async function deleteTeacher(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/staff/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error("Failed to delete teacher");
  }
}

/**
 * Get teacher statistics
 */
export async function getTeacherStats(): Promise<{
  totalActive: number;
  totalInactive: number;
  avgHoursPerWeek: number;
  subjectsCovered: string[];
}> {
  const response = await fetch(`${API_BASE}/staff/stats`);
  
  if (!response.ok) {
    throw new Error("Failed to fetch teacher statistics");
  }

  return response.json();
}