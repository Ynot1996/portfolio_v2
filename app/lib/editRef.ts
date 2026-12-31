// Marks where a piece of CMS content appears on the page, so the owner's editor
// (app/components/edit) knows what to open when that text is clicked.
// A ref reads "type:id:path", e.g. "projects:12:story.background".

export type EditType = "profile" | "projects" | "articles" | "tech-stacks" | "milestones" | "services";

/** Spread onto the element showing the field. No id (fallback content) = not editable. */
export function editAttr(
  type: EditType,
  id: number | undefined,
  path: string
): { "data-edit"?: string } {
  return id === undefined ? {} : { "data-edit": `${type}:${id}:${path}` };
}
