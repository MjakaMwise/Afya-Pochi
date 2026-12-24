import { describe, expect, test } from "bun:test";
import { formatPhone, phoneMatches, toPhone } from "@/shared/lib/phone";

const stored = "+254199000101";

describe("phone numbers", () => {
  const spellings = [
    "+254199000101",
    "0199000101",
    "0199 000 101",
    "0199-000-101",
    "199000101",
    "254199000101",
    "254 199 000 101",
    "+254 (0) 199 000 101",
    "+2540199000101",
    "00254199000101",
    " 0199.000.101 ",
  ];

  test.each(spellings)("%s is stored in one form and found", (typed) => {
    expect(toPhone(typed)).toBe(stored);
    expect(phoneMatches(stored, typed)).toBe(true);
  });

  test("a part of the number is enough to find it", () => {
    for (const typed of ["0199", "+254 199", "+254 0199", "199000", "000 101", "0101"]) {
      expect(phoneMatches(stored, typed)).toBe(true);
    }
  });

  test("other numbers and names do not match", () => {
    for (const typed of ["0199 000 102", "0712", "+254 7", "", "1", "Amina", "0199 000 1011"]) {
      expect(phoneMatches(stored, typed)).toBe(false);
    }
  });

  test("text that is no Kenyan mobile number is refused", () => {
    for (const typed of ["", "+254", "0199 000 10", "0199 000 1011", "0299 000 101", "+1 199 000 1012", "0199 000 1O1"]) {
      expect(toPhone(typed)).toBeNull();
    }
  });

  test("numbers are shown in groups", () => {
    expect(formatPhone(stored)).toBe("+254 199 000 101");
  });
});
