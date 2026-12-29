/**
 * FET XML module.
 *
 * Serializes and parses the FET (Free Timetabling Software) .fet XML data
 * model so Decimal can exchange timetables with the FET engine without
 * depending on a compiled FET binary.
 *
 * The model mirrors `fet_analysis.json` and FET's documented classes:
 *   - Activities (Teacher/Subject/Activity_Tag/Students/Duration/Total_Duration/Active/Id)
 *   - Teachers (Name, Target_Number_of_Hours, Qualified_Subjects, Comments)
 *   - Student sets (Years / Groups / Subgroups with Number_of_Students)
 *   - Rooms (Name, Building, Capacity, Comments)
 *   - Subjects (Name, Comments)
 *   - Constraints (constraint type with Weight_Percentage / Active / Comments)
 *
 * Parsing uses a tiny hand-written recursive-descent parser over a streaming
 * tokenizer (no DOM/XML dependency) so this works in the Next.js runtime and
 * in plain Node CLI scripts alike.
 */

import { readFileSync } from "node:fs";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type StudentsSetType =
  | "STUDENTS_SET"
  | "STUDENTS_YEAR"
  | "STUDENTS_GROUP"
  | "STUDENTS_SUBGROUP";

export interface FetXmlActivity {
  id: number;
  teacher: string;
  subject: string;
  activityTag: string;
  students: string;
  duration: number;
  totalDuration: number;
  active: boolean;
  comments: string;
}

export interface FetXmlTeacher {
  name: string;
  targetNumberOfHours: number;
  qualifiedSubjects: string[];
  comments: string;
}

export interface FetXmlStudentsSet {
  name: string;
  numberOfStudents: number;
  comments: string;
  type: StudentsSetType;
}

export interface FetXmlRoom {
  name: string;
  building: string;
  capacity: number;
  comments: string;
}

export interface FetXmlSubject {
  name: string;
  comments: string;
}

export interface FetXmlConstraint {
  constraintType: string;
  weightPercentage: number;
  active: boolean;
  comments: string;
}

export interface FetXmlDocument {
  institutionName: string;
  comments: string;
  nHoursPerDay: number;
  nDaysPerWeek: number;
  daysOfTheWeek: string[];
  hoursOfTheDay: string[];
  teachers: FetXmlTeacher[];
  subjects: FetXmlSubject[];
  studentsSets: FetXmlStudentsSet[];
  rooms: FetXmlRoom[];
  activities: FetXmlActivity[];
  constraints: FetXmlConstraint[];
}

// ---------------------------------------------------------------------------
// Escaping
// ---------------------------------------------------------------------------

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function unescapeXml(value: string): string {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function numAttr(attrs: Record<string, string>, key: string, fallback = 0): number {
  const n = Number(attrs[key]);
  return Number.isFinite(n) ? n : fallback;
}

function boolAttr(attrs: Record<string, string>, key: string, fallback = true): boolean {
  const v = attrs[key];
  if (v === undefined) return fallback;
  return v === "true" || v === "1";
}

function strAttr(attrs: Record<string, string>, key: string): string {
  return attrs[key] ?? "";
}

// ---------------------------------------------------------------------------
// Tokenizer
// ---------------------------------------------------------------------------

interface Token {
  type: "open" | "close" | "text" | "self";
  name: string;
  attrs: Record<string, string>;
  text: string;
}

const TAG_RE = /<(\/?)([A-Za-z_][\w:.-]*)((?:"[^"]*"|'[^']*'|[^>"'])*?)(\/?)>/g;

function tokenize(xml: string): Token[] {
  const tokens: Token[] = [];
  const tagRe = new RegExp(TAG_RE.source, "g");
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tagRe.exec(xml)) !== null) {
    const between = xml.slice(lastIndex, match.index);
    if (between.trim() !== "") tokens.push({ type: "text", name: "", attrs: {}, text: between });
    lastIndex = match.index + match[0].length;

    const isClose = match[1] === "/";
    const name = match[2];
    const body = match[3] ?? "";
    const selfClosing = match[4] === "/";

    const attrs: Record<string, string> = {};
    const attrRe = /([\w:.-]+)\s*=\s*"([^"]*)"/g;
    let am: RegExpExecArray | null;
    while ((am = attrRe.exec(body)) !== null) {
      attrs[am[1]] = unescapeXml(am[2]);
    }

    tokens.push({
      type: isClose ? "close" : selfClosing ? "self" : "open",
      name,
      attrs,
      text: "",
    });
  }

  if (xml.slice(lastIndex).trim() !== "") {
    tokens.push({ type: "text", name: "", attrs: {}, text: xml.slice(lastIndex) });
  }
  return tokens;
}

// ---------------------------------------------------------------------------
// DOM builder (a tiny tree)
// ---------------------------------------------------------------------------

interface Node {
  name: string;
  attrs: Record<string, string>;
  text: string;
  children: Node[];
}

function buildTree(xml: string): Node {
  const root: Node = { name: "root", attrs: {}, text: "", children: [] };
  const stack: Node[] = [root];
  for (const token of tokenize(xml)) {
    if (token.type === "text") {
      stack[stack.length - 1].text += token.text;
    } else if (token.type === "open") {
      const node: Node = { name: token.name, attrs: token.attrs, text: "", children: [] };
      stack[stack.length - 1].children.push(node);
      stack.push(node);
    } else if (token.type === "close") {
      // Pop until we reach the matching open tag (be tolerant of stray closes).
      let closed = stack.pop();
      while (closed && closed.name !== token.name) {
        closed = stack.pop();
      }
    } else {
      // self-closing
      stack[stack.length - 1].children.push({
        name: token.name,
        attrs: token.attrs,
        text: "",
        children: [],
      });
    }
  }
  return root;
}

function child(node: Node, name: string): Node | undefined {
  return node.children.find((c) => c.name === name);
}

function children(node: Node, name: string): Node[] {
  return node.children.filter((c) => c.name === name);
}

// ---------------------------------------------------------------------------
// Parse
// ---------------------------------------------------------------------------

function parseStudentsSet(node: Node): FetXmlStudentsSet | null {
  const n = node.name;
  if (n === "Year") {
    return {
      name: strAttr(node.attrs, "name"),
      numberOfStudents: Number(textContent(node, "Number_of_Students")),
      comments: textContent(node, "Comments"),
      type: "STUDENTS_YEAR",
    };
  }
  if (n === "Group") {
    return {
      name: strAttr(node.attrs, "name"),
      numberOfStudents: Number(textContent(node, "Number_of_Students")),
      comments: textContent(node, "Comments"),
      type: "STUDENTS_GROUP",
    };
  }
  if (n === "Subgroup") {
    return {
      name: strAttr(node.attrs, "name"),
      numberOfStudents: Number(textContent(node, "Number_of_Students")),
      comments: textContent(node, "Comments"),
      type: "STUDENTS_SUBGROUP",
    };
  }
  if (n === "Students_Set") {
    return {
      name: strAttr(node.attrs, "name"),
      numberOfStudents: Number(textContent(node, "Number_of_Students")),
      comments: textContent(node, "Comments"),
      type: "STUDENTS_SET",
    };
  }
  return null;
}

function textContent(node: Node, name: string): string {
  const c = child(node, name);
  return c ? (c.text.trim() || strAttr(c.attrs, "value")) : "";
}

/** Attribute `value` or text child content for a named element under `node`. */
function valueContent(node: Node, name: string, fallback = ""): string {
  const c = child(node, name);
  if (!c) return fallback;
  const t = c.text.trim();
  if (t) return t;
  const v = strAttr(c.attrs, "value");
  if (v) return v;
  return fallback;
}

/** Collect `Qualified_Subject` element names under a teacher's `Qualified_Subjects` wrapper. */
function qualifiedSubjects(node: Node): string[] {
  const out: string[] = [];
  for (const childNode of node.children) {
    if (childNode.name === "Qualified_Subject") {
      out.push(strAttr(childNode.attrs, "name"));
    } else if (childNode.name === "Qualified_Subjects") {
      for (const qs of childNode.children) {
        if (qs.name === "Qualified_Subject") out.push(strAttr(qs.attrs, "name"));
      }
    }
  }
  return out;
}

export function parseFetXml(xml: string): FetXmlDocument {
  const root = buildTree(xml);
  // The XML root is <fet>...</fet>: unwrap it so `f` points at its children.
  const fetNode = root.children.find((c) => c.name === "fet");
  const f: Node = fetNode ?? root;
  const doc: FetXmlDocument = {
    institutionName: "",
    comments: "",
    nHoursPerDay: 5,
    nDaysPerWeek: 5,
    daysOfTheWeek: [],
    hoursOfTheDay: [],
    teachers: [],
    subjects: [],
    studentsSets: [],
    rooms: [],
    activities: [],
    constraints: [],
  };

  doc.institutionName = valueContent(f, "Institution_Name");
  doc.comments = valueContent(f, "Institution_Comments");

  // Hours/days lists
  const daysNodes = children(f, "Days_List");
  for (const dayNode of daysNodes) {
    for (const day of children(dayNode, "Day")) {
      const idx = Math.max(0, Math.round(numAttr(day.attrs, "number", 1)) - 1);
      doc.daysOfTheWeek[idx] = strAttr(day.attrs, "value") || `Day ${idx + 1}`;
    }
  }
  const hoursNodes = children(f, "Hours_List");
  for (const hourNode of hoursNodes) {
    for (const hour of children(hourNode, "Hour")) {
      const idx = Math.max(0, Math.round(numAttr(hour.attrs, "number", 1)) - 1);
      doc.hoursOfTheDay[idx] = strAttr(hour.attrs, "value") || `Hour ${idx + 1}`;
    }
  }
  doc.nDaysPerWeek = doc.daysOfTheWeek.filter((d) => !!d).length || doc.nDaysPerWeek;
  doc.nHoursPerDay = doc.hoursOfTheDay.filter((h) => !!h).length || doc.nHoursPerDay;

  // Teachers
  for (const teacherNode of children(f, "Teachers_List") ?? []) {
    for (const teacher of children(teacherNode, "Teacher")) {
      doc.teachers.push({
        name: strAttr(teacher.attrs, "name"),
        targetNumberOfHours: Number(textContent(teacher, "Target_Number_of_Hours")),
        qualifiedSubjects: qualifiedSubjects(teacher),
        comments: textContent(teacher, "Comments"),
      });
    }
  }

  // Subjects
  for (const subjectsNode of children(f, "Subjects_List")) {
    for (const subject of children(subjectsNode, "Subject")) {
      doc.subjects.push({ name: strAttr(subject.attrs, "name"), comments: textContent(subject, "Comments") });
    }
  }

  // Students sets
  for (const studentsNode of children(f, "Students_List")) {
    for (const node of studentsNode.children) {
      const set = parseStudentsSet(node);
      if (set) doc.studentsSets.push(set);
    }
  }

  // Rooms
  for (const roomsNode of children(f, "Rooms_List")) {
    for (const room of children(roomsNode, "Room")) {
      doc.rooms.push({
        name: strAttr(room.attrs, "name"),
        building: strAttr(child(room, "Building")?.attrs ?? {}, "name"),
        capacity: Number(textContent(room, "Capacity")),
        comments: textContent(room, "Comments"),
      });
    }
  }

  // Activities
  for (const activitiesNode of children(f, "Activities_List")) {
    for (const activity of children(activitiesNode, "Activity")) {
      doc.activities.push({
        id: Math.round(numAttr(activity.attrs, "id", doc.activities.length + 1)),
        teacher: strAttr(child(activity, "Teacher")?.attrs ?? {}, "name"),
        subject: strAttr(child(activity, "Subject")?.attrs ?? {}, "name"),
        activityTag: strAttr(child(activity, "Activity_Tag")?.attrs ?? {}, "name"),
        students: strAttr(child(activity, "Students")?.attrs ?? {}, "name"),
        duration: Number(textContent(activity, "Duration")),
        totalDuration: Number(textContent(activity, "Total_Duration")),
        active: (activity.text + textContent(activity, "Active")).toLowerCase().includes("true"),
        comments: textContent(activity, "Comments"),
      });
    }
  }

  // Constraints
  const constraintNodes: Node[] = [];
  for (const section of ["Time_Constraints_List", "Space_Constraints_List"]) {
    for (const list of children(f, section)) {
      for (const c of list.children) {
        if (c.name.startsWith("Constraint_")) constraintNodes.push(c);
      }
    }
  }
  for (const node of constraintNodes) {
    const type = node.name.slice("Constraint_".length);
    doc.constraints.push({
      constraintType: type,
      weightPercentage: Number(numAttr(node.attrs, "weight_percentage", 50)),
      active: boolAttr(node.attrs, "active", true),
      comments: textContent(node, "Comments"),
    });
  }

  return doc;
}

// ---------------------------------------------------------------------------
// Serialize
// ---------------------------------------------------------------------------

function attr(name: string, value: string | number | boolean): string {
  return ` ${name}="${escapeXml(String(value))}"`;
}

/**
 * Serialize an in-memory FET document to the FET .fet XML dialect.
 */
export function serializeToFetXml(doc: FetXmlDocument): string {
  const output: string[] = [];
  output.push('<?xml version="1.0" encoding="utf-8"?>');
  output.push("<fet>");
  output.push(`<Institution_Name${attr("value", doc.institutionName)} />`);
  output.push(`<Institution_Comments${attr("value", doc.comments)} />`);
  output.push(`<Number_of_Hours_Per_Day${attr("value", doc.nHoursPerDay)} />`);
  output.push(`<Number_of_Days_Per_Week${attr("value", doc.nDaysPerWeek)} />`);
  output.push("<Days_List>");
  for (let i = 0; i < doc.nDaysPerWeek; i++) {
    output.push(`<Day${attr("number", i + 1)}${attr("value", doc.daysOfTheWeek[i] ?? `Day ${i + 1}`)} />`);
  }
  output.push("</Days_List>");
  output.push("<Hours_List>");
  for (let i = 0; i < doc.nHoursPerDay; i++) {
    output.push(`<Hour${attr("number", i + 1)}${attr("value", doc.hoursOfTheDay[i] ?? `Hour ${i + 1}`)} />`);
  }
  output.push("</Hours_List>");

  output.push("<Teachers_List>");
  for (const teacher of doc.teachers) {
    output.push(`<Teacher${attr("name", teacher.name)}>`);
    output.push(`<Target_Number_of_Hours>${escapeXml(String(teacher.targetNumberOfHours))}</Target_Number_of_Hours>`);
    output.push("<Qualified_Subjects>");
    for (const subject of teacher.qualifiedSubjects) {
      output.push(`<Qualified_Subject${attr("name", subject)} />`);
    }
    output.push("</Qualified_Subjects>");
    output.push(`<Comments>${escapeXml(teacher.comments)}</Comments>`);
    output.push("</Teacher>");
  }
  output.push("</Teachers_List>");

  output.push("<Subjects_List>");
  for (const subject of doc.subjects) {
    output.push(`<Subject${attr("name", subject.name)}>`);
    output.push(`<Comments>${escapeXml(subject.comments)}</Comments>`);
    output.push("</Subject>");
  }
  output.push("</Subjects_List>");

  output.push("<Students_List>");
  for (const set of doc.studentsSets) {
    const tag =
      set.type === "STUDENTS_YEAR"
        ? "Year"
        : set.type === "STUDENTS_GROUP"
          ? "Group"
          : set.type === "STUDENTS_SUBGROUP"
            ? "Subgroup"
            : "Students_Set";
    output.push(`<${tag}${attr("name", set.name)}>`);
    output.push(`<Number_of_Students>${escapeXml(String(set.numberOfStudents))}</Number_of_Students>`);
    output.push(`<Comments>${escapeXml(set.comments)}</Comments>`);
    output.push(`</${tag}>`);
  }
  output.push("</Students_List>");

  output.push("<Rooms_List>");
  for (const room of doc.rooms) {
    output.push(`<Room${attr("name", room.name)}>`);
    output.push(`<Capacity>${escapeXml(String(room.capacity))}</Capacity>`);
    output.push(`<Building${attr("name", room.building)} />`);
    output.push(`<Comments>${escapeXml(room.comments)}</Comments>`);
    output.push("</Room>");
  }
  output.push("</Rooms_List>");

  output.push("<Activities_List>");
  for (const activity of doc.activities) {
    output.push(`<Activity${attr("id", activity.id)}>`);
    output.push(`<Teacher${attr("name", activity.teacher)} />`);
    output.push(`<Subject${attr("name", activity.subject)} />`);
    output.push(`<Activity_Tag${attr("name", activity.activityTag)} />`);
    output.push(`<Students${attr("name", activity.students)} />`);
    output.push(`<Duration>${escapeXml(String(activity.duration))}</Duration>`);
    output.push(`<Total_Duration>${escapeXml(String(activity.totalDuration))}</Total_Duration>`);
    output.push(`<Active>${activity.active ? "true" : "false"}</Active>`);
    output.push(`<Comments>${escapeXml(activity.comments)}</Comments>`);
    output.push("</Activity>");
  }
  output.push("</Activities_List>");

  output.push("<Time_Constraints_List>");
  for (const constraint of doc.constraints) {
    output.push(
      `<Constraint_${constraint.constraintType}${attr("weight_percentage", constraint.weightPercentage)}${attr("active", constraint.active)}>`,
    );
    output.push(`<Comments>${escapeXml(constraint.comments)}</Comments>`);
    output.push(`</Constraint_${constraint.constraintType}>`);
  }
  output.push("</Time_Constraints_List>");
  output.push("<Space_Constraints_List>");
  output.push("</Space_Constraints_List>");

  output.push("</fet>");
  return output.join("\n");
}

/** Parse a .fet file from disk. */
export function parseFetFile(filePath: string): FetXmlDocument {
  return parseFetXml(readFileSync(filePath, "utf8"));
}
