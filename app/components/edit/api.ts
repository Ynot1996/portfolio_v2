// Talks to the CMS REST API on this site's own origin (proxied, so the CMS login
// cookie applies). The CMS decides who may write; nothing here grants access.

import type { EditType } from "../../lib/editRef";

export type Value = any; // eslint-disable-line @typescript-eslint/no-explicit-any -- CMS JSON
export type Doc = Record<string, Value>;

export class LoginNeeded extends Error {
  constructor() {
    super("Your login has expired. Log in again, then save.");
  }
}

async function call(method: string, path: string, body?: unknown): Promise<Value> {
  let res: Response;
  try {
    res = await fetch(`/api/${path}`, {
      method,
      credentials: "same-origin",
      cache: "no-store",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error("No connection. Nothing was saved.");
  }
  const json = await res.json().catch(() => null);
  if (res.ok) return json;
  if ((res.status === 401 || res.status === 403) && path !== "users/login") throw new LoginNeeded();
  const error = json?.errors?.[0];
  const details = error?.data?.errors?.map((e: Doc) => `${e.label ?? e.path}: ${e.message}`).join(" ");
  throw new Error(details || error?.message || `The CMS answered with an error (${res.status}).`);
}

/* -------------------------------- session -------------------------------- */

export const currentUser = async (): Promise<Doc | null> => (await call("GET", "users/me"))?.user ?? null;
export const login = (email: string, password: string) => call("POST", "users/login", { email, password });
export const logout = () => call("POST", "users/logout");
export const keepAlive = () => call("POST", "users/refresh-token");

/* ------------------------------- documents ------------------------------- */

const docPath = (type: EditType, id: number) => (type === "profile" ? "globals/profile" : `${type}/${id}`);

export const readDoc = (type: EditType, id: number): Promise<Doc> => call("GET", `${docPath(type, id)}?depth=0`);

export const listDocs = async (type: EditType): Promise<Doc[]> =>
  (await call("GET", `${type}?depth=0&limit=200`)).docs;

export const createDoc = (type: EditType, data: Doc) => call("POST", `${type}?depth=0`, data);

export const deleteDoc = (type: EditType, id: number) => call("DELETE", docPath(type, id));

const updateDoc = (type: EditType, id: number, data: Doc) =>
  call(type === "profile" ? "POST" : "PATCH", `${docPath(type, id)}?depth=0`, data);

/* ---------------------------------- paths --------------------------------- */
// "story.background", "architecture.layers.0.title", "items.#<row id>.name"

const keyIn = (parent: Value, segment: string): string | number =>
  segment.startsWith("#") ? (parent as Doc[]).findIndex((row) => row.id === segment.slice(1)) : segment;

export const valueAt = (doc: Doc, path: string): Value =>
  path.split(".").reduce((v: Value, segment) => (v == null ? undefined : v[keyIn(v, segment)]), doc);

const same = (a: Value, b: Value) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

const CONFLICT = "This was changed somewhere else in the meantime. Close this and open it again to see the latest.";

/**
 * Change one value inside a document. Reads the document again first, so other
 * parts edited elsewhere survive, and refuses if this very value was changed.
 */
export async function updateAt(
  type: EditType,
  id: number,
  path: string,
  before: Value,
  change: (current: Value) => Value
) {
  const doc = await readDoc(type, id);
  const current = valueAt(doc, path);
  if (!same(current, before)) throw new Error(CONFLICT);

  const segments = path.split(".");
  const top = segments[0];
  const last = segments.pop()!;
  const parent = segments.length ? valueAt(doc, segments.join(".")) : doc;
  if (parent == null) throw new Error(CONFLICT);
  const next = change(current);
  const key = keyIn(parent, last);
  if (next === undefined && Array.isArray(parent)) parent.splice(Number(key), 1);
  else parent[key] = next;
  return updateDoc(type, id, { [top]: doc[top] });
}

/** Save a whole form: only the fields that changed, if nobody else saved since. */
export async function updateForm(type: EditType, id: number, before: Doc, after: Doc) {
  const changed = Object.keys(after).filter((k) => !same(before[k], after[k]));
  if (!changed.length) return;
  const latest = await readDoc(type, id);
  if (changed.some((k) => !same(latest[k], before[k]))) throw new Error(CONFLICT);
  return updateDoc(type, id, Object.fromEntries(changed.map((k) => [k, after[k]])));
}
