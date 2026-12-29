/**
 * Web-facing timetable service backed by the shared Neon Postgres module.
 *
 * Route handlers stay thin while web and mobile can share the same backend
 * logic in @decimal/backend/db/timetable.ts.
 */
export {
  generateTimetableForOrganization,
  listTimetablesForOrganization,
  getTimetableForOrganization,
  isValidOrganizationId,
  OrganizationNotFoundError,
  type GenerateTimetableInput,
  type TimetableRecord,
} from "@decimal/backend/db/timetable";
