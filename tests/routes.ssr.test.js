import request from "supertest";
import { app } from "../index.js";
import { resetDb, seedMinimal } from "./helpers.js";

describe("SSR view routes", () => {
  let data;

  beforeAll(async () => {
    process.env.NODE_ENV = "test";
    await resetDb();
    data = await seedMinimal();
  });

  test("GET / (home) renders HTML", async () => {
    const res = await request(app).get("/");
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toMatch(/html/);
    
    expect(res.text).toMatch(/Courses|Upcoming Courses/i);
  });

  test("GET /courses renders course list", async () => {
    const res = await request(app).get("/courses");
    expect(res.status).toBe(200);
    
    expect(res.text).toMatch(/Test Course/);
  });

  test("GET /courses/:id renders course detail", async () => {
    const res = await request(app).get(`/courses/${data.course._id}`);
    expect(res.status).toBe(200);
    
    expect(res.text).toMatch(/Test Course/);
  });

  test("GET /courses/:id shows course metadata (price/location/duration)", async () => {
    const res = await request(app).get(`/courses/${data.course._id}`);
    expect(res.status).toBe(200);
    expect(res.text).toMatch(/Location|Price|Duration/i);
  });

  test("GET /courses/:id returns 404 for invalid course", async () => {
    const res = await request(app).get("/courses/invalid-id");
    expect(res.status).toBe(404);
  });

  test("GET /courses/:id/book renders booking form", async () => {
    const res = await request(app).get(`/courses/${data.course._id}/book`);
    expect(res.status).toBe(200);
    
    expect(res.text).toMatch(/Confirm Course Booking|Book:/i);
  });

  test("GET /sessions/:id/book renders session booking form", async () => {
    const sessionId = data.sessions[0]._id;
    const res = await request(app).get(`/sessions/${sessionId}/book`);
    expect(res.status).toBe(200);
    
    expect(res.text).toMatch(/Confirm Session Booking|Book Session/i);
  });

  test("GET /sessions/:id/book returns 404 for invalid session", async () => {
    const res = await request(app).get("/sessions/invalid-id/book");
    expect(res.status).toBe(404);
  });

  test("GET /instructor is available for logged-in instructors", async () => {
    const agent = request.agent(app);
    const loginRes = await agent
      .post("/login")
      .send({ email: "instructor@test.local", password: "password123" });

    expect(loginRes.status).toBe(302);

    const res = await agent.get("/instructor");

    expect(res.status).toBe(200);
    expect(res.text).toMatch(/Instructor Dashboard/);
    expect(res.text).toMatch(/Test Course/);
  });

});