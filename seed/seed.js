// seed/seed.js
import {
  initDb,
  usersDb,
  coursesDb,
  sessionsDb,
  bookingsDb,
} from "../models/_db.js";
import { CourseModel } from "../models/courseModel.js";
import { SessionModel } from "../models/sessionModel.js";
import UserModel from "../models/userModel.js";
import { fileURLToPath } from "url";

const iso = (d) => new Date(d).toISOString();
const userModel = new UserModel();

async function wipeAll() {
  // Remove all documents to guarantee a clean seed
  await Promise.all([
    usersDb.remove({}, { multi: true }),
    coursesDb.remove({}, { multi: true }),
    sessionsDb.remove({}, { multi: true }),
    bookingsDb.remove({}, { multi: true }),
  ]);
  // Compact files so you’re not looking at stale data on disk
  await Promise.all([
    usersDb.persistence.compactDatafile(),
    coursesDb.persistence.compactDatafile(),
    sessionsDb.persistence.compactDatafile(),
    bookingsDb.persistence.compactDatafile(),
  ]);
}

async function ensureDemoStudent() {
  let student = await userModel.findByEmail("francis@student.local");
  if (!student) {
    student = await userModel.createUser({
      name: "Fiona",
      email: "fiona@student.local",
      password: "Mypassword1",
      role: "student",
    });
  }
  return student;
}

async function ensureInstructor({ name, email, password }) {
  let instructor = await userModel.findByEmail(email);
  if (!instructor) {
    instructor = await userModel.createUser({
      name,
      email,
      password,
      role: "instructor",
    });
  }
  return instructor;
}

export async function ensureDemoInstructors() {
  const instructors = [
    { name: "FrancisJ", email: "francisj@yoga.local", password: "Mypassword1" },
    { name: "Ben", email: "ben@yoga.local", password: "password123" },
    { name: "Lisa", email: "lisa@yoga.local", password: "Mypassword1" },
    { name: "Maya", email: "maya@yoga.local", password: "password123" },
    { name: "Elena", email: "elena@yoga.local", password: "password123" },
  ];
  return Promise.all(instructors.map(ensureInstructor));
}

async function createWeekendWorkshop() {
  const instructor = await ensureInstructor({ name: "FrancisJ", email: "francisj@yoga.local", password: "Mypassword1" });
  const course = await CourseModel.create({
    title: "Winter Mindfulness Workshop",
    level: "beginner",
    type: "WEEKEND_WORKSHOP",
    allowDropIn: false,
    startDate: "2026-01-01",
    endDate: "2026-01-20",
    location: "Garden Hall Studio",
    price: 199,
    duration: 2,
    instructorId: instructor._id,
    sessionIds: [],
    description: "Two days of breath, posture alignment, and meditation.",
  });

  const base = new Date("2026-01-10T09:00:00"); // Sat 9am
  const sessions = [];
  for (let i = 0; i < 5; i++) {
    const start = new Date(base.getTime() + i * 2 * 60 * 60 * 1000); // every 2 hours
    const end = new Date(start.getTime() + 60 * 60 * 1000);
    const s = await SessionModel.create({
      courseId: course._id,
      startDateTime: iso(start),
      endDateTime: iso(end),
      capacity: 20,
      bookedCount: 0,
    });
    sessions.push(s);
  }
  await CourseModel.update(course._id, {
    sessionIds: sessions.map((s) => s._id),
  });
  return { course, sessions, instructor };
}

async function createWeeklyBlock() {
  const instructor = await ensureInstructor({ name: "Ben", email: "ben@yoga.local", password: "password123" });
  const course = await CourseModel.create({
    title: "12‑Week Vinyasa Flow",
    level: "intermediate",
    type: "WEEKLY_BLOCK",
    allowDropIn: true,
    startDate: "2026-02-02",
    endDate: "2026-04-20",
    location: "Central Studio",
    price: 360,
    duration: 12,
    instructorId: instructor._id,
    sessionIds: [],
    description: "Progressive sequences building strength and flexibility.",
  });

  const first = new Date("2026-02-02T18:30:00"); // Monday 6:30pm
  const sessions = [];
  for (let i = 0; i < 12; i++) {
    const start = new Date(first.getTime() + i * 7 * 24 * 60 * 60 * 1000);
    const end = new Date(start.getTime() + 75 * 60 * 1000);
    const s = await SessionModel.create({
      courseId: course._id,
      startDateTime: iso(start),
      endDateTime: iso(end),
      capacity: 18,
      bookedCount: 0,
    });
    sessions.push(s);
  }
  await CourseModel.update(course._id, {
    sessionIds: sessions.map((s) => s._id),
  });
  return { course, sessions, instructor };
}

async function createSunriseBlock() {
  const instructor = await ensureInstructor({ name: "Lisa", email: "lisa@yoga.local", password: "Mypassword1" });

  const course = await CourseModel.create({
    title: "Sunrise Restorative Flow",
    level: "beginner",
    type: "WEEKLY_BLOCK",
    allowDropIn: true,
    startDate: "2026-03-05",
    endDate: "2026-04-23",
    location: "Riverfront Studio",
    price: 280,
    duration: 8,
    instructorId: instructor._id,
    sessionIds: [],
    description: "Gentle stretch, breathwork and calming movement for early mornings.",
  });

  const first = new Date("2026-03-05T07:00:00");
  const sessions = [];
  for (let i = 0; i < 8; i++) {
    const start = new Date(first.getTime() + i * 7 * 24 * 60 * 60 * 1000);
    const end = new Date(start.getTime() + 60 * 60 * 1000);
    const s = await SessionModel.create({
      courseId: course._id,
      startDateTime: iso(start),
      endDateTime: iso(end),
      capacity: 16,
      bookedCount: 0,
    });
    sessions.push(s);
  }
  await CourseModel.update(course._id, {
    sessionIds: sessions.map((s) => s._id),
  });
  return { course, sessions, instructor };
}

async function createBreathRetreat() {
  const instructor = await ensureInstructor({ name: "Maya", email: "maya@yoga.local", password: "password123" });

  const course = await CourseModel.create({
    title: "Breath & Balance Retreat",
    level: "intermediate",
    type: "WEEKEND_WORKSHOP",
    allowDropIn: false,
    startDate: "2026-05-14",
    endDate: "2026-05-15",
    location: "Harbor Studio",
    price: 220,
    duration: 2,
    instructorId: instructor._id,
    sessionIds: [],
    description: "A weekend retreat combining breathwork, balance practice, and mindful movement.",
  });

  const base = new Date("2026-05-14T10:00:00");
  const sessions = [];
  for (let i = 0; i < 5; i++) {
    const start = new Date(base.getTime() + i * 2 * 60 * 60 * 1000);
    const end = new Date(start.getTime() + 90 * 60 * 1000);
    const s = await SessionModel.create({
      courseId: course._id,
      startDateTime: iso(start),
      endDateTime: iso(end),
      capacity: 24,
      bookedCount: 0,
    });
    sessions.push(s);
  }
  await CourseModel.update(course._id, {
    sessionIds: sessions.map((s) => s._id),
  });
  return { course, sessions, instructor };
}

async function createMindfulSeries() {
  const instructor = await ensureInstructor({ name: "Elena", email: "elena@yoga.local", password: "password123" });

  const course = await CourseModel.create({
    title: "Mindful Movement Series",
    level: "advanced",
    type: "WEEKLY_BLOCK",
    allowDropIn: true,
    startDate: "2026-06-01",
    endDate: "2026-07-06",
    location: "City Center Studio",
    price: 180,
    duration: 6,
    instructorId: instructor._id,
    sessionIds: [],
    description: "Intensive movement and meditation for experienced practitioners.",
  });

  const first = new Date("2026-06-01T19:00:00");
  const sessions = [];
  for (let i = 0; i < 6; i++) {
    const start = new Date(first.getTime() + i * 7 * 24 * 60 * 60 * 1000);
    const end = new Date(start.getTime() + 75 * 60 * 1000);
    const s = await SessionModel.create({
      courseId: course._id,
      startDateTime: iso(start),
      endDateTime: iso(end),
      capacity: 18,
      bookedCount: 0,
    });
    sessions.push(s);
  }
  await CourseModel.update(course._id, {
    sessionIds: sessions.map((s) => s._id),
  });
  return { course, sessions, instructor };
}

async function verifyAndReport() {
  const [users, courses, sessions, bookings] = await Promise.all([
    usersDb.count({}),
    coursesDb.count({}),
    sessionsDb.count({}),
    bookingsDb.count({}),
  ]);
  console.log("— Verification —");
  console.log("Users   :", users);
  console.log("Courses :", courses);
  console.log("Sessions:", sessions);
  console.log("Bookings:", bookings);
  if (courses === 0 || sessions === 0) {
    throw new Error("Seed finished but no courses/sessions were created.");
  }
}

async function run() {
  console.log("Initializing DB…");
  await initDb();

  console.log("Wiping existing data…");
  await wipeAll();

  console.log("Creating demo student…");
  const student = await ensureDemoStudent();

  console.log("Creating weekend workshop…");
  const w = await createWeekendWorkshop();

  console.log("Creating weekly block…");
  const b = await createWeeklyBlock();
  console.log("Creating sunrise restorative block...");
  const r = await createSunriseBlock();

  console.log("Creating breath and balance retreat...");
  const t = await createBreathRetreat();

  console.log("Creating mindful movement series...");
  const m = await createMindfulSeries();
  await verifyAndReport();

  console.log("\n✅ Seed complete.");
  console.log("Student ID           :", student._id);
  console.log(
    "Workshop course ID   :",
    w.course._id,
    "(sessions:",
    w.sessions.length + ")"
  );
  console.log(
    "Weekly block course ID:",
    b.course._id,
    "(sessions:",
    b.sessions.length + ")"
  );
}

run().catch((err) => {
  console.error("❌ Seed failed:", err?.stack || err);
  process.exit(1);
});
