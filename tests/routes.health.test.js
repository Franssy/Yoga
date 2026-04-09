import request from "supertest";
import { app } from "../index.js";
import { resetDb } from "./helpers.js";

describe("Health & 404", () => {
  beforeAll(async () => {
    process.env.NODE_ENV = "test";
    await resetDb();
  });

  test("GET /health returns ok true", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toMatch(/json/i);
    expect(res.body.ok).toBe(true);
  });

  test("POST /health is not allowed", async () => {
    const res = await request(app).post("/health");
    expect([404, 405]).toContain(res.status);
  });

  test("GET unknown route returns 404 text/plain", async () => {
    const res = await request(app).get("/no-such-route");
    expect(res.status).toBe(404);
    expect(res.headers["content-type"]).toMatch(/text\/plain/);
    expect(res.text).toMatch(/404 Not found/i);
  });

  test("GET another unknown route also returns 404", async () => {
    const res = await request(app).get("/another-missing-route");
    expect(res.status).toBe(404);
  });

});