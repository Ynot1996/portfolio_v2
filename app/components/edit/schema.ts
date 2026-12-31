// What can be edited, and with which control. Mirrors the collections in the
// portfolio-cms repo (src/collections, src/globals).

import { categories } from "../../lib/categories";
import { ICONS } from "../../lib/icons";
import type { EditType } from "../../lib/editRef";

export interface Field {
  name: string;
  label: string;
  kind:
    | "text"
    | "textarea"
    | "url"
    | "image"
    | "slug"
    | "date"
    | "month" // stored as the number YYYYMM
    | "number"
    | "color"
    | "checkbox"
    | "select"
    | "project" // select of existing project slugs
    | "projects" // any number of them
    | "multi"
    | "tags"
    | "group"
    | "list";
  options?: string[];
  required?: boolean;
  help?: string;
  /** group and list only */
  fields?: Field[];
  /** list only: name of one row */
  row?: string;
  /** Form section; fields without one are always visible. */
  section?: string;
}

const figures = (name: string, label: string): Field => ({
  name,
  label,
  kind: "list",
  row: "figure",
  section: "Figures",
  fields: [
    { name: "src", label: "Image path", kind: "image", required: true },
    { name: "alt", label: "Description for screen readers", kind: "text" },
    { name: "caption", label: "Caption", kind: "textarea" },
  ],
});

export const SCHEMA: Record<EditType, { name: string; fields: Field[] }> = {
  profile: {
    name: "profile",
    fields: [
      { name: "name", label: "Full name", kind: "text", required: true },
      { name: "shortName", label: "Display name", kind: "text", required: true },
      { name: "role", label: "Role", kind: "text" },
      { name: "intro", label: "Intro", kind: "textarea" },
      { name: "location", label: "Location", kind: "text" },
      { name: "status", label: "Status", kind: "text" },
      { name: "email", label: "Email", kind: "text" },
      { name: "github", label: "GitHub", kind: "url" },
      { name: "linkedin", label: "LinkedIn", kind: "url" },
    ],
  },
  projects: {
    name: "project",
    fields: [
      { name: "title", label: "Title", kind: "text", required: true },
      { name: "slug", label: "Page address", kind: "slug", required: true, help: "The page lives at /projects/<address>." },
      { name: "categories", label: "Types", kind: "multi", options: [...categories], required: true },
      { name: "rank", label: "Position", kind: "number", help: "1 comes first. Left empty, it goes after the numbered ones." },
      { name: "dateValue", label: "Started", kind: "month", required: true, help: "The month work began, used when visitors sort by date." },
      { name: "period", label: "Timeline text", kind: "text", help: "e.g. Mar 2026, Jun – Sep 2026, or Oct 2026 – now" },
      { name: "oneLiner", label: "Summary", kind: "textarea" },
      { name: "inShort", label: "In short", kind: "textarea", help: "What it is and who made it, in a paragraph that makes sense on its own. Search engines and AI assistants quote it." },
      { name: "searchTitle", label: "Title in search results", kind: "text", help: "What it is, in the words people search for. Follows the project's name." },
      { name: "role", label: "Role", kind: "text" },
      { name: "tags", label: "Stack", kind: "tags" },
      { name: "featured", label: "Recommended pick (star on the card)", kind: "checkbox" },
      { name: "metric", label: "Highlight", kind: "text" },
      { name: "award", label: "Award", kind: "text", help: "Also shows a “1st” badge on the card." },
      {
        name: "story",
        label: "Story",
        kind: "group",
        section: "Story",
        fields: [
          { name: "background", label: "Background", kind: "textarea" },
          { name: "challenge", label: "The challenge", kind: "textarea" },
          { name: "approach", label: "Approach", kind: "textarea", help: "Start a line with - to make a list." },
          { name: "outcome", label: "Outcome", kind: "textarea" },
        ],
      },
      { name: "repo", label: "Source code", kind: "url", section: "Links" },
      { name: "repoNote", label: "Text on the source button", kind: "text", section: "Links", help: "Left empty it says View source. Without a link, this is shown as a note." },
      { name: "live", label: "Live demo", kind: "url", section: "Links" },
      {
        name: "imagePath",
        label: "Image path",
        kind: "image",
        section: "Image",
        help: "A file in the site's public folder, e.g. /images/projects/votive.png",
      },
      { name: "imageFit", label: "Image fit", kind: "select", options: ["cover", "contain", "fill"], section: "Image" },
      {
        name: "architecture",
        label: "System design",
        kind: "group",
        section: "System design",
        fields: [
          { name: "summary", label: "Summary", kind: "textarea" },
          {
            name: "layers",
            label: "Layers",
            kind: "list",
            row: "layer",
            fields: [
              { name: "title", label: "Layer", kind: "text", required: true },
              {
                name: "nodes",
                label: "Boxes",
                kind: "list",
                row: "box",
                fields: [
                  { name: "label", label: "Box", kind: "text", required: true },
                  { name: "sub", label: "Small text", kind: "text" },
                ],
              },
            ],
          },
          {
            name: "flow",
            label: "Walk-through",
            kind: "group",
            fields: [
              { name: "title", label: "Title", kind: "text", help: "e.g. Follow one edit" },
              {
                name: "steps",
                label: "Steps",
                kind: "list",
                row: "step",
                fields: [
                  { name: "box", label: "Box it lights up", kind: "text", required: true, help: "Written exactly as on the box." },
                  { name: "text", label: "What happens", kind: "textarea", required: true },
                ],
              },
            ],
          },
          {
            name: "decisions",
            label: "Design choices",
            kind: "list",
            row: "choice",
            fields: [
              { name: "choice", label: "Choice", kind: "text", required: true },
              { name: "why", label: "Why", kind: "textarea" },
              { name: "cost", label: "What it costs", kind: "textarea" },
            ],
          },
        ],
      },
      figures("howItWorks", "How it works"),
      figures("results", "Results"),
    ],
  },
  articles: {
    name: "article",
    fields: [
      { name: "title", label: "Title", kind: "text", required: true },
      { name: "slug", label: "Page address", kind: "slug", required: true, help: "The page lives at /writing/<address>." },
      { name: "summary", label: "Summary", kind: "textarea", help: "Shown in the list and when the article is shared." },
      { name: "body", label: "Text", kind: "textarea", help: "Markdown: ## heading, **bold**, [link](https://…), - list" },
      { name: "project", label: "About project", kind: "project" },
      { name: "publishedOn", label: "Date", kind: "date", help: "Left empty, it is set when you publish." },
      { name: "published", label: "Published (visible to everyone)", kind: "checkbox" },
    ],
  },
  "tech-stacks": {
    name: "group",
    fields: [
      { name: "category", label: "Group name", kind: "text", required: true },
      { name: "order", label: "Position", kind: "number", help: "Lowest number first." },
      {
        name: "items",
        label: "Technologies",
        kind: "list",
        row: "technology",
        fields: [
          { name: "name", label: "Name", kind: "text", required: true },
          {
            name: "iconKey",
            label: "Icon",
            kind: "select",
            options: Object.keys(ICONS),
            help: "Left empty, a matching icon is used if there is one, otherwise the first two letters.",
          },
          { name: "color", label: "Icon colour", kind: "color" },
        ],
      },
    ],
  },
  milestones: {
    name: "milestone",
    fields: [
      { name: "title", label: "Title", kind: "text", required: true },
      { name: "org", label: "Organisation", kind: "text" },
      { name: "period", label: "Dates", kind: "text", help: "e.g. Jan – Apr 2026" },
      {
        name: "phase",
        label: "Chapter",
        kind: "select",
        options: ["Finance & economics", "Foundation", "Birmingham", "London"],
        required: true,
      },
      {
        name: "kind",
        label: "Kind",
        kind: "select",
        options: ["education", "work", "project", "award", "milestone"],
        required: true,
      },
      { name: "slug", label: "Links to project", kind: "project" },
      { name: "order", label: "Position", kind: "number", help: "Oldest first, within its chapter." },
    ],
  },
  services: {
    name: "service",
    fields: [
      { name: "title", label: "Title", kind: "text", required: true },
      { name: "blurb", label: "Summary", kind: "textarea" },
      { name: "included", label: "What the client gets", kind: "textarea", help: "Start a line with - to make a list." },
      { name: "startingPrice", label: "Price", kind: "text", help: "e.g. from £500. Left empty, no price is shown." },
      { name: "tags", label: "Built with", kind: "tags" },
      { name: "projects", label: "Projects that show it", kind: "projects" },
      { name: "order", label: "Position", kind: "number", help: "Lowest number first." },
      {
        name: "available",
        label: "On offer",
        kind: "checkbox",
        help: "Untick to take it off the page; tick it again in Admin. With none on offer, the whole page goes.",
      },
    ],
  },
};

const isRowKey = (segment: string) => /^(\d+|#.+)$/.test(segment);

/** The field a path like "architecture.layers.0.title" ends at. */
export function fieldAt(type: EditType, path: string): Field {
  let field: Field | undefined;
  let fields: Field[] | undefined = SCHEMA[type].fields;
  for (const segment of path.split(".")) {
    if (isRowKey(segment)) continue;
    field = fields?.find((f) => f.name === segment);
    fields = field?.fields;
  }
  if (!field) throw new Error(`No editable field at ${type} ${path}`);
  return field;
}

/** The registered icon whose name matches a technology, e.g. "Docker" → SiDocker. */
export function guessIcon(name: string): string | undefined {
  const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const want = plain(name);
  return Object.keys(ICONS).find((k) => plain(k.replace(/^(Si|Fa|Tb|Vsc)/, "")) === want);
}
