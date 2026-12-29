#!/usr/bin/env tsx
/**
 * FET timetable CLI.
 *
 *   tsx bin/fet.ts solve input.fet [--json]
 *   tsx bin/fet.ts export input.fet          # parse + re-serialize (round-trip)
 *   tsx bin/fet.ts validate input.fet          # constraint validation summary
 *
 * Reads a .fet XML file, builds the data model, and runs the deterministic
 * solver. Prints a human-readable timetable or JSON with --json.
 */
import { readFileSync } from "node:fs";
import { parseFetXml, serializeToFetXml, type FetXmlDocument } from "../lib/fet-xml";
import { solveTimetable, validateSchedule } from "../lib/fet-solver";

function usage(): never {
  console.error(
    [
      "Usage:",
      "  fet solve <input.fet> [--json]",
      "  fet export <input.fet>",
      "  fet validate <input.fet>",
      "",
      "Options:",
      "  --json  Output machine-readable JSON.",
    ].join("\n"),
  );
  process.exit(1);
}

function readDoc(filePath: string): FetXmlDocument {
  return parseFetXml(readFileSync(filePath, "utf8"));
}

function solve(doc: FetXmlDocument) {
  return solveTimetable({
    activities: doc.activities,
    teachers: doc.teachers,
    studentsSets: doc.studentsSets,
    rooms: doc.rooms,
    constraintWeights: Object.fromEntries(
      doc.constraints.map((c) => [c.constraintType, c.weightPercentage]),
    ),
  });
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const command = args[0];
  const file = args[1];
  if (!file || !["solve", "export", "validate"].includes(command ?? "")) usage();

  const doc = readDoc(file);
  const asJson = args.includes("--json");

  if (command === "export") {
    process.stdout.write(serializeToFetXml(doc));
    return;
  }

  if (command === "validate") {
    const result = solve(doc);
    const validation = validateSchedule(doc.activities, result.scheduled, Object.fromEntries(doc.constraints.map((c) => [c.constraintType, c.weightPercentage])));
    if (asJson) {
      console.log(JSON.stringify({ timetableId: result.timetableId, status: result.status, validation }, null, 2));
    } else {
      console.log(`Status: ${result.status}`);
      console.log(`Satisfied: ${validation.satisfied}, Violated: ${validation.violated}`);
      for (const d of validation.details) console.log(`  [${d.constraintType}] ${d.message} (${d.weight})`);
    }
    return;
  }

  // solve
  const result = solve(doc);
  if (asJson) {
    console.log(JSON.stringify(result, null, 2));
    return;
  }
  console.log(`Status: ${result.status} (${result.scheduled.length} scheduled, ${result.unscheduled.length} unscheduled)`);
  console.log(`Constraints: ${result.constraintsSatisfied} satisfied, ${result.constraintsViolated} violated in ${result.generationTimeMs}ms\n`);
  if (result.scheduled.length === 0) {
    console.log(result.details.map((d) => `  ${d.subject} (${d.time})`).join("\n"));
  } else {
    for (const d of result.details) {
      console.log(`  ${d.day} | ${d.time} | ${d.subject} | ${d.teacher} | ${d.students} | ${d.room}`);
    }
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
