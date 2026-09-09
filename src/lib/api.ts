export const API_BASE =
  (import.meta.env['VITE_API_BASE_URL'] as string | undefined)?.replace(/\/$/, "") ||
  "http://127.0.0.1:8000";

export const SUBJECTS = ["DSP", "DMS", "DTE", "SML", "DST"] as const;

export class NotFoundError extends Error {}

export async function apiGet<T>(path: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`);
  } catch {
    throw new Error(`Could not reach the results server at ${API_BASE}`);
  }
  if (res.status === 404) throw new NotFoundError("Not found");
  if (!res.ok) throw new Error(`Request failed (${res.status}) for ${path}`);
  return (await res.json()) as T;
}

/** Case/underscore-insensitive field lookup so slight backend naming differences still work. */
const norm = (s: string) => s.toLowerCase().replace(/[\s_-]/g, "");

export function pick(obj: unknown, ...names: string[]): unknown {
  if (!obj || typeof obj !== "object") return undefined;
  const entries = Object.entries(obj as Record<string, unknown>);
  for (const name of names) {
    const hit = entries.find(([k]) => norm(k) === norm(name));
    if (hit && hit[1] !== null && hit[1] !== undefined) return hit[1];
  }
  return undefined;
}

export function num(value: unknown, fallback = 0): number {
  const n = typeof value === "string" ? Number(value) : value;
  return typeof n === "number" && Number.isFinite(n) ? n : fallback;
}

export function str(value: unknown): string {
  return value === null || value === undefined || value === "" ? "—" : String(value);
}

export function pickNum(obj: unknown, ...names: string[]): number {
  return num(pick(obj, ...names));
}

export const fmt = (n: number, digits = 1) =>
  Number.isFinite(n) ? n.toFixed(digits).replace(/\.0$/, "") : "—";

export type StudentRow = Record<string, unknown>;

export function studentName(s: StudentRow) {
  return str(pick(s, "name", "student_name", "Name"));
}
export function studentPct(s: StudentRow) {
  return pickNum(s, "percentage", "Percentage", "percent");
}
export function studentRoll(s: StudentRow) {
  return str(pick(s, "roll_no", "rollno", "roll_number", "Roll_No"));
}
