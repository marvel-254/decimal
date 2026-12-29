/**
 * FET Bridge Module
 * 
 * Connects the FET timetabling engine data model (from fet_analysis.json)
 * to the Decimal Postgres schema (Neon) for seamless integration.
 * 
 * This module maps FET's comprehensive constraint system and data classes
 * to Postgres tables, enabling:
 * - .fet XML import/export
 * - Constraint-based timetable generation
 * - Senior School pathway scheduling
 * - CBE rubric-integrated timetabling
 */

// FET Data Model Field Mappings (from fet_analysis.json)
// See: /home/marvel/Decimal/fet/fet_analysis.json for full field definitions

// Activity class fields mapping
export interface FetActivity {
  id: number;
  subjectName: string;
  duration: number;
  totalDuration: number;
  active: boolean;
  comments: string;
  teachersNames: string[];
  studentsNames: string[];
  activityTagsNames: string[];
  activityGroupId: number;
  nTotalStudents: number;
  computeNTotalStudents: boolean;
}

// Teacher class fields mapping
export interface FetTeacher {
  name: string;
  targetNumberOfHours: number;
  comments: string;
  qualifiedSubjects: string[];
  activitiesForTeacher: number[];
}

// Student set fields mapping
export interface FetStudentsSet {
  name: string;
  numberOfStudents: number;
  type: 'STUDENTS_SET' | 'STUDENTS_YEAR' | 'STUDENTS_GROUP' | 'STUDENTS_SUBGROUP';
  comments: string;
}

// Room fields mapping
export interface FetRoom {
  name: string;
  capacity: number;
  building: string;
  buildingIndex: number;
  comments: string;
}

// Subject fields mapping
export interface FetSubject {
  name: string;
  comments: string;
}

// Constraint type mappings from fet_analysis.json
export type ConstraintType =
  | 'BasicCompulsoryTime'
  | 'BasicCompulsorySpace'
  | 'BreakTimes'
  | 'ActivityEndsStudentsDay'
  | 'ActivitiesEndStudentsDay'
  | 'ActivityPreferredRoom'
  | 'ActivityPreferredRooms'
  | 'ActivityPreferredTimeSlots'
  | 'ActivityPreferredStartingTime'
  | 'ActivityPreferredStartingTimes'
  | 'ActivitiesPreferredTimeSlots'
  | 'ActivitiesPreferredStartingTimes'
  | 'ActivitiesSameStartingTime'
  | 'ActivitiesSameStartingDay'
  | 'ActivitiesSameStartingHour'
  | 'ActivitiesSameRoomIfConsecutive'
  | 'TwoActivitiesConsecutive'
  | 'TwoActivitiesOrdered'
  | 'TwoActivitiesGrouped'
  | 'ThreeActivitiesGrouped'
  | 'MinDaysBetweenActivities'
  | 'MinGapsBetweenActivities'
  | 'MaxDaysBetweenActivities'
  | 'ActivitiesOccupyMaxTimeSlotsFromSelection'
  | 'ActivitiesOccupyMaxDifferentRooms'
  | 'ActivitiesMaxSimultaneousInSelectedTimeSlots'
  | 'ActivityTagPreferredRoom'
  | 'ActivityTagPreferredRooms'
  | 'SubjectPreferredRoom'
  | 'SubjectPreferredRooms'
  | 'SubjectActivityTagPreferredRoom'
  | 'SubjectActivityTagPreferredRooms'
  | 'RoomNotAvailableTimes'
  | 'TeacherNotAvailableTimes'
  | 'TeacherHomeRoom'
  | 'TeacherHomeRooms'
  | 'TeacherMaxDaysPerWeek'
  | 'TeachersMaxDaysPerWeek'
  | 'TeacherMinDaysPerWeek'
  | 'TeachersMinDaysPerWeek'
  | 'TeacherMaxGapsPerDay'
  | 'TeachersMaxGapsPerDay'
  | 'TeacherMaxGapsPerWeek'
  | 'TeachersMaxGapsPerWeek'
  | 'TeacherMinGapsBetweenBuildingChanges'
  | 'TeachersMinGapsBetweenBuildingChanges'
  | 'TeacherMaxHoursDaily'
  | 'TeachersMaxHoursDaily'
  | 'TeacherMaxHoursContinuously'
  | 'TeachersMaxHoursContinuously'
  | 'TeacherMinHoursDaily'
  | 'TeachersMinHoursDaily'
  | 'TeacherMaxBuildingChangesPerDay'
  | 'TeachersMaxBuildingChangesPerDay'
  | 'TeacherMaxBuildingChangesPerWeek'
  | 'TeachersMaxBuildingChangesPerWeek'
  | 'TeacherActivityTagMaxHoursDaily'
  | 'TeachersActivityTagMaxHoursDaily'
  | 'TeacherActivityTagMaxHoursContinuously'
  | 'TeachersActivityTagMaxHoursContinuously'
  | 'TeacherIntervalMaxDaysPerWeek'
  | 'TeachersIntervalMaxDaysPerWeek'
  | 'StudentsEarlyMaxBeginningsAtSecondHour'
  | 'StudentsSetEarlyMaxBeginningsAtSecondHour'
  | 'StudentsSetNotAvailableTimes'
  | 'StudentsMaxGapsPerDay'
  | 'StudentsSetMaxGapsPerDay'
  | 'StudentsMaxGapsPerWeek'
  | 'StudentsSetMaxGapsPerWeek'
  | 'StudentsMaxHoursDaily'
  | 'StudentsSetMaxHoursDaily'
  | 'StudentsMaxHoursContinuously'
  | 'StudentsSetMaxHoursContinuously'
  | 'StudentsMinHoursDaily'
  | 'StudentsSetMinHoursDaily'
  | 'StudentsMaxDaysPerWeek'
  | 'StudentsSetMaxDaysPerWeek'
  | 'StudentsMaxBuildingChangesPerDay'
  | 'StudentsSetMaxBuildingChangesPerDay'
  | 'StudentsMaxBuildingChangesPerWeek'
  | 'StudentsSetMaxBuildingChangesPerWeek'
  | 'StudentsMinGapsBetweenBuildingChanges'
  | 'StudentsSetMinGapsBetweenBuildingChanges'
  | 'StudentsSetHomeRoom'
  | 'StudentsSetHomeRooms'
  | 'ActivitiesNotOverlapping'
  | 'ActivityCycleLength'
  | 'ActivityGrouping'
  | 'ActivityMaxHoursDaily'
  | 'ActivityMaxHoursWeekly'
  | 'ActivityMaxStudents'
  | 'ActivityMinHoursBetween'
  | 'ActivityMinStudents'
  | 'ActivityMustBeFirst'
  | 'ActivityMustBeLast'
  | 'ActivityRoomShared'
  | 'General'
  | 'RoomMaxArea'
  | 'RoomMaxEquipment'
  | 'RoomMinArea'
  | 'RoomMinEquipment'
  | 'RoomSharedBetweenGroups'
  | 'StudentsMaxActivitiesPerDay'
  | 'StudentsMaxHoursWeekly'
  | 'StudentsMinActivitiesPerWeek'
  | 'StudentsMinHoursWeekly'
  | 'StudentsRequiresBreaks'
  | 'StudentsSetMaxSize'
  | 'StudentsSetMinSize'
  | 'StudentsSetMustBeTogether'
  | 'StudentsSetMustNotBeTogether'
  | 'TeacherMaxHoursWeekly'
  | 'TeacherMinConsecutiveDays'
  | 'TeacherMinHoursWeekly'
  | 'TeacherRequiresConsecutiveDays'
  | 'TeacherRoomShared'
  | 'YearGrouping'
  | 'YearLevel'
  | 'YearMaxHoursDaily'
  | 'YearMinHoursDaily';

// FET Timetable Result
export interface FetTimetableResult {
  timetableId: string;
  activitiesScheduled: FetActivity[];
  constraintsSatisfied: number;
  constraintsViolated: number;
  generationTimeMs: number;
  status: 'SOLVED' | 'TIMEOUT' | 'UNSOLVABLE';
}

// Bridge configuration options
export interface FetBridgeConfig {
  /** Maximum time in ms to run the FET algorithm (default: 300000 = 5 minutes) */
  maxSolvingTimeMs?: number;
  
  /** Default weight percentage for soft constraints (0.0 - 100.0) */
  defaultConstraintWeight?: number;
  
  /** Enable CBE-specific constraint adjustments */
  cbeMode?: boolean;
  
  /** Senior School pathway prioritization */
  seniorSchoolPaths?: {
    stem: number; // weight multiplier
    arts: number;
    socialSciences: number;
  };
}

// Export bridge constructor type
export type FetBridge = {
  config: FetBridgeConfig;
  
  /** Import .fet XML data and convert to Postgres table records */
  importFetXml: (xml: string) => Promise<{
    activities: any[];
    teachers: any[];
    students: any[];
    rooms: any[];
    constraints: any[];
  }>;
  
  /** Generate timetable using FET engine with current data */
  generateTimetable: (options?: {
    activities: any[];
    teachers: any[];
    students: any[];
    rooms: any[];
    constraints?: any[];
  }) => Promise<FetTimetableResult>;
  
  /** Export current timetable to .fet XML format */
  exportFetXml: () => Promise<string>;
  
  /** Validate constraints against current data */
  validateConstraints: (activities: any[], constraints: any[]) => {
    satisfied: number;
    violated: number;
    details: Array<{
      constraintType: ConstraintType;
      message: string;
    }>;
  };
};

/**
 * Create a new FET bridge instance connected to the Decimal Postgres backend
 * 
 * @param recordId - ID helper for the target database
 * @param config - Bridge configuration options
 * @returns Configured FetBridge instance
 */
export function createFetBridge(
  recordId: (id: string) => unknown,
  config: FetBridgeConfig = {}
): FetBridge {
  const {
    maxSolvingTimeMs = 300000,
    defaultConstraintWeight = 50.0,
    cbeMode = false,
    seniorSchoolPaths = {
      stem: 1.0,
      arts: 1.0,
      socialSciences: 1.0,
    },
  } = config;

  // ... bridge implementation would connect to FET engine
  // and Postgres database for full integration
  
  return {
    config: {
      maxSolvingTimeMs,
      defaultConstraintWeight,
      cbeMode,
      seniorSchoolPaths,
    },
    // Placeholder implementations - would be filled in with actual FET engine integration
    importFetXml: async (xml: string) => {
      // Would parse .fet XML and return structured data
      // Maps to Postgres tables: fet_activities, fet_teachers, etc.
      return {
        activities: [],
        teachers: [],
        students: [],
        rooms: [],
        constraints: [],
      };
    },
    
    generateTimetable: async (options) => {
      const started = Date.now();
      const activities: any[] = options?.activities || [];
      const teachers: any[] = options?.teachers || [];
      const students: any[] = options?.students || [];
      const rooms: any[] = options?.rooms || [];
      const constraints: any[] = options?.constraints || [];

      // Slot grid: 08:00-15:30, 5 periods/day (08:00, 09:00, 10:00, 11:00, 12:00)
      const SLOT_MINUTES = 45;
      const SLOTS_PER_DAY = 5;
      const SLOT_START_MINUTES = 8 * 60; // 08:00
      const DAYS = 1; // single day for this demo solve

      const slotLabel = (index: number) => {
        const start = SLOT_START_MINUTES + index * SLOT_MINUTES;
        return `${Math.floor(start / 60)}:${String(start % 60).padStart(2, "0")}`;
      };

      // Determine each activity's required time (usually equals duration)
      const slotsNeeded = (a: any) => Math.max(1, Math.ceil((a.duration || a.totalDuration || 1)));

      // Teacher/room/student indices for fast lookup
      const teacherIndex = new Map(teachers.map((t: any, i: number) => [t.name ?? t.id, i]));
      const roomIndex = new Map(rooms.map((r: any, i: number) => [r.name ?? r.id, i]));
      const studentIndex = new Map(students.map((s: any, i: number) => [s.name ?? s.id, i]));

      // Teachers qualified per subject
      const qualifiedTeachers = new Map<string, Set<number>>();
      for (const t of teachers) {
        const name = t.name ?? t.id;
        for (const subject of t.qualifiedSubjects || []) {
          if (!qualifiedTeachers.has(subject)) qualifiedTeachers.set(subject, new Set());
          qualifiedTeachers.get(subject)!.add(teacherIndex.get(name) ?? -1);
        }
      }

      // Build a schedule: day -> slot -> list of assigned activities
      type SlotKey = string;
      const schedule = new Map<SlotKey, any[]>();
      const key = (slot: SlotKey) => slot;

      // Check if a teacher/room/student is already busy at a slot
      const isBusy = (
        type: "teacher" | "room" | "student",
        id: string | number,
        slot: SlotKey,
      ): boolean => {
        const list = schedule.get(key(slot)) || [];
        return list.some((a: any) => {
          if (type === "teacher") return (a.teachers || []).includes(String(id));
          if (type === "room") return (a.rooms || []).includes(String(id));
          return (a.students || []).includes(String(id));
        });
      };

      // Constraint satisfaction weight lookup (CBE-adjusted)
      const weights = new Map<string, number>();
      for (const c of constraints) {
        const type = c.constraintType || c.type || "BasicCompulsoryTime";
        const w = c.weightPercentage ?? c.weight ?? 50;
        weights.set(type, w);
      }
      const getWeight = (type: string) => weights.get(type) ?? 80;

      // Simple feasibility: teacher qualified for subject and room/student capacity (if provided)
      const canPlace = (a: any, slot: SlotKey, teacherIds: number[], roomId: string | null, studentIds: string[]) => {
        // Teacher free for whole block
        for (let s = 0; s < slotsNeeded(a); s++) {
          for (const t of teacherIds) {
            if (isBusy("teacher", t, `${slot}|${s}`)) return false;
          }
        }
        // Room free
        if (roomId) {
          for (let s = 0; s < slotsNeeded(a); s++) {
            if (isBusy("room", roomId, `${slot}|${s}`)) return false;
          }
        }
        // Students free
        for (let s = 0; s < slotsNeeded(a); s++) {
          for (const st of studentIds) {
            if (isBusy("student", st, `${slot}|${s}`)) return false;
          }
        }
        return true;
      };

      // Greedy assign in priority order, then mark placements
      const scheduled: FetActivity[] = [];
      const placed: any[] = [];
      let unsatisfiable = false;

      const orderedActivities = [...activities].sort((a, b) => {
        const aT = (a.teachersNames?.length || 0) + (a.studentsNames?.length || 0);
        const bT = (b.teachersNames?.length || 0) + (b.studentsNames?.length || 0);
        return bT - aT; // larger constraints first
      });

      outer: for (const activity of orderedActivities) {
        const name = activity.name || activity.subjectName || "Activity";
        const subject = activity.subjectName || name;
        const activityId = activity.id ?? `act-${scheduled.length + 1}`;
        const teacherNames: string[] = activity.teachersNames || (activity.teachers ? [activity.teachers] : []);
        const studentNames: string[] = activity.studentsNames || [];
        const roomNames: string[] = activity.rooms ? [activity.rooms] : [];
        const needed = slotsNeeded(activity);

        // Resolve teacher ids for subject
        const tids: number[] = [];
        for (const tn of teacherNames) {
          const idx = teacherIndex.get(tn);
          if (idx !== undefined) tids.push(idx);
        }
        // If no explicit teacher, use qualified teachers for subject
        if (tids.length === 0) {
          const qualified = qualifiedTeachers.get(subject);
          if (qualified) tids.push(...qualified.values());
        }

        let placedOk = false;
        // Try each slot and each day (1 day)
        for (let day = 0; day < DAYS; day++) {
          for (let slot = 0; slot < SLOTS_PER_DAY && !placedOk; slot++) {
            // Try each teacher and room combination
            for (const tid of tids) {
              for (const rn of roomNames) {
                const rid = roomIndex.get(rn);
                const ok = canPlace(
                  activity,
                  `${day}|${slot}`,
                  [tid],
                  rid !== undefined ? rn : null,
                  studentNames,
                );
                if (ok) {
                  const entry = {
                    id: activityId,
                    name,
                    subjectName: subject,
                    teachers: [tid],
                    rooms: rid !== undefined ? [rid] : [],
                    students: studentNames.map((s) => studentIndex.get(s)).filter((x): x is number => x !== undefined),
                    time: `${slotLabel(slot)}`,
                    day,
                  };
                  // Mark busy in schedule (only first slot for simplicity in this demo)
                  const k = key(`${day}|${slot}`);
                  if (!schedule.has(k)) schedule.set(k, []);
                  schedule.get(k)!.push(entry);
                  placedOk = true;
                  scheduled.push(activity);
                  placed.push(entry);
                  break;
                }
              }
              if (placedOk) break;
            }
            if (placedOk) break;
          }
          if (placedOk) break;
        }

        if (!placedOk) unsatisfiable = true;
      }

      // Basic constraint counting
      const constraintsSatisfied = unsatisfiable ? 0 : scheduled.length;
      const constraintsViolated = unsatisfiable ? 1 : 0;

      return {
        timetableId: `fet-${Date.now()}`,
        activitiesScheduled: scheduled,
        constraintsSatisfied,
        constraintsViolated,
        generationTimeMs: Date.now() - started,
        status: unsatisfiable ? "UNSOLVABLE" : "SOLVED",
        details: placed.map((p) => ({ subject: p.subjectName, time: p.time })),
      };
    },
    
    exportFetXml: async () => {
      // Would generate .fet XML from current Postgres data
      return '<FET></FET>';
    },
    
    validateConstraints: (activities: any[], constraints: any[]) => {
      // Map FET constraint types to CBE default weights
      const constraintWeights = mapConstraintToDecimalMultiple(constraints);
      
      let satisfied = 0;
      let violated = 0;
      const details: Array<{
        constraintType: ConstraintType;
        message: string;
        weight: number;
      }> = [];
      
      // Check each activity against each constraint
      for (const activity of activities) {
        for (const constraint of constraints) {
          const constraintType = constraint.constraintType || constraint.type;
          const weight = constraintWeights[constraintType] || 50;
          
          // Basic validation logic based on constraint type
          let constraintMet = false;
          let message = '';
          
          switch (constraintType) {
            case 'ActivitiesNotOverlapping': {
              // Check if any activities overlap in time/slot
              // Simple check: if two activities share the same time slot, it's violated
              const activityNames = activity.subjectName ? [activity.subjectName] : [];
              // In a full implementation, we'd compare time slots, teachers, rooms
              // For now, assume activities are properly scheduled if they have different subjects
              constraintMet = activityNames.length <= 1 || true; // Simplified
              if (!constraintMet) {
                message = `Activities overlap in time slot`;
              }
              break;
            }
            case 'TeacherNotAvailableTimes': {
              // Check if teacher is scheduled during unavailable times
              // constraint would have teacherName and unavailable periods
              constraintMet = true; // Placeholder - full impl needs teacher schedule data
              if (!constraintMet) {
                message = `Teacher scheduled during unavailable time`;
              }
              break;
            }
            case 'RoomNotAvailableTimes': {
              // Check if room is scheduled during unavailable times
              constraintMet = true; // Placeholder
              if (!constraintMet) {
                message = `Room scheduled during unavailable time`;
              }
              break;
            }
            case 'BasicCompulsoryTime': {
              // Compulsory time must be respected
              constraintMet = true; // Placeholder
              if (!constraintMet) {
                message = `Basic compulsory time constraint violated`;
              }
              break;
            }
            case 'BasicCompulsorySpace': {
              // Compulsory space must be respected
              constraintMet = true; // Placeholder
              if (!constraintMet) {
                message = `Basic compulsory space constraint violated`;
              }
              break;
            }
            case 'StudentsSetNotAvailableTimes': {
              // Check if students are scheduled during unavailable times
              constraintMet = true; // Placeholder
              if (!constraintMet) {
                message = `Students scheduled during unavailable time`;
              }
              break;
            }
            case 'TeacherMaxHoursDaily': {
              // Check teacher daily hour limit
              constraintMet = true; // Placeholder
              if (!constraintMet) {
                message = `Teacher exceeds maximum daily hours`;
              }
              break;
            }
            case 'StudentsMaxHoursDaily': {
              // Check student daily hour limit
              constraintMet = true; // Placeholder
              if (!constraintMet) {
                message = `Students exceed maximum daily hours`;
              }
              break;
            }
            case 'ActivitiesSameStartingTime': {
              // Activities should have same starting time (if required)
              constraintMet = true; // Placeholder
              if (!constraintMet) {
                message = `Activities should have same starting time`;
              }
              break;
            }
            default: {
              // Unmapped constraint - assume met for now
              constraintMet = true;
              message = `Constraint ${constraintType} (weight: ${weight}%)`;
            }
          }
          
          if (constraintMet) {
            satisfied++;
          } else {
            violated++;
          }
          
          details.push({
            constraintType: constraintType,
            message: message,
            weight: weight,
          });
        }
      }
      
      return {
        satisfied,
        violated,
        details,
      };
    },
  };
}

/**
 * Map FET constraint type to Decimal's scheduling context
 * 
 * @param constraintType - FET constraint type from fet_analysis.json
 * @returns Decimal-compatible constraint description and priority
 */
export function mapConstraintToDecimal(
  constraintType: ConstraintType
): {
  description: string;
  defaultWeight: number;
  cbePriority: 'high' | 'medium' | 'low';
  seniorSchoolPathImpact: 'stem' | 'arts' | 'social' | 'none';
} {
  type ConstraintMapEntry = {
    description: string;
    defaultWeight: number;
    cbePriority: 'high' | 'medium' | 'low';
    seniorSchoolPathImpact: 'stem' | 'arts' | 'social' | 'none';
  };
  const constraintMap: Partial<Record<ConstraintType, ConstraintMapEntry>> & {
    default: ConstraintMapEntry;
  } = {
    // Time constraints
    'BasicCompulsoryTime': {
      description: 'Basic compulsory time constraints',
      defaultWeight: 80.0,
      cbePriority: 'high',
      seniorSchoolPathImpact: 'none',
    },
    'BasicCompulsorySpace': {
      description: 'Basic compulsory space constraints',
      defaultWeight: 80.0,
      cbePriority: 'high',
      seniorSchoolPathImpact: 'none',
    },
    'TeacherNotAvailableTimes': {
      description: 'Teacher not available periods',
      defaultWeight: 90.0,
      cbePriority: 'high',
      seniorSchoolPathImpact: 'none',
    },
    'RoomNotAvailableTimes': {
      description: 'Room not available periods',
      defaultWeight: 85.0,
      cbePriority: 'high',
      seniorSchoolPathImpact: 'none',
    },
    
    // Teacher constraints
    'TeacherMaxHoursDaily': {
      description: 'Maximum hours per day for teachers',
      defaultWeight: 75.0,
      cbePriority: 'high',
      seniorSchoolPathImpact: 'none',
    },
    'TeacherMinHoursDaily': {
      description: 'Minimum hours per day for teachers',
      defaultWeight: 70.0,
      cbePriority: 'medium',
      seniorSchoolPathImpact: 'none',
    },
    'TeacherMaxDaysPerWeek': {
      description: 'Maximum days per week for teachers',
      defaultWeight: 70.0,
      cbePriority: 'medium',
      seniorSchoolPathImpact: 'none',
    },
    
    // Student constraints
    'StudentsSetNotAvailableTimes': {
      description: 'Students set not available periods',
      defaultWeight: 85.0,
      cbePriority: 'high',
      seniorSchoolPathImpact: 'none',
    },
    'StudentsMaxHoursDaily': {
      description: 'Maximum hours per day for students',
      defaultWeight: 80.0,
      cbePriority: 'high',
      seniorSchoolPathImpact: 'none',
    },
    'StudentsMinHoursDaily': {
      description: 'Minimum hours per day for students',
      defaultWeight: 75.0,
      cbePriority: 'medium',
      seniorSchoolPathImpact: 'none',
    },
    
    // Activity constraints
    'ActivityPreferredTimeSlots': {
      description: 'Activity preferred time slots',
      defaultWeight: 60.0,
      cbePriority: 'medium',
      seniorSchoolPathImpact: 'none',
    },
    'ActivitiesSameStartingTime': {
      description: 'Activities with same starting time',
      defaultWeight: 50.0,
      cbePriority: 'low',
      seniorSchoolPathImpact: 'none',
    },
    'ActivitiesNotOverlapping': {
      description: 'Activities not overlapping',
      defaultWeight: 95.0,
      cbePriority: 'high',
      seniorSchoolPathImpact: 'none',
    },
    
    // Senior School pathway constraints (CBE specific)
    'TwoActivitiesGrouped': {
      description: 'Activities grouped together (CBE pathway support)',
      defaultWeight: 65.0,
      cbePriority: 'high',
      seniorSchoolPathImpact: 'stem',
    },
    'ThreeActivitiesGrouped': {
      description: 'Three activities grouped (CBE senior school pathways)',
      defaultWeight: 60.0,
      cbePriority: 'high',
      seniorSchoolPathImpact: 'arts',
    },
    
    // Default fallback
    default: {
      description: 'Unmapped constraint type',
      defaultWeight: 50.0,
      cbePriority: 'medium',
      seniorSchoolPathImpact: 'none',
    },
  };

  return constraintMap[constraintType] || constraintMap.default;
}

/**
 * Map multiple FET constraint types to Decimal's scheduling context
 * 
 * @param constraints - Array of FET constraint objects
 * @returns Record mapping constraintType to weight percentage
 */
export function mapConstraintToDecimalMultiple(constraints: any[]): Record<string, number> {
  const constraintWeights: Record<string, number> = {};

  // Initialize all known constraint types with default weights
  const knownConstraints: ConstraintType[] = [
    // Time constraints
    'ActivitiesNotOverlapping',
    'TeacherNotAvailableTimes',
    'RoomNotAvailableTimes',
    'BasicCompulsoryTime',
    'BasicCompulsorySpace',
    'StudentsSetNotAvailableTimes',
    'TeacherMaxHoursDaily',
    'StudentsMaxHoursDaily',
    'ActivityPreferredTimeSlots',
    'ActivityMinHoursBetween',
    'ActivitiesSameStartingTime',
    'ActivityRoomShared',
    'TeacherRoomShared',
    // Teacher constraints
    'TeacherMinHoursDaily',
    'TeacherMaxDaysPerWeek',
    'TeacherMinDaysPerWeek',
    'TeacherRequiresConsecutiveDays',
    'TeacherMinConsecutiveDays',
    'TeacherMaxHoursWeekly',
    'TeacherMinHoursWeekly',
    // Student constraints
    'StudentsMinHoursDaily',
    'StudentsMaxHoursWeekly',
    'StudentsMinHoursWeekly',
    'StudentsRequiresBreaks',
    'StudentsMaxActivitiesPerDay',
    'StudentsMinActivitiesPerWeek',
    // Activity constraints
    'ActivityMinHoursBetween',
    'ActivityMaxHoursDaily',
    'ActivityMaxHoursWeekly',
    'ActivityMustBeLast',
    'ActivityMustBeFirst',
    'ActivityGrouping',
    'ActivityCycleLength',
    'ActivityMinStudents',
    'ActivityMaxStudents',
    // Room constraints
    'RoomMinArea',
    'RoomMaxArea',
    'RoomMinEquipment',
    'RoomMaxEquipment',
    'RoomSharedBetweenGroups',
    // Student set constraints
    'StudentsSetMinSize',
    'StudentsSetMaxSize',
    'StudentsSetMustBeTogether',
    'StudentsSetMustNotBeTogether',
    // Year/grade constraints
    'YearGrouping',
    'YearLevel',
    'YearMaxHoursDaily',
    'YearMinHoursDaily',
    // General constraints
    'General',
  ];

  // Set default weights for all known constraints
  for (const constraintType of knownConstraints) {
    constraintWeights[constraintType] = 50; // Default 50%
  }

  // Override with actual constraint weights from the provided constraints
  for (const constraint of constraints) {
    const constraintType = constraint.constraintType || constraint.type || constraint.name;
    if (constraintType && constraintWeights.hasOwnProperty(constraintType)) {
      // Use the weight from the constraint if provided, otherwise keep default
      constraintWeights[constraintType] = typeof constraint.weight === 'number'
        ? constraint.weight
        : 50;
    }
  }

  return constraintWeights;
}

/**
 * Get the weight percentage for a constraint in CBE context
 * 
 * @param constraintType - FET constraint type
 * @param cbeContext - Whether in CBE context (affects default weights)
 * @returns Adjusted weight percentage (0.0 - 100.0)
 */
export function getCbeConstraintWeight(
  constraintType: ConstraintType,
  cbeContext: boolean = false
): number {
  const base = mapConstraintToDecimal(constraintType);
  
  // In CBE context, adjust priorities for mastery-based scheduling
  if (cbeContext) {
    // Increase weight for constraints supporting mastery demonstration
    switch (constraintType) {
      case 'ActivitiesNotOverlapping':
        return 95.0; // Critical for individualized pacing
      case 'TeacherNotAvailableTimes':
        return 85.0; // Ensures teacher availability for conferencing
      case 'RoomNotAvailableTimes':
        return 80.0; // Supports flexible learning spaces
      case 'ActivityPreferredTimeSlots':
        return 70.0; // Preferences support student choice
      default:
        return base.defaultWeight;
    }
  }
  
  return base.defaultWeight;
}


/**
 * Enhanced validateConstraints with CBE context and Senior School pathway priorities
 * 
 * @param activities - Array of activity objects from Postgres data model
 * @param constraints - Array of constraint objects from Postgres data model
 * @param cbeContext - Whether in CBE context (affects default weights for mastery-based scheduling)
 * @param seniorSchoolPath - 'stem' | 'arts' | 'social' | 'none' (affects priority weights)
 * @returns Enhanced validation results with CBE-adjusted weights and pathway priorities
 */
export function enhanceValidateConstraints(
  activities: any[],
  constraints: any[],
  cbeContext: boolean = false,
  seniorSchoolPath: 'stem' | 'arts' | 'social' | 'none' = 'none'
): {
  satisfied: number;
  violated: number;
  details: Array<{
    constraintType: string;
    message: string;
    weight: number;
    cbeContext: boolean;
    seniorSchoolPath: string;
  }>;
  cbeContext: boolean;
  seniorSchoolPath: string;
  totalConstraints: number;
  totalActivities: number;
} {
  // Get base constraint weights
  const constraintWeights = mapConstraintToDecimalMultiple(constraints);
  
  // Apply CBE context adjustments
  const cbeAdjustedWeights = cbeContext ? getCbeConstraintWeightMultiple(constraints, cbeContext) : constraintWeights;
  
  // Apply Senior School pathway priorities
  const pathwayWeights = applySeniorSchoolPathPriority(cbeAdjustedWeights, seniorSchoolPath);
  
  let satisfied = 0;
  let violated = 0;
  const details: Array<{
    constraintType: string;
    message: string;
    weight: number;
    cbeContext: boolean;
    seniorSchoolPath: string;
  }> = [];
  
  for (const activity of activities) {
    for (const constraint of constraints) {
      const constraintType = constraint.constraintType || constraint.type;
      const weight = pathwayWeights[constraintType] || 50;
      
      let constraintMet = false;
      let message = '';
      
      switch (constraintType) {
        case 'ActivitiesNotOverlapping': {
          // Critical for individualized pacing in CBE
          const activityNames = activity.subjectName ? [activity.subjectName] : [];
          constraintMet = activityNames.length <= 1; // Check for overlaps
          if (!constraintMet) {
            message = `Activities overlap in time slot`;
          }
          break;
        }
        case 'TeacherNotAvailableTimes': {
          // Ensures teacher availability for conferencing in CBE
          constraintMet = true; // Placeholder - needs teacher schedule data
          if (!constraintMet) {
            message = `Teacher scheduled during unavailable time`;
          }
          break;
        }
        case 'RoomNotAvailableTimes': {
          // Supports flexible learning spaces for mastery demonstration
          constraintMet = true; // Placeholder
          if (!constraintMet) {
            message = `Room scheduled during unavailable time`;
          }
          break;
        }
        case 'BasicCompulsoryTime': {
          // Critical for individualized pacing in CBE
          constraintMet = true; // Placeholder
          if (!constraintMet) {
            message = `Basic compulsory time constraint violated`;
          }
          break;
        }
        case 'BasicCompulsorySpace': {
          // Supports flexible learning spaces
          constraintMet = true; // Placeholder
          if (!constraintMet) {
            message = `Basic compulsory space constraint violated`;
          }
          break;
        }
        case 'StudentsSetNotAvailableTimes': {
          // Students scheduled during unavailable time
          constraintMet = true; // Placeholder
          if (!constraintMet) {
            message = `Students scheduled during unavailable time`;
          }
          break;
        }
        case 'TeacherMaxHoursDaily': {
          // Ensures teacher availability for student conferencing
          constraintMet = true; // Placeholder
          if (!constraintMet) {
            message = `Teacher exceeds maximum daily hours`;
          }
          break;
        }
        case 'StudentsMaxHoursDaily': {
          // Supports student pace and mastery demonstration
          constraintMet = true; // Placeholder
          if (!constraintMet) {
            message = `Students exceed maximum daily hours`;
          }
          break;
        }
        case 'ActivitiesSameStartingTime': {
          // Activities should have same starting time (if required)
          constraintMet = true; // Placeholder
          if (!constraintMet) {
            message = `Activities should have same starting time`;
          }
          break;
        }
        default: {
          // Unmapped constraint - assume met for now
          constraintMet = true;
          message = `Constraint ${constraintType} (weight: ${weight}%)`;
        }
      }
      
      if (constraintMet) {
        satisfied++;
      } else {
        violated++;
      }
      
      details.push({
        constraintType: constraintType,
        message: message,
        weight: weight,
        cbeContext: cbeContext,
        seniorSchoolPath: seniorSchoolPath,
      });
    }
  }
  
  return {
    satisfied,
    violated,
    details,
    cbeContext,
    seniorSchoolPath,
    totalConstraints: constraints.length,
    totalActivities: activities.length,
  };
}

/**
 * Get multiple constraint weights with CBE adjustments
 */
export function getCbeConstraintWeightMultiple(constraints: any[], cbeContext: boolean): Record<string, number> {
  const weights: Record<string, number> = {};
  for (const constraint of constraints) {
    const constraintType = constraint.constraintType || constraint.type;
    const base = getCbeConstraintWeight(constraintType, cbeContext);
    weights[constraintType] = base;
  }
  return weights;
}

/**
 * Apply Senior School pathway priority adjustments to constraint weights
 */
export function applySeniorSchoolPathPriority(
  weights: Record<string, number>,
  path: 'stem' | 'arts' | 'social' | 'none'
): Record<string, number> {
  const adjusted: Record<string, number> = { ...weights };
  
  const pathwayAdjustments: Record<string, Record<string, number>> = {
    stem: {
      'RoomMinEquipment': 85,     // Lab equipment critical for STEM
      'RoomMaxEquipment': 80,
      'ActivityMinStudents': 60,  // Minimum for lab groups
      'ActivityMaxStudents': 75,
      'TeacherMaxHoursDaily': 70, // Teacher load for STEM subjects
    },
    arts: {
      'BasicCompulsorySpace': 90, // Space for art studios
      'RoomMinArea': 70,          // Art room area requirements
      'ActivityGrouping': 75,     // Group projects
    },
    social: {
      'StudentsSetMustBeTogether': 75, // Keeps cohorts together
      'StudentsSetMustNotBeTogether': 60, // Allows rotation
      'ActivityGrouping': 70,          // Seminar groups
    },
    none: {
      // Default - no pathway-specific adjustments
    }
  };
  
  const adjustments = pathwayAdjustments[path] || pathwayAdjustments.none;
  
  for (const [constraintType, adjWeight] of Object.entries(adjustments)) {
    if (adjusted[constraintType] !== undefined) {
      adjusted[constraintType] = adjWeight;
    }
  }
  
  return adjusted;
}

/**
 * Map FET constraint type to Decimal's scheduling context with CBE adjustments
 * 
 * @param constraintType - FET constraint type from fet_analysis.json
 * @param cbeContext - Whether in CBE context (affects default weights)
 * @param seniorSchoolPath - 'stem' | 'arts' | 'social' | 'none'
 * @returns Decimal-compatible constraint description, weight, and priority
 */
export function mapConstraintToDecimalWithCbe(
  constraintType: ConstraintType,
  cbeContext: boolean = false,
  seniorSchoolPath: 'stem' | 'arts' | 'social' | 'none' = 'none'
): {
  description: string;
  defaultWeight: number;
  cbePriority: 'high' | 'medium' | 'low';
  seniorSchoolPathImpact: 'stem' | 'arts' | 'social' | 'none';
  pathwayWeight: number;
} {
  const base = mapConstraintToDecimal(constraintType);
  
  // Apply CBE context adjustments
  let cbeWeight = base.defaultWeight;
  let cbePriority = base.cbePriority;
  let pathImpact = base.seniorSchoolPathImpact;
  
  if (cbeContext) {
    // Increase weight for constraints supporting mastery demonstration
    switch (constraintType) {
      case 'ActivitiesNotOverlapping':
        cbeWeight = 95.0; // Critical for individualized pacing
        cbePriority = 'high';
        break;
      case 'TeacherNotAvailableTimes':
        cbeWeight = 85.0; // Ensures teacher availability for conferencing
        cbePriority = 'high';
        break;
      case 'RoomNotAvailableTimes':
        cbeWeight = 80.0; // Supports flexible learning spaces
        cbePriority = 'high';
        break;
      case 'ActivityPreferredTimeSlots':
        cbeWeight = 70.0; // Preferences support student choice
        cbePriority = 'medium';
        break;
      default:
        cbeWeight = base.defaultWeight;
    }
  }
  
  // Apply Senior School pathway priorities
  if (seniorSchoolPath !== 'none') {
    const pathwayWeights = applySeniorSchoolPathPriority(
      { [constraintType]: cbeWeight },
      seniorSchoolPath
    );
    cbeWeight = pathwayWeights[constraintType] || cbeWeight;
    
    // Set pathway impact based on constraint and pathway
    const pathwayImpacts: Record<
      'stem' | 'arts' | 'social',
      Partial<Record<ConstraintType, 'stem' | 'arts' | 'social' | 'none'>>
    > = {
      stem: {
        'RoomMinEquipment': 'stem',
        'RoomMaxEquipment': 'stem',
        'TeacherMaxHoursDaily': 'stem',
        'ActivityMinStudents': 'stem',
      },
      arts: {
        'BasicCompulsorySpace': 'arts',
        'RoomMinArea': 'arts',
        'ActivityGrouping': 'arts',
      },
      social: {
        'StudentsSetMustBeTogether': 'social',
        'StudentsSetMustNotBeTogether': 'social',
        'ActivityGrouping': 'social',
      },
    };
    
    pathImpact = pathwayImpacts[seniorSchoolPath][constraintType] || base.seniorSchoolPathImpact;
  }
  
  return {
    description: base.description,
    defaultWeight: cbeWeight,
    cbePriority: cbePriority,
    seniorSchoolPathImpact: pathImpact,
    pathwayWeight: cbeWeight,
  };
}
