// tests/booking.test.js
import { describe, expect, test } from "@jest/globals";
import { canReserveAllSessions } from "../services/bookingService.js";

describe("canReserveAllSessions", () => {
  test("returns true if all sessions have remaining capacity", () => {
    const sessions = [
      { capacity: 10, bookedCount: 9 },
      { capacity: 20, bookedCount: 0 },
    ];
    expect(canReserveAllSessions(sessions)).toBe(true);
  });

  test("returns false if any session is full", () => {
    const sessions = [
      { capacity: 10, bookedCount: 10 },
      { capacity: 20, bookedCount: 0 },
    ];
    expect(canReserveAllSessions(sessions)).toBe(false);
  });

  test("returns false if any session is overbooked", () => {
    const sessions = [
      { capacity: 10, bookedCount: 11 },
      { capacity: 20, bookedCount: 0 },
    ];
    expect(canReserveAllSessions(sessions)).toBe(false);
  });

  test("handles sessions with undefined bookedCount", () => {
    const sessions = [{ capacity: 10 }, { capacity: 20, bookedCount: 5 }];
    expect(canReserveAllSessions(sessions)).toBe(true);
  });

  test("returns true for empty session list", () => {
    expect(canReserveAllSessions([])).toBe(true);
  });

  test("returns false if capacity is missing", () => {
    const sessions = [{ bookedCount: 1 }];
    expect(canReserveAllSessions(sessions)).toBe(false);
  });

  test("handles null or undefined input safely", () => {
    expect(canReserveAllSessions(null)).toBe(false);
    expect(canReserveAllSessions(undefined)).toBe(false);
  });
});