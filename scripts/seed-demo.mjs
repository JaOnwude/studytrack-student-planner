// Creates (or resets) the StudyTrack demo account with sample assignments and study
// sessions, so graders and visitors see meaningful data straight after logging in.
//
// Usage (from the project folder, with DIRECT_URL in .env):
//   npm run db:seed-demo
// It asks for the demo email, name and password. The password is never stored in the
// repository: only its bcrypt hash goes into the database.
//
// Running it again deletes the demo account's assignments and sessions and creates fresh
// ones dated around today, so the demo always has upcoming, due-today and overdue items.

import { randomUUID } from "node:crypto";
import { stdin, stdout } from "node:process";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import bcrypt from "bcryptjs";
import pg from "pg";

const BCRYPT_COST = 12;

// One readline interface for all questions. Its output goes through a stream that
// can be muted, so the password is not echoed while it is typed.
let muted = false;
const output = new Writable({
  write(chunk, encoding, callback) {
    if (!muted) stdout.write(chunk, encoding);
    callback();
  },
});
const rl = createInterface({ input: stdin, output, terminal: true });

async function ask(question, { hidden = false } = {}) {
  const pending = rl.question(question); // writes the prompt straight away
  muted = hidden; // then hides what is typed
  const answer = await pending;
  muted = false;
  if (hidden) stdout.write("\n");
  return answer.trim();
}

/** "YYYY-MM-DD" for today plus `offset` days, stored as midnight UTC like the app does. */
function dueDay(offset) {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + offset);
  return date;
}

/** A moment `offsetDays` from now at the given local hour. */
function sessionTime(offsetDays, hour) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  date.setHours(hour, 0, 0, 0);
  return date;
}

const ASSIGNMENTS = [
  [
    "W06 Team Project: final submission",
    "Deploy, test on mobile and write the product demo summary.",
    3,
    "PENDING",
  ],
  ["Biology lab report", "Results and discussion sections, with two graphs.", 1, "PENDING"],
  ["Calculus problem set 7", "Integration by parts, questions 1-20.", 0, "PENDING"],
  ["History essay outline", "Thesis statement and three supporting sources.", -2, "PENDING"],
  ["Spanish vocabulary quiz", "Units 4 and 5.", 6, "PENDING"],
  ["Database design worksheet", "Entity relationship diagram for the library system.", -4, "COMPLETED"],
  ["Read chapter 9: Cell division", "", -6, "COMPLETED"],
];

const SESSIONS = [
  ["Calculus: practice integration problems", 0, 18, 60, "Focus on questions 11-20.", "PLANNED"],
  ["Biology: write lab report discussion", 1, 16, 90, "", "PLANNED"],
  ["Spanish: flashcards for units 4 and 5", 4, 19, 30, "", "PLANNED"],
  ["History: research sources for the essay", -1, 15, 120, "Found three journal articles.", "COMPLETED"],
  ["Database design: ER diagram review", -3, 17, 45, "", "COMPLETED"],
  ["Group study: team project planning", -2, 20, 60, "Moved to next week.", "CANCELLED"],
];

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DIRECT_URL is not set. Run this from the project folder with your .env file.");
  process.exit(1);
}
if (!stdin.isTTY) {
  console.error("Run this in a normal terminal so the password can be typed hidden.");
  process.exit(1);
}

const email = (await ask("Demo email (for example demo@studytrack.app): ")).toLowerCase();
const name = (await ask("Demo display name (for example Demo Student): ")) || "Demo Student";
const password = await ask("Demo password (at least 8 characters, typed hidden): ", { hidden: true });
rl.close();
if (!email.includes("@") || password.length < 8) {
  console.error("Enter a valid email and a password of at least 8 characters.");
  process.exit(1);
}

const client = new pg.Client({ connectionString });
await client.connect();
try {
  await client.query("BEGIN");
  const hash = await bcrypt.hash(password, BCRYPT_COST);
  const now = new Date();

  const existing = await client.query("SELECT id FROM users WHERE email = $1", [email]);
  let userId = existing.rows[0]?.id;
  if (userId) {
    await client.query("UPDATE users SET name = $1, password_hash = $2, updated_at = $3 WHERE id = $4", [
      name,
      hash,
      now,
      userId,
    ]);
    await client.query("DELETE FROM assignments WHERE user_id = $1", [userId]);
    await client.query("DELETE FROM study_sessions WHERE user_id = $1", [userId]);
  } else {
    userId = randomUUID();
    await client.query(
      "INSERT INTO users (id, name, email, password_hash, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $5)",
      [userId, name, email, hash, now],
    );
  }

  for (const [title, description, offset, status] of ASSIGNMENTS) {
    await client.query(
      `INSERT INTO assignments (id, user_id, title, description, due_date, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $7)`,
      [randomUUID(), userId, title, description || null, dueDay(offset), status, now],
    );
  }
  for (const [topic, offsetDays, hour, minutes, notes, status] of SESSIONS) {
    await client.query(
      `INSERT INTO study_sessions (id, user_id, topic, scheduled_at, duration_minutes, notes, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $8)`,
      [randomUUID(), userId, topic, sessionTime(offsetDays, hour), minutes, notes || null, status, now],
    );
  }
  await client.query("COMMIT");
  console.log(
    `Demo account ready: ${email} with ${ASSIGNMENTS.length} assignments and ${SESSIONS.length} study sessions.`,
  );
} catch (error) {
  await client.query("ROLLBACK");
  console.error("Could not create the demo data:", error.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
