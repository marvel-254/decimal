/**
 * Web-facing timetable enhancements service backed by the shared Neon Postgres module.
 *
 * Route handlers stay thin while web and mobile can share the same backend
 * logic in @decimal/backend/db/timetable-enhancements.ts.
 */
export {
  listSchemesOfWork,
  upsertSchemeOfWork,
  listLessonPlans,
  upsertLessonPlan,
  listTimetablePathwayAssignments,
  upsertTimetablePathwayAssignment,
  type SchemeOfWork,
  type LessonPlan,
  type TimetablePathwayAssignment,
  type PathwayCode,
} from "@decimal/backend/db/timetable-enhancements";
