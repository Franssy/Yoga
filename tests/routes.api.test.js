import request from "supertest";
import { app } from "../index.js";
import { resetDb, seedMinimal } from "./helpers.js";
import { UserModel } from "../models/userModel.js";

describe("JSON API routes", () => {
  let data;
  let student;

  beforeAll(async () => {
    process.env.NODE_ENV = "test";
    await resetDb();
    data = await seedMinimal();
    
    student = await UserModel.create({
      name: "API Student",
      email: "api@student.local",
      role: "student",
    });
  });

  // COURSES
  test("GET /api/courses returns array of courses", async () => {
    const res = await request(app).get("/api/courses");
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toMatch(/json/);
    expect(Array.isArray(res.body.courses)).toBe(true);
  });

  test("POST /courses creates a course", async () => {
    const payload = {
      title: "API Created Course",
      level: "advanced",
      type: "WEEKEND_WORKSHOP",
      
      startDate: "2026-05-01",
      endDate: "2026-05-02",
      instructorId: data.instructor._id,
    
    };
    const res = await request(app).post("/api/courses").send(payload);
    expect(res.status).toBe(201);
  });

  test("POST /api/courses fails with missing fields", async () => {
    const res = await request(app).post("/api/courses").send({});
    expect(res.status).toBe(400);
  });

  test("GET /api/courses/:id returns course + sessions", async () => {
    const res = await request(app).get(`/api/courses/${data.course._id}`);
    expect(res.status).toBe(200);
  });

  test("GET /api/courses/:id returns 404 for invalid id", async () => {
    const res = await request(app).get(`/api/courses/invalid-id`);
    expect(res.status).toBe(404);
  });

  // SESSIONS
  test("POST /api/sessions creates a session", async () => {
    const payload = {
      courseId: data.course._id,
      startDateTime: new Date().toISOString(),
      endDateTime: new Date().toISOString(),
      capacity: 10,
    };
    const res = await request(app).post("/api/sessions").send(payload);
    expect(res.status).toBe(201);
  });

  test("POST /api/sessions fails with invalid data", async () => {
    const res = await request(app).post("/api/sessions").send({
      courseId: data.course._id,
      startDateTime: "invalid-date",
    });
    expect(res.status).toBe(400);
  });

  // BOOKINGS
  test("POST /api/bookings/course creates booking", async () => {
    const res = await request(app).post("/api/bookings/course").send({
      userId: student._id,
      courseId: data.course._id,
    });
    expect(res.status).toBe(201);
  });

  test("POST /api/bookings/course fails without userId", async () => {
    const res = await request(app).post("/api/bookings/course").send({
      courseId: data.course._id,
    });
    expect(res.status).toBe(400);
  });

  test("POST /api/bookings/session creates booking", async () => {
    const res = await request(app).post("/api/bookings/session").send({
      userId: student._id,
      sessionId: data.sessions[0]._id,
    });
    expect(res.status).toBe(201);
  });

  test("DELETE /api/bookings/:id cancels a booking", async () => {
   
    const create = await request(app).post("/api/bookings/session").send({
      userId: student._id,
      sessionId: data.sessions[1]._id,
    });

    const bookingId = create.body.booking._id;

    const del = await request(app).delete(`/api/bookings/${bookingId}`);
    expect(del.status).toBe(200);
    expect(del.body.booking.status).toBe("CANCELLED");
  });
});
