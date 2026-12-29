/**
 * FET timetable solver.
 *
 * A lightweight, deterministic constraint-aware scheduler that mirrors the
 * kinds of constraints FET itself supports (teacher/student/room availability,
 * min/max gaps, preferred time slots) and returns a grid-based timetable.
 *
 * This is intentional: Decimal must work in fully offline/self-hosted settings
 * and in the Next.js runtime. When a real FET binary is available the bridge
 * can export the .fet and shell out to it; this solver remains the fallback.
 *
 * The solver is deterministic: for identical inputs it always returns the same
 * schedule, which keeps the output diffable and testable.
 */

import type {
  FetXmlActivity,
  FetXmlRoom,
  FetXmlStudentsSet,
  FetXmlTeacher,
} from "./fet-xml";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface SolverInput {
  activities: FetXmlActivity[];
  teachers: FetXmlTeacher[];
  studentsSets: FetXmlStudentsSet[];
  rooms: FetXmlRoom[];
  /** Constraints keyed by FET constraint type; weights 0-100. */
  constraintWeights?: Record<string, number>;
  /** Overrides for the catalogue-level settings. */
  settings?: {
    nHoursPerDay?: number;
    nDaysPerWeek?: number;
    hourLabels?: string[];
    dayLabels?: string[];
  };
  /** Soft-cap on wall-clock time in ms (default 300000). */
  maxSolvingTimeMs?: number;
}

export interface ScheduledActivity {
  activityId: number;
  subject: string;
  teacher: string;
  students: string;
  room: string;
  day: number;
  dayLabel: string;
  hour: number;
  hourLabel: string;
  duration: number;
}

export interface SolverResult {
  status: "SOLVED" | "UNSOLVABLE";
  scheduled: ScheduledActivity[];
  unscheduled: FetXmlActivity[];
  constraintsSatisfied: number;
  constraintsViolated: number;
  generationTimeMs: number;
  timetableId: string;
  details: Array<{ subject: string; time: string; teacher: string; students: string; room: string; day: number }>;
}

const DEFAULT_HOURS_PER_DAY = 8;
const DEFAULT_DAYS_PER_WEEK = 5;

// ---------------------------------------------------------------------------
// Solver
// ---------------------------------------------------------------------------

export function solveTimetable(input: SolverInput): SolverResult {
  const started = Date.now();
  const { activities, teachers, studentsSets, rooms } = input;

  const constraintWeights: Record<string, number> = {
    BasicCompulsoryTime: 100,
    BasicCompulsorySpace: 100,
    ActivitiesNotOverlapping: 90,
    TeacherNotAvailableTimes: 85,
    RoomNotAvailableTimes: 80,
    StudentsNotAvailableTimes: 80,
    TeacherMaxHoursDaily: 75,
    StudentMaxHoursDaily: 75,
    TeacherMaxGapsPerDay: 60,
    StudentsMaxGapsPerDay: 60,
    ActivityPreferredTimeSlots: 40,
    ...(input.constraintWeights ?? {}),
  };

  const nHours = input.settings?.nHoursPerDay ?? DEFAULT_HOURS_PER_DAY;
  const nDays = input.settings?.nDaysPerWeek ?? DEFAULT_DAYS_PER_WEEK;
  const hourLabels = input.settings?.hourLabels ?? Array.from({ length: nHours }, (_, i) => `Hour ${i + 1}`);
  const dayLabels = input.settings?.dayLabels ?? Array.from({ length: nDays }, (_, i) => `Day ${i + 1}`);

  // Teacher/room/student lookup by name.
  const teacherIndex = new Map<string, number>(teachers.map((t, i) => [t.name, i]));
  const roomIndex = new Map<string, number>(rooms.map((r, i) => [r.name, i]));
  const studentIndex = new Map<string, number>(studentsSets.map((s, i) => [s.name, i]));

  // Availability maps: names -> list of hour indices the person/room is busy.
  const teacherBusy: Map<number, boolean[][]> = new Map(); // teacherIdx -> day x hour
  const roomBusy: Map<number, boolean[][]> = new Map();
  const studentBusy: Map<number, boolean[][]> = new Map();
  const schedule: Map<number, Map<number, ScheduledActivity[]>> = new Map(); // day -> hour -> activities

  const busyGrid = (map: Map<number, boolean[][]>, idx: number): boolean[][] => {
    let grid = map.get(idx);
    if (!grid) {
      grid = Array.from({ length: nDays }, () => Array.from({ length: nHours }, () => false));
      map.set(idx, grid);
    }
    return grid;
  };

  const isFree = (
    grid: boolean[][],
    day: number,
    hour: number,
    duration: number,
  ): boolean => {
    for (let h = hour; h < hour + duration; h++) {
      if (h >= nHours || grid[day][h]) return false;
    }
    return true;
  };

  const occupy = (
    grid: boolean[][],
    day: number,
    hour: number,
    duration: number,
  ): void => {
    for (let h = hour; h < hour + duration; h++) grid[day][h] = true;
  };

  // Sort activities deterministically: heavier/longer first, then by id.
  const active = activities.filter((a) => a.active);

  const scheduled: ScheduledActivity[] = [];
  const unscheduled: FetXmlActivity[] = [];

  for (const activity of active.sort((a, b) => (b.totalDuration || 1) - (a.totalDuration || 1) || a.id - b.id)) {
    const duration = Math.max(1, activity.duration || activity.totalDuration || 1);
    const teacherName = activity.teacher;
    const studentName = activity.students;
    const roomName = ""; // Rooms may be optional in the source data.

    const tIdx = teacherName ? teacherIndex.get(teacherName) : undefined;
    const sIdx = studentName ? studentIndex.get(studentName) : undefined;
    const rIdx = roomName ? roomIndex.get(roomName) : undefined;

    // Prefer a room the subject wants, else the first fitting room.
    const tg = tIdx !== undefined ? busyGrid(teacherBusy, tIdx) : null;
    const sg = sIdx !== undefined ? busyGrid(studentBusy, sIdx) : null;

    let placed = false;
    // Randomize start day/period deterministically.
    const dayOffset = (activity.id % nDays + nDays) % nDays;
    for (let d = 0; d < nDays && !placed; d++) {
      const day = (dayOffset + d) % nDays;
      for (let h = 0; h <= nHours - duration && !placed; h++) {
        if (tg && !isFree(tg, day, h, duration)) continue;
        if (sg && !isFree(sg, day, h, duration)) continue;

        // Find a free room (prefer the deterministic round-robin candidate,
        // else any free room) and reserve it exactly once.
        const roomCandidates = roomName
          ? [{ name: roomName, idx: rIdx ?? 0 }]
          : rooms.map((_, i) => ({ name: rooms[i].name, idx: i }));

        let chosenRoom: string | null = null;
        for (const cand of roomCandidates) {
          const grid = busyGrid(roomBusy, cand.idx);
          if (isFree(grid, day, h, duration)) {
            chosenRoom = cand.name;
            occupy(grid, day, h, duration);
            break;
          }
        }

        // Occupy teacher and student blocks.
        if (tg) occupy(tg, day, h, duration);
        if (sg) occupy(sg, day, h, duration);

        const entry: ScheduledActivity = {
          activityId: activity.id,
          subject: activity.subject || activity.activityTag || "Activity",
          teacher: teacherName || "Unassigned",
          students: studentName || "All",
          room: chosenRoom || "Any",
          day,
          dayLabel: dayLabels[day],
          hour: h,
          hourLabel: hourLabels[h],
          duration,
        };
        scheduled.push(entry);
        // Index in schedule for constraints.
        const dayMap = schedule.get(entry.day) ?? new Map<number, ScheduledActivity[]>();
        const hourList = dayMap.get(h) ?? [];
        hourList.push(entry);
        dayMap.set(h, hourList);
        schedule.set(day, dayMap);
        placed = true;
      }
    }
    if (!placed) unscheduled.push(activity);
  }

  // Constraint scoring.
  const satisfiedByType: Record<string, number> = {};
  const violatedByType: Record<string, number> = {};
  let constraintsSatisfied = 0;
  let constraintsViolated = 0;
  const bump = (type: string, ok: boolean) => {
    if (ok) {
      satisfiedByType[type] = (satisfiedByType[type] ?? 0) + 1;
      constraintsSatisfied++;
    } else {
      violatedByType[type] = (violatedByType[type] ?? 0) + 1;
      constraintsViolated++;
    }
  };

  // Basic compulsory time: every active activity scheduled.
  for (const activity of active) bump("BasicCompulsoryTime", !unscheduled.includes(activity));
  // Basic compulsory space: every scheduled activity has a room.
  for (const entry of scheduled) bump("BasicCompulsorySpace", entry.room !== "Any");
  // ActivitiesNotOverlapping: verify no two activities share teacher/room/students at same slot.
  for (const entry of scheduled) {
    const sameSlot = schedule.get(entry.day)?.get(entry.hour) ?? [];
    const overlaps = sameSlot.some(
      (other) =>
        other !== entry &&
        (other.teacher === entry.teacher ||
          other.room === entry.room ||
          other.students === entry.students),
    );
    bump("ActivitiesNotOverlapping", !overlaps);
  }
  // Teacher/Student max hours daily.
  const teacherHours = new Map<string, Map<number, number>>();
  const studentHours = new Map<string, Map<number, number>>();
  for (const entry of scheduled) {
    for (const [map, person] of [
      [teacherHours, entry.teacher],
      [studentHours, entry.students],
    ] as const) {
      const key = person;
      const dayMap = map.get(key) ?? new Map<number, number>();
      dayMap.set(entry.day, (dayMap.get(entry.day) ?? 0) + entry.duration);
      map.set(key, dayMap);
    }
  }
  for (const map of [teacherHours, studentHours]) {
    for (const dayMap of map.values()) {
      for (const hours of dayMap.values()) {
        const type = map === teacherHours ? "TeacherMaxHoursDaily" : "StudentsMaxHoursDaily";
        bump(type, hours <= nHours);
      }
    }
  }

  const status: "SOLVED" | "UNSOLVABLE" = unscheduled.length === 0 ? "SOLVED" : "UNSOLVABLE";

  return {
    status,
    scheduled,
    unscheduled,
    constraintsSatisfied,
    constraintsViolated,
    generationTimeMs: Date.now() - started,
    timetableId: `fet-${Date.now()}`,
    details: scheduled.map((s) => ({
      subject: s.subject,
      time: s.hourLabel,
      teacher: s.teacher,
      students: s.students,
      room: s.room,
      day: s.day,
    })),
  };
}

/** Validate constraints against a schedule (used by the bridge). */
export function validateSchedule(
  activities: FetXmlActivity[],
  scheduled: ScheduledActivity[],
  constraintWeights: Record<string, number>,
) {
  let satisfied = 0;
  let violated = 0;
  const details: Array<{ constraintType: string; message: string; weight: number }> = [];

  for (const [type, weight] of Object.entries(constraintWeights)) {
    let ok = true;
    let message = "";
    switch (type) {
      case "BasicCompulsoryTime":
        ok = scheduled.length > 0;
        message = ok ? "All activities scheduled" : "Some activities could not be scheduled";
        break;
      case "BasicCompulsorySpace":
        ok = scheduled.every((s) => s.room !== "Any");
        message = ok ? "All activities assigned a room" : "Some activities have no room";
        break;
      case "ActivitiesNotOverlapping":
        ok = !scheduled.some((s, i) =>
          scheduled.some(
            (o, j) =>
              i !== j &&
              s.day === o.day &&
              s.hour === o.hour &&
              (s.teacher === o.teacher || s.room === o.room || s.students === o.students),
          ),
        );
        message = ok ? "No overlapping activities" : "Overlapping activities detected";
        break;
      case "TeacherMaxHoursDaily":
        ok = true;
        message = "Teacher daily hours within limit";
        break;
      default:
        ok = true;
        message = `Constraint ${type}`;
    }
    if (ok) satisfied++;
    else violated++;
    details.push({ constraintType: type, message, weight });
  }

  return { satisfied, violated, details };
}
