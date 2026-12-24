import type { Child, DemoData, Gender, Parent } from "@/shared/types";
import { patientToken } from "./codes";
import { addMonths, toDay, type Day } from "./dates";
import { toPhone } from "./phone";
import type { Result } from "./points";

/**
 * Who can join the demo. Numbers that start with 0199 are set aside in Kenya's
 * numbering plan for tests, so no real person's number can be saved by mistake.
 */
const SAMPLE_PREFIX = "+254199";

const refuse = (error: string) => ({ ok: false as const, error });

/** Null when the number can be used for a new account. */
export function phoneProblem(data: DemoData, typed: string): string | null {
  const phone = toPhone(typed);
  if (!phone) return "Enter a full number, such as 0199 000 123.";
  if (!phone.startsWith(SAMPLE_PREFIX))
    return "This demo only takes sample numbers, which start with 0199.";
  if (data.parents.some((p) => p.phone === phone))
    return "Another sample parent has this number.";
  return null;
}

/** A sample number that nobody has yet; empty in the odd case that all are taken. */
export function freePhone(data: DemoData): string {
  for (let n = 201; n <= 999; n += 1)
    if (!phoneProblem(data, `0199000${n}`)) return `0199 000 ${n}`;
  return "";
}

/** Null when a child can be added with these details. */
export function childProblem(
  child: { name: string; dob: Day },
  today: Day,
): string | null {
  if (!child.name.trim()) return "Enter a name.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(child.dob)) return "Choose the date of birth.";
  if (child.dob > today) return "The date of birth cannot be in the future.";
  if (addMonths(child.dob, 18 * 12) <= today)
    return "Afya Pochi is for children under 18.";
  return null;
}

export function addParent(
  data: DemoData,
  input: { name: string; phone: string },
): Result<{ data: DemoData; parent: Parent }> {
  if (!input.name.trim()) return refuse("Enter a name.");
  const problem = phoneProblem(data, input.phone);
  if (problem) return refuse(problem);

  const number = data.parents.length + 1;
  const parent: Parent = {
    id: `par_${number}`,
    name: input.name.trim(),
    phone: toPhone(input.phone)!,
    token: patientToken(number),
  };
  return {
    ok: true,
    parent,
    data: { ...data, parents: [...data.parents, parent] },
  };
}

export function addChild(
  data: DemoData,
  input: { parentId: string; name: string; dob: Day; gender: Gender },
  now: Date,
): Result<{ data: DemoData; child: Child }> {
  if (!data.parents.some((p) => p.id === input.parentId))
    return refuse("This account does not exist.");
  const problem = childProblem(input, toDay(now));
  if (problem) return refuse(problem);
  // Entered twice, a child could get the points for every visit twice.
  const plain = (name: string) => name.trim().replace(/\s+/g, " ").toLowerCase();
  const twice = data.children.some(
    (c) =>
      c.parentId === input.parentId &&
      c.dob === input.dob &&
      plain(c.name) === plain(input.name),
  );
  if (twice) return refuse("This child is already in your family.");

  const child: Child = {
    id: `chd_${data.children.length + 1}`,
    parentId: input.parentId,
    name: input.name.trim(),
    dob: input.dob,
    gender: input.gender,
    booklet: [],
  };
  return {
    ok: true,
    child,
    data: { ...data, children: [...data.children, child] },
  };
}
