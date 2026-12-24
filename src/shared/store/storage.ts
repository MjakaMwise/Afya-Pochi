import type { DemoData } from "@/shared/types";

/**
 * Keeps the demo in this browser, so that a reload loses nothing. The families,
 * claims and vouchers are shared by all tabs. Who is signed in belongs to one
 * tab, so that a parent and a clinic can be open side by side.
 */
export const DATA_KEY = "afya-pochi-demo";
const SESSION_KEY = "afya-pochi-session";

/** Raise this when DemoData changes: older copies are then ignored. */
const VERSION = 1;

export interface Session {
  activeParentId: string;
  staffId: string | null;
}

/** Storage can be full, switched off or edited by hand. The demo then simply starts fresh. */
function read(storage: () => Storage, key: string): unknown {
  try {
    return JSON.parse(storage().getItem(key) ?? "null");
  } catch {
    return null;
  }
}

function write(storage: () => Storage, key: string, value: unknown): void {
  try {
    if (value === null) storage().removeItem(key);
    else storage().setItem(key, JSON.stringify(value));
  } catch {
    // Full or switched off. The demo still works, but forgets after a reload.
    // An older copy must go, or it would win over what is on the screen.
    try {
      storage().removeItem(key);
    } catch {
      // No storage at all.
    }
  }
}

const isDemoData = (data: Partial<DemoData> | undefined): data is DemoData =>
  typeof data?.startedOn === "string" &&
  [data.parents, data.children, data.claims, data.redemptions].every(Array.isArray) &&
  data.parents!.length > 0;

/** Null while nobody has changed anything: the sample data then follows today's date. */
export function loadData(): DemoData | null {
  const saved = read(() => localStorage, DATA_KEY) as {
    version?: number;
    data?: Partial<DemoData>;
  } | null;
  return saved?.version === VERSION && isDemoData(saved.data) ? saved.data : null;
}

export const saveData = (data: DemoData | null) =>
  write(() => localStorage, DATA_KEY, data && { version: VERSION, data });

export const loadSession = () =>
  (read(() => sessionStorage, SESSION_KEY) ?? {}) as Partial<Session>;

export const saveSession = (session: Session) =>
  write(() => sessionStorage, SESSION_KEY, session);
