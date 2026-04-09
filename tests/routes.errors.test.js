import request from "supertest";
import { app } from "../index.js";
import { resetDb } from "./helpers.js";

describe("Error and edge case routes", () => {
  beforeAll(async () => {
    process.env.NODE_ENV = "test";
    await resetDb();
  });

  test("GET /courses/:id with invalid id returns 404", async () => {
    const res = await request(app).get("/courses/does-not-exist");
    expect(res.status).toBe(404);
  });

  test("GET unknown route returns 404", async () => {
    const res = await request(app).get("/unknown-route");
    expect(res.status).toBe(404);
  });

  test("POST /bookings/session with invalid sessionId returns 404", async () => {
    const res = await request(app).post("/bookings/session").send({
      userId: "invalid-user",
      sessionId: "invalid-session",
    });
    expect(res.status).toBe(404);
  });

  test("POST /bookings/session with missing fields returns 400", async () => {
    const res = await request(app).post("/bookings/session").send({});
    expect(res.status).toBe(400);
  });

  test("POST /courses with invalid data returns 400", async () => {
    const res = await request(app).post("/courses").send({
      title: "",
    });
    expect(res.status).toBe(400);
  });

  test("POST /sessions with invalid date returns 400", async () => {
    const res = await request(app).post("/sessions").send({
      courseId: "invalid",
      startDateTime: "invalid-date",
    });
    expect(res.status).toBe(400);
  });
});