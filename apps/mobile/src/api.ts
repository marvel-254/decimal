/**
 * Decimal mobile API client.
 *
 * Thin fetch wrapper over the Decimal backend REST API so the React Native
 * app can read/write school data (attendance, finance, communication,
 * operations, students) from the same shared backend services the web app uses.
 */
const BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://localhost:3000/api";

async function request(
  path: string,
  init: RequestInit = {},
): Promise<unknown> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
    ...init,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`API ${res.status} ${res.statusText}${text ? ": " + text : ""}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const decimalApi = {
  /* ---------- Students ---------- */
  listStudents: (orgId: string) =>
    request(`/students?organizationId=${encodeURIComponent(orgId)}`),

  /* ---------- Attendance ---------- */
  listAttendance: (orgId: string) =>
    request(`/attendance?organizationId=${encodeURIComponent(orgId)}`),
  markAttendance: (orgId: string, body: Record<string, unknown>) =>
    request(`/attendance`, {
      method: "POST",
      body: JSON.stringify({ organizationId: orgId, ...body }),
    }),

  /* ---------- Finance ---------- */
  listInvoices: (orgId: string) =>
    request(`/finance?organizationId=${encodeURIComponent(orgId)}`),
  stkPush: (orgId: string, body: Record<string, unknown>) =>
    request(`/finance/stkpush`, {
      method: "POST",
      body: JSON.stringify({ organizationId: orgId, ...body }),
    }),

  /* ---------- Communication ---------- */
  listAnnouncements: (orgId: string) =>
    request(`/communication?organizationId=${encodeURIComponent(orgId)}`),
  createAnnouncement: (orgId: string, body: Record<string, unknown>) =>
    request(`/communication`, {
      method: "POST",
      body: JSON.stringify({ organizationId: orgId, ...body }),
    }),

  /* ---------- Operations ---------- */
  listDormitories: (orgId: string) =>
    request(`/operations?resource=dormitories&organizationId=${encodeURIComponent(orgId)}`),
  listVehicles: (orgId: string) =>
    request(`/operations?resource=vehicles&organizationId=${encodeURIComponent(orgId)}`),
  listBooks: (orgId: string) =>
    request(`/operations?resource=books&organizationId=${encodeURIComponent(orgId)}`),
  listAssets: (orgId: string) =>
    request(`/operations?resource=assets&organizationId=${encodeURIComponent(orgId)}`),
  listMaintenance: (orgId: string) =>
    request(`/operations?resource=maintenance&organizationId=${encodeURIComponent(orgId)}`),
  getStats: (orgId: string) =>
    request(`/operations?resource=stats&organizationId=${encodeURIComponent(orgId)}`),
};
