#!/usr/bin/env node
// Turn a 2026 batch list (CSV/TSV with a name column and a roll column)
// into the INSERT statement for supabase/allowed-students-2026.sql.
//
//   node scripts/make-allowed-students-sql.mjs students.csv > insert.sql
//
// Roll numbers must carry their branch prefix: IIT2026001, iec2026001,
// IIB2026001, BDE2026001, BDI2026001 or BDB2026001 (a bare number is ambiguous now).
// Leading zeros are preserved exactly as written, because the email is
// <roll>@iiita.ac.in — check the sample emails printed to stderr
// against a real student email before running the SQL.

import { readFileSync } from "node:fs";

const file = process.argv[2];
if (!file) {
  console.error("Usage: node scripts/make-allowed-students-sql.mjs <students.csv>");
  process.exit(1);
}

const raw = readFileSync(file, "utf8").replace(/^\uFEFF/, "");
const lines = raw.split(/\r?\n/).filter((l) => l.trim() !== "");
if (lines.length < 2) {
  console.error("File needs a header row plus at least one student.");
  process.exit(1);
}

const delimiter = lines[0].includes("\t") ? "\t" : lines[0].includes(";") ? ";" : ",";

// Minimal CSV row parser: handles quoted fields and "" escapes.
function parseRow(line) {
  const cells = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delimiter) { cells.push(cell); cell = ""; }
    else cell += ch;
  }
  cells.push(cell);
  return cells.map((c) => c.trim());
}

const header = parseRow(lines[0]).map((h) => h.toLowerCase().replace(/[^a-z]/g, ""));
const nameIdx = header.findIndex((h) => ["name", "fullname", "studentname", "student"].includes(h));
const rollIdx = header.findIndex((h) =>
  ["roll", "rollno", "rollnumber", "enrollment", "enrollmentno", "enrollmentnumber", "id"].includes(h));
if (nameIdx === -1 || rollIdx === -1) {
  console.error(`Could not find name/roll columns in header: ${lines[0]}`);
  console.error("Expected something like:  name,roll_no");
  process.exit(1);
}

function emailForRoll(roll) {
  const compact = roll.replace(/[\s-]/g, "").toLowerCase();
  const match = compact.match(/^(iit|iec|iib|bde|bdi|bdb)2026(\d{3})$/);
  if (!match) return null;
  const [, branch, digits] = match;
  return {
    digits,
    email: `${branch}2026${digits}@iiita.ac.in`,
    rollNo: `${branch.toUpperCase()}2026${digits}`,
  };
}

const students = [];
const seen = new Map();
const problems = [];

lines.slice(1).forEach((line, i) => {
  const rowNo = i + 2;
  const cells = parseRow(line);
  const name = (cells[nameIdx] || "").replace(/\s+/g, " ");
  const roll = cells[rollIdx] || "";
  if (!name && !roll) return;
  if (name.length < 2 || name.length > 60) {
    problems.push(`row ${rowNo}: bad name "${name}"`);
    return;
  }
  const parsed = emailForRoll(roll);
  if (!parsed) {
    problems.push(`row ${rowNo}: roll "${roll}" is not a 2026 roll number`);
    return;
  }
  if (seen.has(parsed.email)) {
    problems.push(`row ${rowNo}: duplicate ${parsed.email} (also row ${seen.get(parsed.email)})`);
    return;
  }
  seen.set(parsed.email, rowNo);
  students.push({ name, ...parsed });
});

if (problems.length > 0) {
  console.error("Fix these rows first, nothing was generated:");
  problems.forEach((p) => console.error("  " + p));
  process.exit(1);
}
if (students.length === 0) {
  console.error("No students found.");
  process.exit(1);
}

const sqlString = (s) => `'${s.replace(/'/g, "''")}'`;
const values = students
  .map((s) => `  (${sqlString(s.email)}, ${sqlString(s.rollNo)}, ${sqlString(s.name)})`)
  .join(",\n");

console.log(`-- ${students.length} students, generated from ${file}`);
console.log("insert into public.allowed_students (email, roll_no, full_name) values");
console.log(values);
console.log("on conflict (email) do update");
console.log("  set roll_no = excluded.roll_no, full_name = excluded.full_name;");

console.error(`${students.length} students OK. Sample emails (verify against real inboxes):`);
students.slice(0, 3).forEach((s) => console.error(`  ${s.email}  ${s.name}`));
