import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import App from "@/App";
import { useDataStore } from "@/shared/store/dataStore";
import { DATA_KEY, loadData } from "@/shared/store/storage";
import { walletBalance } from "@/shared/lib/points";

let root: Root | null = null;
const store = () => useDataStore.getState();
const text = () => document.body.textContent ?? "";
const balance = (id: string) => walletBalance(store().data, id);

function open(path: string) {
  act(() => root?.unmount());
  document.body.innerHTML = "<div></div>";
  root = createRoot(document.body.firstElementChild!);
  act(() =>
    root!.render(
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>,
    ),
  );
}

function button(name: string): HTMLButtonElement {
  const found = [...document.querySelectorAll("button")].find((b) =>
    (b.getAttribute("aria-label") ?? b.textContent ?? "").includes(name),
  );
  if (!found) throw new Error(`No button "${name}"`);
  return found;
}
const click = (name: string) => act(() => button(name).click());

/** Types or chooses in the field with this label. */
function fill(label: string, value: string) {
  const field = [...document.querySelectorAll("label")]
    .find((l) => l.textContent?.includes(label))
    ?.querySelector<HTMLInputElement>("input, select, textarea");
  if (!field) throw new Error(`No field "${label}"`);
  const proto = Object.getPrototypeOf(field);
  act(() => {
    Object.getOwnPropertyDescriptor(proto, "value")!.set!.call(field, value);
    field.dispatchEvent(
      new Event(field.tagName === "SELECT" ? "change" : "input", { bubbles: true }),
    );
  });
}

beforeEach(() => {
  localStorage.clear();
  store().startAgain();
});
afterEach(() => {
  act(() => root?.unmount());
  root = null;
});

describe("every page", () => {
  test.each([
    "/", "/app", "/app/earn", "/app/redeem", "/app/history", "/app/children",
    "/app/report", "/app/onboarding", "/staff/login", "/staff/issue",
    "/staff/audit", "/staff/disputes", "/no-such-page",
  ])("%s says that this is a demo", (path) => {
    store().staffLogin("stf_grace");
    open(path);
    expect(text()).toContain("Demo with invented people");
    expect(document.querySelector("h1")).not.toBeNull();
  });
});

test("a repeat goes on hold, the supervisor decides, clinic and parent see why", () => {
  store().staffLogin("stf_grace");
  open("/staff/issue");
  fill("Find parent", "0199 000 101");
  click("Amina Wanjiku");
  fill("Who was seen?", "chd_zawadi");
  fill("Visit", "cmp_6wk:w6");
  click("Send for review");
  expect(balance("par_amina")).toBe(1690);
  expect(text()).toContain("200 pts on hold");

  click("Sign out");
  open("/");
  click("Supervisor");
  click("6-Week Immunization");
  click("Release points");
  expect(balance("par_amina")).toBe(1690); // no reason yet
  fill("Reason", "Second dose confirmed by the clinic");
  click("Release points");
  expect(balance("par_amina")).toBe(1890);

  open("/app/history");
  expect(text()).toContain("Second dose confirmed by the clinic");
  store().staffLogin("stf_peter");
  open("/staff/disputes");
  click("6-Week Immunization");
  expect(text()).toContain("Second dose confirmed by the clinic");
});

test("the clinic sees the new balance at once, and a second click adds nothing", () => {
  store().staffLogin("stf_grace");
  open("/staff/issue");
  fill("Find parent", "james");
  click("James Otieno");
  expect(text()).toContain("KES 400");
  fill("Who was seen?", "chd_neema");
  fill("Visit", "cmp_18mo:m18");
  const issue = button("Issue points");
  act(() => {
    issue.click();
    issue.click();
  });
  expect(text()).toContain("KES 550");
  expect(balance("par_james")).toBe(550);
});

test("the counselling centre sees no children and must respect the 14 days", () => {
  store().staffLogin("stf_daniel");
  open("/staff/issue");
  fill("Find parent", "Amina");
  click("Amina Wanjiku");
  expect(text()).not.toContain("Zawadi");
  fill("Visit", "cmp_mh");
  expect(button("Issue points").disabled).toBe(true);
  open("/staff/audit");
  expect(text()).not.toContain("Grace Achieng");
});

test("a new parent signs up on the first screen with a sample number only", () => {
  open("/");
  click("New parent");
  fill("Phone number", "0712 345 678");
  click("Continue");
  expect(text()).toContain("0199");
  expect(text()).not.toContain("Demo code");
  fill("Phone number", "0199 000 555");
  click("Continue");
  const code = /Demo code: (\d{4})/.exec(text())![1];
  fill("One-time code", code === "1234" ? "4321" : "1234");
  click("Verify");
  expect(text()).toContain("Demo code");
  fill("One-time code", code);
  click("Verify");
  fill("Full name", "Nuru Mfano");
  click("Continue");
  fill("Date of birth", "2999-01-01");
  click("Finish");
  expect(store().data.parents).toHaveLength(19);
  const { dob } = store().data.children.find((c) => c.id === "chd_joy")!;
  fill("Date of birth", dob);
  click("Finish");
  click("Open my wallet");
  expect(text()).toContain("Nuru");
  expect(text()).toContain("KES 0");
  expect(store().data.children.slice(-1)[0]).toMatchObject({ name: "Tumaini Mfano", dob });
});

test("redeeming shows a demo code that is also in the history", () => {
  open("/app/redeem");
  click("Pharmacy");
  click("Dawa Mfano");
  fill("Amount to redeem", "100.5");
  click("Confirm redemption");
  expect(balance("par_amina")).toBe(1690);
  fill("Amount to redeem", "100");
  click("Confirm redemption");
  const { code } = store().data.redemptions.slice(-1)[0];
  expect(text()).toContain(code);
  expect(text()).toContain("Demo voucher");
  open("/app/history");
  expect(text()).toContain(code);
});

test("the bell counts new events until they are read", () => {
  open("/app");
  click("Notices, 3 new");
  expect(text()).toContain("Was due on");
  open("/app");
  button("Notices, 0 new");
});

test("the report follows the chosen child", () => {
  open("/app/report");
  fill("Choose a child", "chd_baraka");
  expect(text()).toContain("1 visit of Baraka is overdue");
  expect(text()).not.toContain("Zawadi has");
});

describe("saved data", () => {
  const redeem = () =>
    store().redeemPoints({ parentId: "par_amina", partnerId: "ptn_dawa_mfano", points: 100 });

  test("is written after a change, and an untouched demo keeps today's dates", () => {
    expect(loadData()).toBeNull();
    redeem();
    expect(walletBalance(loadData()!, "par_amina")).toBe(1590);
  });

  test("of another tab is shown and never overwritten", () => {
    redeem();
    const other = structuredClone(store().data);
    other.redemptions.push({ ...other.redemptions[0], id: "red_other", points: 500 });
    localStorage.setItem(DATA_KEY, JSON.stringify({ version: 1, data: other }));
    redeem(); // before this tab has heard of the change
    expect(balance("par_amina")).toBe(990);
  });

  test("that is broken or old is ignored", () => {
    for (const bad of ["{", "null", "[]", '{"version":0,"data":{}}', '{"version":1,"data":{"parents":[]}}']) {
      localStorage.setItem(DATA_KEY, bad);
      expect(loadData()).toBeNull();
    }
  });

  test("is gone after starting again", () => {
    redeem();
    open("/app");
    click("Start again");
    act(() => [...document.querySelectorAll("button")].filter((b) => b.textContent === "Start again").slice(-1)[0].click());
    expect(loadData()).toBeNull();
    expect(balance("par_amina")).toBe(1690);
    expect(text()).toContain("Choose who you want to be");
  });
});
