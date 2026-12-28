/**
 * Decimal web-facing FET bridge re-export.
 *
 * The single source of truth lives in backend/convex/lib/fet-bridge.ts.
 * This module re-exports types/functions for the Next.js web client so both
 * web and mobile apps consume the same bridge without duplication.
 */
export {
  createFetBridge,
  type FetBridge,
  type FetBridgeConfig,
  type FetActivity,
  type FetTeacher,
  type FetStudentsSet,
  type FetRoom,
  type FetSubject,
  type FetTimetableResult,
  type ConstraintType,
  mapConstraintToDecimal,
  mapConstraintToDecimalMultiple,
  getCbeConstraintWeight,
  enhanceValidateConstraints,
  getCbeConstraintWeightMultiple,
  applySeniorSchoolPathPriority,
  mapConstraintToDecimalWithCbe,
} from "../../../../backend/convex/lib/fet-bridge";
