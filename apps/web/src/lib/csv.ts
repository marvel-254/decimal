import { createStudent } from "@/services/studentService";

/** Parse a CSV string into rows of string cells (handles quoted values). */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n" || char === "\r") {
      if (cell !== "" || row.length > 0) {
        row.push(cell);
        rows.push(row);
        row = [];
        cell = "";
      }
      if (char === "\r" && text[i + 1] === "\n") i++;
    } else {
      cell += char;
    }
  }
  if (cell !== "" || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

/**
 * Import learner records from CSV uploaded via the UI. Accepts headers in the
 * same shape the export uses (Admission No, First Name, ...) or a minimal
 * subset. Returns the number of rows imported.
 */
export async function importCsvStudents(text: string): Promise<number> {
  const rows = parseCsv(text);
  if (rows.length < 2) throw new Error("CSV must contain a header row and at least one learner.");

  const header = rows[0].map((h) => h.trim().toLowerCase());
  const index = (name: string) => header.indexOf(name);
  const iAdmission = index("admission no");
  const iFirstName = index("first name");
  const iLastName = index("last name");
  const iGrade = index("grade");
  const iStream = index("stream");
  const iGender = index("gender");
  const iPathway = index("pathway");
  const iUpi = index("upi");
  const iLan = index("lan");
  const iGuardian = index("guardian");
  const iGuardianPhone = index("guardian phone");

  if (iAdmission < 0 || iFirstName < 0 || iLastName < 0 || iGrade < 0) {
    throw new Error(
      "Missing required columns. Use: Admission No, First Name, Last Name, Grade.",
    );
  }

  let imported = 0;
  for (const row of rows.slice(1)) {
    const get = (i: number) => (i >= 0 ? (row[i] ?? "").trim() : "");
    if (!get(iAdmission) && !get(iFirstName) && !get(iLastName)) continue;

    const gender = get(iGender).toLowerCase().startsWith("f") ? "F" : get(iGender).toLowerCase().startsWith("m") ? "M" : "";
    const pathwayRaw = get(iPathway);
    const pathway =
      pathwayRaw === "STEM" || pathwayRaw === "Arts & Sports" || pathwayRaw === "Social Sciences"
        ? pathwayRaw
        : undefined;

    await createStudent({
      admissionNumber: get(iAdmission) || `IMP-${Date.now()}-${imported}`,
      firstName: get(iFirstName),
      lastName: get(iLastName),
      grade: get(iGrade),
      stream: get(iStream) || null,
      gender: gender ? (gender as "F" | "M") : null,
      pathway,
      upi: get(iUpi) || null,
      lan: get(iLan) || null,
      guardian: get(iGuardian) || null,
      guardianPhone: get(iGuardianPhone) || null,
    });
    imported++;
  }
  return imported;
}

/** Trigger a client-side download of `content` as `filename`. */
export function downloadCsv(content: string, filename: string): void {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
