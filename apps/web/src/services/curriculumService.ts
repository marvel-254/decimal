/**
 * Curriculum service for web route handlers.
 *
 * Delegates to the shared Neon Postgres module in
 * @decimal/backend/db/curriculum so web and mobile share business logic.
 */
export {
  listCurriculumLevels,
  upsertCurriculumLevel,
  deleteCurriculumLevel,
  listLearningAreas,
  upsertLearningArea,
  listCurriculumPathways,
  upsertCurriculumPathway,
  listPathwayLearningAreas,
  upsertPathwayLearningArea,
  getStudentCurriculumTracking,
  upsertStudentCurriculumTracking,
  listStudentCurriculumTracking,
  getSeniorSchoolPathwaysWithAreas,
} from "@/lib/curriculum";
