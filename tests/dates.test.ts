import { describe, expect, test } from "bun:test";
import { addDays, addMonths, dayOf, daysBetween, toDate, toDay } from "@/shared/lib/dates";

describe("calendar", () => {
  test("a plain day stays the same day in every time zone", () => {
    expect(toDay(toDate("2026-03-01"))).toBe("2026-03-01");
    expect(dayOf("2026-03-01")).toBe("2026-03-01");
  });

  test("days are added across months and leap years", () => {
    expect(addDays("2026-12-24", 42)).toBe("2027-02-04");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2026-01-01", -1)).toBe("2025-12-31");
  });

  test("adding months never jumps over a short month", () => {
    expect(addMonths("2026-08-31", 6)).toBe("2027-02-28");
    expect(addMonths("2027-08-31", 6)).toBe("2028-02-29");
    expect(addMonths("2026-01-15", 18)).toBe("2027-07-15");
    expect(addMonths("2026-03-31", -1)).toBe("2026-02-28");
  });

  test("days between two dates are counted by the calendar", () => {
    expect(daysBetween("2026-12-24", "2026-12-24")).toBe(0);
    expect(daysBetween("2026-12-24", "2027-01-04")).toBe(11);
    expect(daysBetween("2027-01-04", "2026-12-24")).toBe(-11);
    // Clocks change in many countries in between.
    expect(daysBetween("2026-01-01", "2026-07-01")).toBe(181);
  });
});
