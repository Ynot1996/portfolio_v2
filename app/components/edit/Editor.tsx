"use client";

// The owner's editor: click any outlined text to change it where it stands, or
// use the buttons next to projects, technologies and milestones. Loaded by
// EditLoader (bridge.tsx) only on a browser that has logged in at /edit.

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { FiBarChart2, FiEdit2, FiFileText, FiLogIn, FiLogOut, FiPlus, FiSettings, FiTrash2, FiX } from "react-icons/fi";
import type { EditType } from "../../lib/editRef";
import * as api from "./api";
import { EDITOR_FLAG, setSlotRenderer, type SlotProps } from "./bridge";
import { clean, cleanAll, cleanRow, Control, Fields } from "./fields";
import LoginForm from "./LoginForm";
import { fieldAt, SCHEMA, type Field } from "./schema";
import { EDITOR_CSS } from "./styles";

type Doc = api.Doc;

/* ----------------------- documents, kept for quick opening ---------------- */

let cache = new Map<string, Doc>();

async function getDoc(type: EditType, id: number): Promise<Doc> {
  const key = `${type}:${id}`;
  const doc = cache.get(key) ?? (await api.readDoc(type, id));
  cache.set(key, doc);
  return doc;
}

async function warmCache() {
  const next = new Map<string, Doc>();
  cache = next;
  const types: EditType[] = ["projects", "articles", "tech-stacks", "milestones", "services"];
  await Promise.all(
    types.map(async (type) => (await api.listDocs(type)).forEach((d) => next.set(`${type}:${d.id}`, d)))
  ).catch(() => {}); // only a speed-up: documents are read when opened
}

const cached = (type: EditType) =>
  Array.from(cache.entries())
    .filter(([key]) => key.startsWith(`${type}:`))
    .map(([, doc]) => doc);

/* ----------------------- buttons placed around the page ------------------- */

type FormTarget = { mode: "add" | "edit"; type: EditType; id?: number; path?: string; label: string };
type DeleteTarget = { type: EditType; id: number; path?: string; label: string };

// set by the mounted Editor, called by the slots all over the page
let openForm: (target: FormTarget) => void = () => {};
let askDelete: (target: DeleteTarget) => void = () => {};

const CHANGED = "editor-changed"; // window event: something was saved

function Drafts() {
  const [drafts, setDrafts] = useState<Doc[]>([]);
  useEffect(() => {
    const load = () =>
      api.listDocs("articles").then((all) => setDrafts(all.filter((a) => !a.published)), () => {});
    load();
    window.addEventListener(CHANGED, load);
    return () => window.removeEventListener(CHANGED, load);
  }, []);
  if (!drafts.length) return null;
  return (
    <div className="ed-drafts">
      <strong>Drafts, only visible to you</strong>
      {drafts.map((d) => (
        <a key={d.id} href={`/drafts/${d.id}`}>
          {d.title}
        </a>
      ))}
    </div>
  );
}

function Slot({ action, type, id, path, label, compact }: SlotProps) {
  if (action === "drafts") return <Drafts />;
  const on = (run: () => void) => (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    run();
  };
  if (action === "add") {
    return (
      <span className="ed-slot">
        <button type="button" className="ed-btn" onClick={on(() => openForm({ mode: "add", type, id, path, label }))}>
          <FiPlus aria-hidden /> {label}
        </button>
      </span>
    );
  }
  const edit = on(() => openForm({ mode: "edit", type, id, path, label }));
  return (
    <span className={compact ? "ed-slot ed-compact" : "ed-slot"}>
      <button type="button" className="ed-btn" aria-label={`Edit details of ${label}`} onClick={edit}>
        <FiEdit2 aria-hidden /> {!compact && (action === "edit" ? label : "Details")}
      </button>
      {action === "item" && (
        <button type="button" className="ed-btn" aria-label={`Delete ${label}`} onClick={on(() => askDelete({ type, id: id!, path, label }))}>
          <FiTrash2 aria-hidden /> {!compact && "Delete"}
        </button>
      )}
    </span>
  );
}

/* ---------------------------------- shell --------------------------------- */

type InlineTarget = { type: EditType; id: number; path: string; el: HTMLElement };
type Toast = { text: string; href?: string };

const storedMode = () => localStorage.getItem(EDITOR_FLAG) !== "off";

export default function Editor() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<Doc | null>();
  const [wanted, setWanted] = useState(storedMode);
  const [loginOpen, setLoginOpen] = useState(false);
  const [inline, setInline] = useState<InlineTarget | null>(null);
  const [form, setForm] = useState<FormTarget | null>(null);
  const [removing, setRemoving] = useState<DeleteTarget | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const editing = Boolean(user) && wanted;

  useEffect(() => {
    api.currentUser().then(
      (found) => {
        setUser(found);
        // extends the login, and marks this browser as the owner's (lib/owner.ts)
        if (found) api.keepAlive().catch(() => {});
      },
      () => setUser(null)
    );
  }, []);

  // edit mode on: outlines, slots, and clicks that open the field
  useEffect(() => {
    if (!editing) return;
    warmCache();
    document.documentElement.dataset.editing = "";
    openForm = setForm;
    askDelete = setRemoving;
    setSlotRenderer(Slot);

    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || !(e.target instanceof Element)) return;
      const el = e.target.closest<HTMLElement>("[data-edit]");
      if (!el) return;
      e.preventDefault();
      e.stopPropagation();
      const [type, id, path] = el.dataset.edit!.split(":");
      setInline({ type: type as EditType, id: Number(id), path, el });
    };
    window.addEventListener("click", onClick, true);

    // back from another tab (maybe /admin): show the latest
    const onVisible = () => {
      if (document.visibilityState !== "visible") return;
      warmCache();
      router.refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    const alive = setInterval(() => api.keepAlive().catch(() => {}), 20 * 60 * 1000);

    return () => {
      delete document.documentElement.dataset.editing;
      setSlotRenderer(null);
      window.removeEventListener("click", onClick, true);
      document.removeEventListener("visibilitychange", onVisible);
      clearInterval(alive);
      setInline(null);
    };
  }, [editing, router]);

  useEffect(() => setInline(null), [pathname]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), toast.href ? 10000 : 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const changed = useCallback(
    (message: Toast, goTo?: string) => {
      setToast(message);
      warmCache();
      window.dispatchEvent(new Event(CHANGED));
      if (goTo) router.replace(goTo);
      router.refresh();
      // the cleared cache can take a moment to reach every Vercel region
      setTimeout(() => router.refresh(), 1500);
    },
    [router]
  );

  const needLogin = useCallback(() => setLoginOpen(true), []);

  const setMode = (on: boolean) => {
    localStorage.setItem(EDITOR_FLAG, on ? "on" : "off");
    setWanted(on);
  };

  const leave = async () => {
    await api.logout().catch(() => {});
    localStorage.removeItem(EDITOR_FLAG);
    window.location.reload();
  };

  if (user === undefined) return null;

  return (
    <>
      <style>{EDITOR_CSS}</style>

      <div className="ed-bar" role="toolbar" aria-label="Site editor">
        {user ? (
          <>
            <button
              type="button"
              aria-pressed={editing}
              title={editing ? "Turn editing off to see the page as visitors do" : "Turn editing on to change text on the page"}
              onClick={() => setMode(!wanted)}
            >
              <FiEdit2 aria-hidden /> {editing ? "Editing" : "Edit"}
            </button>
            <a href="/writing" title="Articles and drafts">
              <FiFileText aria-hidden /> Writing
            </a>
            <a href="/dashboard" title="Visits and GitHub numbers">
              <FiBarChart2 aria-hidden /> Dashboard
            </a>
            <a href="/admin" target="_blank" rel="noopener" title="All content as forms and lists (opens a new tab)">
              <FiSettings aria-hidden /> Admin
            </a>
            <button type="button" title="Log out and hide this bar" onClick={leave}>
              <FiLogOut aria-hidden /> Log out
            </button>
          </>
        ) : (
          <>
            <button type="button" onClick={needLogin}>
              <FiLogIn aria-hidden /> Log in
            </button>
            <button type="button" onClick={leave}>
              <FiX aria-hidden /> Hide
            </button>
          </>
        )}
      </div>

      {toast && (
        <div className="ed-toast" role="status">
          {toast.text}
          {toast.href && <a href={toast.href}>Open page</a>}
        </div>
      )}

      {inline && (
        <InlineEditor
          key={`${inline.type}:${inline.id}:${inline.path}`}
          target={inline}
          onClose={() => setInline(null)}
          onSaved={() => changed({ text: "Saved. The site is updated." })}
          onLogin={needLogin}
        />
      )}
      {form && (
        <FormDialog target={form} pathname={pathname} onClose={() => setForm(null)} onSaved={changed} onLogin={needLogin} />
      )}
      {removing && (
        <DeleteDialog target={removing} pathname={pathname} onClose={() => setRemoving(null)} onSaved={changed} onLogin={needLogin} />
      )}
      {loginOpen && (
        <Dialog className="ed-dialog ed-small" label="Log in" onCancel={() => setLoginOpen(false)}>
          <h2>Log in to edit</h2>
          <p>Use your CMS admin account. Anything you were typing is still there.</p>
          <LoginForm
            onDone={() => {
              setLoginOpen(false);
              api.currentUser().then(setUser, () => {});
            }}
          />
        </Dialog>
      )}
    </>
  );
}

/* --------------------------------- helpers -------------------------------- */

/** Runs a save: busy state, readable error, and the login dialog when expired. */
function useSave(onLogin: () => void) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await work();
    } catch (e) {
      setError((e as Error).message);
      cache.clear(); // reopening reads the latest version
      if (e instanceof api.LoginNeeded) onLogin();
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, run };
}

function Dialog({
  className,
  label,
  onCancel,
  children,
}: {
  className: string;
  label: string;
  onCancel: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    if (!dialog.open) dialog.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={className}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault(); // Escape: let the owner decide about unsaved text
        onCancel();
      }}
    >
      {children}
    </dialog>
  );
}

/* ---------------------------- editing in place ---------------------------- */

const COPIED = ["fontFamily", "fontSize", "fontWeight", "fontStyle", "lineHeight", "letterSpacing"] as const;

function InlineEditor({
  target,
  onClose,
  onSaved,
  onLogin,
}: {
  target: InlineTarget;
  onClose: () => void;
  onSaved: () => void;
  onLogin: () => void;
}) {
  const { type, id, path, el } = target;
  const field = fieldAt(type, path);
  const box = useRef<HTMLFormElement>(null);
  const [before, setBefore] = useState<{ value: api.Value } | null>(null);
  const [value, setValue] = useState<api.Value>();
  const { busy, error, run } = useSave(onLogin);
  const isText = !["multi", "tags"].includes(field.kind);

  useEffect(() => {
    let live = true;
    run(async () => {
      const current = api.valueAt(await getDoc(type, id), path);
      if (!live) return;
      setBefore({ value: current });
      setValue(current);
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per target (keyed)
  }, []);

  // continue typing at the end of the text
  useEffect(() => {
    const input = before && box.current?.querySelector<HTMLTextAreaElement | HTMLInputElement>("textarea, input[type=text]");
    input?.setSelectionRange(input.value.length, input.value.length);
  }, [before]);

  // sit on top of the text being edited, but always fully on screen
  useLayoutEffect(() => {
    const place = () => {
      const form = box.current;
      if (!form) return;
      const at = el.getBoundingClientRect();
      const width = Math.min(Math.max(at.width + 36, 320), window.innerWidth - 16);
      form.style.width = `${width}px`;
      const input = form.querySelector<HTMLElement>("textarea.ed-input");
      if (input) {
        input.style.height = "auto";
        input.style.height = `${input.scrollHeight + 2}px`;
      }
      const clamp = (v: number, max: number) => Math.max(8, Math.min(v, max - 8));
      form.style.left = `${clamp(at.left - 18, window.innerWidth - width)}px`;
      form.style.top = `${clamp(at.top - 16, window.innerHeight - form.offsetHeight)}px`;
    };
    place();
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [el, value, before, error]);

  const save = () =>
    run(async () => {
      const next = await clean(field, value);
      await api.updateAt(type, id, path, before!.value, () => next);
      onClose();
      onSaved();
    });

  const look = getComputedStyle(el);
  const style = isText ? Object.fromEntries(COPIED.map((k) => [k, look[k]])) : undefined;

  return (
    <form
      ref={box}
      className="ed-pop"
      aria-label={`Edit ${field.label}`}
      onSubmit={(e) => {
        e.preventDefault();
        if (before && !busy) save();
      }}
      onKeyDown={(e) => {
        // Enter while composing (Chinese input) picks a word; it must not save
        if (e.nativeEvent.isComposing || e.keyCode === 229) return;
        if (e.key === "Escape") onClose();
        if (e.key === "Enter" && e.target instanceof HTMLTextAreaElement && (e.metaKey || e.ctrlKey)) {
          e.preventDefault();
          box.current?.requestSubmit();
        }
      }}
    >
      {before && <Control field={field} value={value} onChange={setValue} projects={[]} autoFocus style={style} />}
      {error && (
        <p className="ed-error" role="alert">
          {error}
        </p>
      )}
      <footer>
        <span>{before || error ? field.label : "Loading…"}</span>
        <button type="button" className="ed-btn" onClick={onClose}>
          Cancel
        </button>
        <button className="ed-btn ed-primary" disabled={busy || !before}>
          {busy && before ? "Saving…" : "Save"}
        </button>
      </footer>
    </form>
  );
}

/* ------------------------------- whole items ------------------------------ */

// types whose items have a page of their own
const pageRoot: Partial<Record<EditType, string>> = { projects: "/projects", articles: "/writing" };

const slugify = (title: string) =>
  title
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

function newItem(type: EditType): Doc {
  const now = new Date();
  const nextOrder = Math.max(-1, ...cached(type).map((d) => d.order ?? 0)) + 1;
  if (type === "projects") return { dateValue: now.getFullYear() * 100 + now.getMonth() + 1, imageFit: "cover" };
  if (type === "milestones") return { order: nextOrder, phase: "London", kind: "milestone" };
  if (type === "articles") return {};
  if (type === "services") return { order: nextOrder, available: true };
  return { order: nextOrder };
}

interface DialogProps<T> {
  target: T;
  pathname: string;
  onClose: () => void;
  onSaved: (toast: Toast, goTo?: string) => void;
  onLogin: () => void;
}

function FormDialog({ target, pathname, onClose, onSaved, onLogin }: DialogProps<FormTarget>) {
  const { mode, type, id, path, label } = target;
  // a row inside a document (a technology), or the document itself
  const list: Field | null = path ? fieldAt(type, path) : null;
  const fields = list ? list.fields! : SCHEMA[type].fields;
  const adding = mode === "add";

  const [before, setBefore] = useState<Doc | null>(null);
  const [value, setValue] = useState<Doc>({});
  const [slugTyped, setSlugTyped] = useState(false);
  const [discard, setDiscard] = useState(false);
  const { busy, error, run } = useSave(onLogin);
  const dirty = before !== null && JSON.stringify(before) !== JSON.stringify(value);

  const load = () =>
    run(async () => {
      const start = adding ? (list ? {} : newItem(type)) : path ? api.valueAt(await getDoc(type, id!), path) : await getDoc(type, id!);
      if (!start) throw new Error("This no longer exists. Reload the page.");
      setBefore(start);
      setValue(start);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps -- once per dialog
  useEffect(() => void load(), []);

  const body = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (before) body.current?.querySelector<HTMLElement>("input, textarea")?.focus();
  }, [before]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const change = (next: Doc) => {
    if (adding && pageRoot[type]) {
      if (next.slug !== value.slug) setSlugTyped(true);
      else if (!slugTyped) next = { ...next, slug: slugify(next.title ?? "") };
    }
    setValue(next);
  };

  const save = () =>
    run(async () => {
      if (list) {
        const row = await cleanRow(list, value);
        if (adding) {
          const rows = api.valueAt(await api.readDoc(type, id!), path!) ?? [];
          await api.updateAt(type, id!, path!, rows, () => [...rows, row]);
        } else {
          await api.updateAt(type, id!, path!, before, () => row);
        }
      } else {
        const data = await cleanAll(fields, value);
        if (adding) {
          // the milestone's year isn't shown on the site; keep it filled for other frontends
          if (type === "milestones") data.year = /\d{4}/.exec(data.period ?? "")?.[0] ?? null;
          const { doc } = await api.createDoc(type, data);
          const draft = type === "articles" && !doc.published;
          onClose();
          onSaved({ text: "Added.", href: draft ? `/drafts/${doc.id}` : pageRoot[type] && `${pageRoot[type]}/${data.slug}` });
          return;
        }
        await api.updateForm(type, id!, before!, data);
        if (pageRoot[type] && data.slug !== before!.slug && pathname === `${pageRoot[type]}/${before!.slug}`) {
          onClose();
          onSaved({ text: "Saved. The page has a new address." }, `${pageRoot[type]}/${data.slug}`);
          return;
        }
        if (type === "articles" && Boolean(data.published) !== Boolean(before!.published)) {
          onClose();
          if (data.published) onSaved({ text: "Published.", href: `/writing/${data.slug}` });
          else onSaved({ text: "Unpublished. It is a draft again." }, `/drafts/${id}`);
          return;
        }
      }
      onClose();
      onSaved({ text: adding ? "Added." : "Saved. The site is updated." });
    });

  const cancel = () => (dirty && !discard ? setDiscard(true) : onClose());
  const sections = Array.from(new Set(fields.map((f) => f.section).filter((s): s is string => Boolean(s))));
  const projects = cached("projects").map((p) => p.slug as string);
  const props = { value, onChange: change, projects };
  const title = adding ? label : `Edit ${list ? list.row : SCHEMA[type].name}`;

  return (
    <Dialog className="ed-dialog ed-form" label={title} onCancel={cancel}>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (before && !busy) save();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.nativeEvent.isComposing || e.keyCode === 229)) e.preventDefault();
        }}
      >
        <header>
          <h2>{title}</h2>
        </header>
        <div className="ed-body" ref={body}>
          {before ? (
            <>
              <Fields fields={fields.filter((f) => !f.section)} {...props} />
              {sections.map((s) => (
                <details key={s}>
                  <summary>{s}</summary>
                  <div className="ed-stack">
                    <Fields fields={fields.filter((f) => f.section === s)} {...props} />
                  </div>
                </details>
              ))}
            </>
          ) : (
            !error && "Loading…"
          )}
        </div>
        <footer>
          {error && (
            <p className="ed-error" role="alert">
              {error}
            </p>
          )}
          {discard ? (
            <div className="ed-actions">
              <span style={{ marginRight: "auto", fontSize: 14 }}>Discard your changes?</span>
              <button type="button" className="ed-btn" onClick={() => setDiscard(false)}>
                Keep editing
              </button>
              <button type="button" className="ed-btn ed-danger" onClick={onClose}>
                Discard
              </button>
            </div>
          ) : (
            <div className="ed-actions">
              <button type="button" className="ed-btn" onClick={cancel}>
                Cancel
              </button>
              <button className="ed-btn ed-primary" disabled={busy || !before}>
                {busy && before ? "Saving…" : adding ? "Add to site" : "Save"}
              </button>
            </div>
          )}
        </footer>
      </form>
    </Dialog>
  );
}

function DeleteDialog({ target, pathname, onClose, onSaved, onLogin }: DialogProps<DeleteTarget>) {
  const { type, id, path, label } = target;
  const { busy, error, run } = useSave(onLogin);

  const remove = () =>
    run(async () => {
      let goTo: string | undefined;
      if (path) {
        const row = api.valueAt(await api.readDoc(type, id), path);
        if (row) await api.updateAt(type, id, path, row, () => undefined);
      } else {
        const doc = await getDoc(type, id);
        await api.deleteDoc(type, id);
        const root = pageRoot[type];
        if (root && [`${root}/${doc.slug}`, `/drafts/${id}`].includes(pathname)) goTo = root;
      }
      onClose();
      onSaved({ text: `Deleted “${label}”.` }, goTo);
    });

  return (
    <Dialog className="ed-dialog ed-small" label="Delete" onCancel={onClose}>
      <h2>Delete “{label}”?</h2>
      <p>
        {type === "tech-stacks" && !path && "The technologies in this group go with it. "}
        This removes it from the site and the CMS, and can’t be undone.
      </p>
      {error && (
        <p className="ed-error" role="alert">
          {error}
        </p>
      )}
      <div className="ed-actions">
        <button type="button" className="ed-btn" autoFocus onClick={onClose}>
          Cancel
        </button>
        <button type="button" className="ed-btn ed-danger" disabled={busy} onClick={remove}>
          {busy ? "Deleting…" : "Delete"}
        </button>
      </div>
    </Dialog>
  );
}
