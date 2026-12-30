/**
 * Web-facing CBE assessment service backed by the shared Neon Postgres module.
 *
 * Route handlers stay thin while web and mobile can share the same backend
 * logic in @decimal/backend/db/cbe-assessment.ts.
 */
export {
  listRubrics,
  getRubric,
  createRubric,
  updateRubric,
  deleteRubric,
  listCriteria,
  createCriterion,
  updateCriterion,
  deleteCriterion,
  listRubricScores,
  saveRubricScore,
  listStrandMastery,
  recomputeStrandMastery,
  listTermResults,
  computeTermResults,
  listPortfolioEntries,
  createPortfolioEntry,
  updatePortfolioEntry,
  deletePortfolioEntry,
  listReportCards,
  generateReportCard,
  publishReportCard,
  deleteReportCard,
  type CbeRubric,
  type CbeRubricCriterion,
  type CbeAssessmentRubricScore,
  type CbeStrandMastery,
  type CbeTermResult,
  type CbePortfolioEntry,
  type CbeReportCard,
  type CbeRubricLevel,
  levelLabel,
  levelToScore,
} from "@decimal/backend/db/cbe-assessment";
