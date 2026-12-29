import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { parseFetXml, serializeToFetXml, type FetXmlDocument } from "../lib/fet-xml";

const sample: FetXmlDocument = {
  institutionName: "Test School",
  comments: "demo",
  nHoursPerDay: 6,
  nDaysPerWeek: 2,
  daysOfTheWeek: ["Mon", "Tue"],
  hoursOfTheDay: ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00"],
  teachers: [
    { name: "Jane", targetNumberOfHours: 24, qualifiedSubjects: ["Math"], comments: "" },
  ],
  subjects: [{ name: "Math", comments: "" }],
  studentsSets: [
    { name: "Grade 10", numberOfStudents: 40, comments: "", type: "STUDENTS_YEAR" },
  ],
  rooms: [{ name: "Lab A", building: "Main", capacity: 40, comments: "" }],
  activities: [
    { id: 1, teacher: "Jane", subject: "Math", activityTag: "STEM", students: "Grade 10", duration: 2, totalDuration: 2, active: true, comments: "First" },
  ],
  constraints: [
    { constraintType: "BasicCompulsoryTime", weightPercentage: 80, active: true, comments: "core" },
  ],
};

describe("fet-xml serialize/parse", () => {
  it("round-trips a document", () => {
    const xml = serializeToFetXml(sample);
    const parsed = parseFetXml(xml);
    assert.deepEqual(parsed, sample);
  });

  it("produces a well-formed root", () => {
    const xml = serializeToFetXml(sample);
    assert.ok(xml.startsWith("<?xml version=\"1.0\""));
    assert.ok(xml.includes("<fet>"));
    assert.ok(xml.includes("</fet>"));
    assert.ok(xml.includes("<Activity id=\"1\">"));
    assert.ok(xml.includes("Constraint_BasicCompulsoryTime"));
  });

  it("escapes XML special characters", () => {
    const doc: FetXmlDocument = {
      ...sample,
      institutionName: "St. Mary's & Friends <Demo>",
      comments: "",
      teachers: [{ name: "Jane & Co", targetNumberOfHours: 1, qualifiedSubjects: [], comments: "" }],
      activities: [],
      constraints: [],
    };
    const xml = serializeToFetXml(doc);
    assert.ok(!xml.includes("& "));
    assert.ok(xml.includes("&amp;"));
    assert.ok(xml.includes("&lt;Demo&gt;"));
    const parsed = parseFetXml(xml);
    assert.equal(parsed.institutionName, "St. Mary's & Friends <Demo>");
    assert.equal(parsed.teachers[0].name, "Jane & Co");
  });

  it("handles empty document", () => {
    const empty: FetXmlDocument = {
      institutionName: "",
      comments: "",
      nHoursPerDay: 5,
      nDaysPerWeek: 5,
      daysOfTheWeek: ["Mon", "Tue", "Wed", "Thu", "Fri"],
      hoursOfTheDay: ["1", "2", "3", "4", "5"],
      teachers: [],
      subjects: [],
      studentsSets: [],
      rooms: [],
      activities: [],
      constraints: [],
    };
    const xml = serializeToFetXml(empty);
    const parsed = parseFetXml(xml);
    assert.deepEqual(parsed, empty);
  });
});
