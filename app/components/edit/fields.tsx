"use client";

import { useId } from "react";
import { FiArrowDown, FiArrowUp, FiPlus, FiTrash2 } from "react-icons/fi";
import type { Doc, Value } from "./api";
import { guessIcon, type Field } from "./schema";

/* -------------------------------- controls ------------------------------- */

interface ControlProps {
  field: Field;
  value: Value;
  onChange: (value: Value) => void;
  /** slugs for the "project" select and "projects" checkboxes */
  projects: string[];
  id?: string;
  autoFocus?: boolean;
  style?: React.CSSProperties;
}

const DEFAULT_COLOR = "#7c3aed"; // the site's accent

const monthText = (v: Value) =>
  typeof v === "number" ? `${Math.floor(v / 100)}-${String(v % 100).padStart(2, "0")}` : v ?? "";

/** The input for one field. Holds what was typed; `clean` turns it into CMS data. */
export function Control({ field, value, onChange, projects, ...rest }: ControlProps) {
  const text = { ...rest, className: "ed-input", onChange: (e: { target: { value: string } }) => onChange(e.target.value) };
  switch (field.kind) {
    case "textarea":
      return <textarea {...text} rows={4} value={value ?? ""} />;
    case "tags":
      return (
        <textarea {...text} rows={3} value={Array.isArray(value) ? value.join(", ") : value ?? ""} placeholder="Python, React, …" />
      );
    case "date":
      return <input {...text} type="date" value={String(value ?? "").slice(0, 10)} />;
    case "month":
      return <input {...text} type="month" placeholder="YYYY-MM" value={monthText(value)} />;
    case "number":
      return <input {...text} type="number" value={value ?? ""} />;
    case "color":
      return <input {...text} className="ed-color" type="color" value={value || DEFAULT_COLOR} />;
    case "checkbox":
      return <input {...rest} type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />;
    case "select":
    case "project": {
      const options = field.kind === "project" ? projects : field.options ?? [];
      return (
        <select {...text} value={value ?? ""}>
          <option value="">—</option>
          {value && !options.includes(value) && <option>{value}</option>}
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      );
    }
    case "multi":
    case "projects":
      return (
        <div className="ed-multi" id={rest.id}>
          {(field.kind === "projects" ? projects : field.options ?? []).map((o, i) => {
            const picked: string[] = value ?? [];
            return (
              <label key={o}>
                <input
                  type="checkbox"
                  autoFocus={rest.autoFocus && i === 0}
                  checked={picked.includes(o)}
                  onChange={(e) => onChange(e.target.checked ? [...picked, o] : picked.filter((p) => p !== o))}
                />
                {o}
              </label>
            );
          })}
        </div>
      );
    default:
      return <input {...text} type="text" value={value ?? ""} />;
  }
}

function LabelledField({ field, value, onChange, projects }: ControlProps) {
  const id = useId();
  if (field.kind === "group") {
    return (
      <div className="ed-stack">
        <Fields fields={field.fields!} value={value ?? {}} onChange={onChange} projects={projects} />
      </div>
    );
  }
  if (field.kind === "list") return <ListField field={field} value={value} onChange={onChange} projects={projects} />;
  return (
    <div className={field.kind === "checkbox" ? "ed-field ed-check" : "ed-field"}>
      <label htmlFor={id}>
        {field.label}
        {field.required && <span aria-hidden> *</span>}
      </label>
      <Control field={field} value={value} onChange={onChange} projects={projects} id={id} />
      {field.help && <small>{field.help}</small>}
    </div>
  );
}

export function Fields({
  fields,
  value,
  onChange,
  projects,
}: {
  fields: Field[];
  value: Doc;
  onChange: (value: Doc) => void;
  projects: string[];
}) {
  return (
    <>
      {fields.map((f) => (
        <LabelledField
          key={f.name}
          field={f}
          value={value[f.name]}
          onChange={(v) => onChange({ ...value, [f.name]: v })}
          projects={projects}
        />
      ))}
    </>
  );
}

function ListField({ field, value, onChange, projects }: ControlProps) {
  const rows: Doc[] = Array.isArray(value) ? value : [];
  const move = (from: number, to: number) => {
    const next = [...rows];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
  };
  return (
    <fieldset className="ed-list">
      <legend>{field.label}</legend>
      {rows.map((row, i) => (
        <div key={i} className="ed-row">
          <div className="ed-row-tools">
            <span>
              {field.row} {i + 1}
            </span>
            <button type="button" aria-label={`Move ${field.row} ${i + 1} up`} disabled={i === 0} onClick={() => move(i, i - 1)}>
              <FiArrowUp aria-hidden />
            </button>
            <button
              type="button"
              aria-label={`Move ${field.row} ${i + 1} down`}
              disabled={i === rows.length - 1}
              onClick={() => move(i, i + 1)}
            >
              <FiArrowDown aria-hidden />
            </button>
            <button type="button" aria-label={`Remove ${field.row} ${i + 1}`} onClick={() => onChange(rows.filter((_, k) => k !== i))}>
              <FiTrash2 aria-hidden />
            </button>
          </div>
          <Fields
            fields={field.fields!}
            value={row}
            onChange={(v) => onChange(rows.map((r, k) => (k === i ? v : r)))}
            projects={projects}
          />
        </div>
      ))}
      <button type="button" className="ed-btn" onClick={() => onChange([...rows, {}])}>
        <FiPlus aria-hidden /> Add {field.row}
      </button>
    </fieldset>
  );
}

/* --------------------------- typed text → CMS data ------------------------ */

function imageSize(src: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => reject(new Error(`No image found at ${src}`));
    img.src = src;
  });
}

/** Check one value and convert it to what the CMS stores. Throws a readable error. */
export async function clean(field: Field, value: Value): Promise<Value> {
  const fail = (why: string): never => {
    throw new Error(`${field.label}: ${why}`);
  };
  const text = typeof value === "string" ? value.trim() : value;
  const empty = text == null || text === "" || (Array.isArray(text) && !text.length);
  if (field.required && empty) fail("please fill this in.");

  switch (field.kind) {
    case "checkbox":
      return Boolean(value);
    case "multi":
    case "projects":
      return value ?? [];
    case "tags": {
      const tags = Array.isArray(value) ? value : String(value ?? "").split(/[,，、\n]/);
      return Array.from(new Set(tags.map((t) => t.trim()).filter(Boolean)));
    }
    case "group":
      return cleanAll(field.fields!, value ?? {});
    case "list":
      return Promise.all(((value as Doc[]) ?? []).map((row) => cleanRow(field, row)));
  }
  if (empty) return null;

  switch (field.kind) {
    case "date":
      // unchanged: keep the stored time; newly picked: noon, the same day in any nearby time zone
      if (/T/.test(text)) return text;
      return /^\d{4}-\d{2}-\d{2}$/.test(text) ? `${text}T12:00:00.000Z` : fail("pick a date, written as YYYY-MM-DD.");
    case "month": {
      const [, year, month] = /^(\d{4})-(\d{2})$/.exec(monthText(text)) ?? [];
      if (!year || +month < 1 || +month > 12) fail("pick a month, written as YYYY-MM.");
      return +year * 100 + +month;
    }
    case "number":
      return Number.isFinite(Number(text)) ? Number(text) : fail("must be a number.");
    case "slug":
      return /^[A-Za-z0-9]+(-[A-Za-z0-9]+)*$/.test(text) ? text : fail("use only letters, numbers and dashes.");
    case "url": {
      const url = /^[a-z][a-z0-9+.-]*:/i.test(text) ? text : `https://${text}`;
      return /^https?:\/\/[^\s/]+\.[^\s]+$/i.test(url) ? url : fail("this doesn't look like a web address.");
    }
    case "image":
      if (!/^\/(?!\/)/.test(text)) fail("must start with /, e.g. /images/projects/votive.png");
      await imageSize(text);
      return text;
    default:
      return text;
  }
}

/** Keeps properties the form doesn't show (row ids), and fills in derived ones. */
export async function cleanRow(list: Field, row: Doc): Promise<Doc> {
  const out: Doc = { ...row, ...(await cleanAll(list.fields!, row)) };
  if (list.row === "figure") Object.assign(out, await imageSize(out.src));
  if (list.row === "technology") {
    out.iconKey ||= guessIcon(out.name) ?? null;
    out.color ||= DEFAULT_COLOR;
  }
  return out;
}

export async function cleanAll(fields: Field[], value: Doc): Promise<Doc> {
  const out: Doc = {};
  for (const f of fields) {
    out[f.name] = await clean(f, value[f.name]);
    // these are whole JSON columns: store nothing rather than an empty shell
    if (f.name === "architecture" && !out[f.name].layers.length) out[f.name] = null;
    if (f.row === "figure" && !out[f.name].length) out[f.name] = null;
  }
  return out;
}
