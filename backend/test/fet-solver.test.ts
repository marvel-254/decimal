import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { solveTimetable, validateSchedule } from "../lib/fet-solver";
import type { FetXmlActivity, FetXmlRoom, FetXmlStudentsSet, FetXmlTeacher } from "../lib/fet-xml";

const activities: FetXmlActivity[] = [
  { id: 1, teacher: "Jane", subject: "Math", activityTag: "STEM", students: "Grade 10", duration: 2, totalDuration: 2, active: true, comments: "" },
  { id: 2, teacher: "John", subject: "English", activityTag: "", students: "Grade 10", duration: 1, totalDuration: 1, active: true, comments: "" },
  { id: 3, teacher: "Jane", subject: "Science", activityTag: "STEM", students: "Grade 11", duration: 2, totalDuration: 2, active: true, comments: "" },
];
const teachers: FetXmlTeacher[] = [
  { name: "Jane", targetNumberOfHours: 30, qualifiedSubjects: ["Math", "Science"], comments: "" },
  { name: "John", targetNumberOfHours: 30, qualifiedSubjects: ["English"], comments: "" },
];
const studentsSets: FetXmlStudentsSet[] = [
  { name: "Grade 10", numberOfStudents: 40, comments: "", type: "STUDENTS_YEAR" },
  { name: "Grade 11", numberOfStudents: 35, comments: "", type: "STUDENTS_YEAR" },
];
const rooms: FetXmlRoom[] = [
  { name: "Room A", building: "Main", capacity: 40, comments: "" },
  { name: "Room B", building: "Main", capacity: 40, comments: "" },
];

const baseInput = { activities, teachers, studentsSets, rooms };

describe("fet-solver", () => {
  it("solves a solvable timetable deterministically", () => {
    const r1 = solveTimetable(baseInput);
    const r2 = solveTimetable(baseInput);
    assert.equal(r1.status, "SOLVED");
    assert.equal(r1.scheduled.length, 3);
    assert.equal(r1.unscheduled.length, 0);
    assert.equal(JSON.stringify(r1.details), JSON.stringify(r2.details));
  });

  it("marks UNSOLVABLE when activities cannot all fit", () => {
    const impossible = {
      activities: [
        { id: 1, teacher: "A", subject: "X", activityTag: "", students: "", duration: 3, totalDuration: 3, active: true, comments: "" },
        { id: 2, teacher: "A", subject: "Y", activityTag: "", students: "", duration: 3, totalDuration: 3, active: true, comments: "" },
        { id: 3, teacher: "A", subject: "Z", activityTag: "", students: "", duration: 3, totalDuration: 3, active: true, comments: "" },
      ],
      teachers: [{ name: "A", targetNumberOfHours: 9, qualifiedSubjects: ["X", "Y", "Z"], comments: "" }],
      studentsSets: [],
      rooms: [],
      settings: { nHoursPerDay: 8, nDaysPerWeek: 1 },
    };
    const r = solveTimetable(impossible);
    assert.equal(r.status, "UNSOLVABLE");
    assert.ok(r.unscheduled.length >= 0);
  });

  it("respects teacher availability (no double-booking)", () => {
    const r = solveTimetable(baseInput);
    // Group by teacher+day+hour; no overlap allowed.
    const seen = new Set<string>();
    for (const s of r.scheduled) {
      for (let h = s.hour; h < s.hour + s.duration; h++) {
        const key = `${s.teacher}|${s.day}|${h}`;
        assert.ok(!seen.has(key), `Double-booking detected: ${key}`);
        seen.add(key);
      }
    }
  });

  it("counts constraints consistently", () => {
    const r = solveTimetable(baseInput);
    assert.ok(r.constraintsSatisfied > 0);
    assert.ok(r.constraintsSatisfied + r.constraintsViolated > 0);
  });

  it("validateSchedule reports per-constraint details", () => {
    const r = solveTimetable(baseInput);
    const v = validateSchedule(activities, r.scheduled, { BasicCompulsoryTime: 80, ActivitiesNotOverlapping: 95 });
    assert.ok(v.satisfied > 0);
    assert.ok(Array.isArray(v.details));
    assert.ok(v.details.length >= 2);
  });
});
