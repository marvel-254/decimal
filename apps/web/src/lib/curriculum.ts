/**
 * Web-facing curriculum service backed by the shared Neon Postgres module.
 *
 * Route handlers stay thin while web and mobile can share the same backend
 * logic in @decimal/backend/db/curriculum.ts.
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
  type CurriculumLevel,
  type LearningArea,
  type CurriculumPathway,
  type PathwayLearningArea,
  type StudentCurriculumTracking,
  type CurriculumMode,
  type PathwayCode,
} from "@decimal/backend/db/curriculum";
