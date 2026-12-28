/**
 * Web-facing timetable service backed by the shared Neon Postgres module.
 *
 * Route handlers stay thin while web and mobile can share the same backend
 * logic in backend/db/timetable.ts.
 */
export {
  generateTimetableForOrganization,
  listTimetablesForOrganization,
  isValidOrganizationId,
  OrganizationNotFoundError,
  type GenerateTimetableInput,
  type TimetableRecord,
} from "../../../../backend/db/timetable";
