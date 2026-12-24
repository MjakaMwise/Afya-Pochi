import { expect, test } from "bun:test";
import { toCsv } from "@/shared/lib/csv";

test("commas, quotes and line breaks stay in their cell", () => {
  expect(toCsv([["a", 1], ['Say "yes", now', "two\nlines"]])).toBe(
    'a,1\r\n"Say ""yes"", now","two\nlines"',
  );
});

test("text never becomes a formula, numbers stay numbers", () => {
  expect(toCsv([["=1+1", "@x", "-2", -2]])).toBe("'=1+1,'@x,'-2,-2");
});
