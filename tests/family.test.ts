import { expect, test } from "bun:test";
import { addDays, toDate, toDay } from "@/shared/lib/dates";
import { addChild, addParent, childProblem, freePhone, phoneProblem } from "@/shared/lib/family";
import { createSampleData } from "@/shared/mock/seed";

const data = createSampleData();

test("only sample numbers that are free can join", () => {
  expect(phoneProblem(data, "0199 000 555")).toBeNull();
  for (const typed of ["0712 345 678", "+254 199 000 101", "0199", ""])
    expect(phoneProblem(data, typed)).not.toBeNull();
});

test("the suggested number is free, and there is an end to them", () => {
  const joined = addParent(data, { name: "Test Mfano", phone: freePhone(data) });
  if (!joined.ok) throw new Error(joined.error);
  expect(freePhone(joined.data)).not.toBe(freePhone(data));

  const full = { ...data, parents: Array.from({ length: 999 }, (_, i) => ({
    ...data.parents[0], id: `p${i}`, phone: `+254199000${String(i + 1).padStart(3, "0")}`,
  })) };
  expect(freePhone(full)).toBe("");
});

test("a child needs a name and a birth date in the last 18 years", () => {
  const today = "2026-12-24";
  const problem = (name: string, dob: string) => childProblem({ name, dob }, today);
  expect(problem("Test", today)).toBeNull();
  expect(problem("Test", "2008-12-25")).toBeNull();
  for (const [name, dob] of [["", today], ["  ", today], ["Test", ""], ["Test", addDays(today, 1)], ["Test", "2008-12-24"]])
    expect(problem(name, dob)).not.toBeNull();
});

test("a child cannot be added to an account that does not exist", () => {
  const child = { parentId: "nobody", name: "Test", dob: toDay(new Date()), gender: "male" } as const;
  expect(addChild(data, child, toDate(child.dob)).ok).toBe(false);
});

test("a child cannot be added twice to one family, but a twin can", () => {
  const { parentId, name, dob, gender } = data.children[0];
  const add = (over: object) => addChild(data, { parentId, name, dob, gender, ...over }, new Date()).ok;
  expect(add({})).toBe(false);
  expect(add({ name: ` ${name.toLowerCase().replace(" ", "  ")} ` })).toBe(false);
  expect(add({ name: "Twin Mfano" })).toBe(true);
  expect(add({ parentId: "par_mary" })).toBe(true);
});
