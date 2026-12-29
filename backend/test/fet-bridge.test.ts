import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createFetBridge } from "../lib/fet-bridge";

const identity = (id: string) => id;

describe("fet-bridge", () => {
  it("imports FET XML into bridge shapes", async () => {
    const bridge = createFetBridge(identity, { cbeMode: true });
    const xml = `<?xml version="1.0"?><fet>
      <Institution_Name value="Test" />
      <Days_List><Day number="1" value="Mon" /></Days_List>
      <Hours_List><Hour number="1" value="08:00" /></Hours_List>
      <Teachers_List><Teacher name="Jane">
        <Target_Number_of_Hours>24</Target_Number_of_Hours>
        <Qualified_Subjects><Qualified_Subject name="Math" /></Qualified_Subjects>
        <Comments></Comments>
      </Teacher></Teachers_List>
      <Activities_List>
        <Activity id="1">
          <Teacher name="Jane" />
          <Subject name="Math" />
          <Students name="Grade 10" />
          <Duration>2</Duration>
          <Total_Duration>2</Total_Duration>
          <Active>true</Active>
          <Comments>x</Comments>
        </Activity>
      </Activities_List>
      <Time_Constraints_List>
        <Constraint_BasicCompulsoryTime weight_percentage="80" active="true"><Comments></Comments></Constraint_BasicCompulsoryTime>
      </Time_Constraints_List>
    </fet>`;
    const imported = await bridge.importFetXml(xml);
    assert.equal(imported.activities.length, 1);
    assert.equal(imported.activities[0].subjectName, "Math");
    assert.equal(imported.teachers[0].qualifiedSubjects[0], "Math");
    assert.equal(imported.constraints[0].constraintType, "BasicCompulsoryTime");
  });

  it("generates a timetable via the solver backend", async () => {
    const bridge = createFetBridge(identity, { cbeMode: true });
    const result = await bridge.generateTimetable({
      activities: [
        { id: 1, subjectName: "Math", duration: 1, totalDuration: 1, active: true, comments: "", teachersNames: ["Jane"], studentsNames: ["Grade 10"], activityTagsNames: [] },
      ],
      teachers: [{ name: "Jane", targetNumberOfHours: 24, qualifiedSubjects: ["Math"], comments: "", activitiesForTeacher: [] }],
      students: [{ name: "Grade 10", numberOfStudents: 40, type: "STUDENTS_YEAR" as const, comments: "" }],
      rooms: [],
      constraints: [{ constraintType: "BasicCompulsoryTime", weightPercentage: 80, active: true, comments: "" }],
    });
    assert.equal(result.status, "SOLVED");
    assert.equal(result.activitiesScheduled.length, 1);
    assert.ok(Array.isArray(result.details));
  });

  it("exports minimal Fet XML", async () => {
    const bridge = createFetBridge(identity);
    const xml = await bridge.exportFetXml();
    assert.ok(xml.includes("<fet>"));
    assert.ok(xml.includes("</fet>"));
  });
});
