/**
 * Timetable enhancements service for web route handlers.
 *
 * Delegates to the shared Neon Postgres module in
 * @decimal/backend/db/timetable-enhancements so web and mobile share business logic.
 */
export {
  listSchemesOfWork,
  upsertSchemeOfWork,
  listLessonPlans,
  upsertLessonPlan,
  listTimetablePathwayAssignments,
  upsertTimetablePathwayAssignment,
} from "@/lib/timetable-enhancements";
