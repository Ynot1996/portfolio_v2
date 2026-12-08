"use client";

// The only editing code visitors download. Both pieces render nothing until the
// owner has logged in at /edit on this browser; then the real editor is fetched
// as a separate chunk and plugs itself in here.

import { useEffect, useState, useSyncExternalStore, type ComponentType } from "react";
import type { EditType } from "../../lib/editRef";

/** localStorage key: set by logging in at /edit, removed by logging out. */
export const EDITOR_FLAG = "portfolio-editor";

export interface SlotProps {
  /** add = create something; edit = open the form; item = edit + delete; drafts = list unpublished articles */
  action: "add" | "edit" | "item" | "drafts";
  type: EditType;
  id?: number;
  /** points at a row inside the document, e.g. a technology in its group */
  path?: string;
  label: string;
  compact?: boolean;
}

let renderer: ComponentType<SlotProps> | null = null;
const listeners = new Set<() => void>();

export function setSlotRenderer(next: ComponentType<SlotProps> | null) {
  renderer = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** A place where the editor puts its add / edit / delete buttons. */
export function EditSlot(props: SlotProps) {
  const Renderer = useSyncExternalStore(subscribe, () => renderer, () => null);
  // content without an id is the data.ts fallback, which can't be edited
  const needsId = (props.action !== "add" && props.action !== "drafts") || props.path !== undefined;
  if (!Renderer || (needsId && props.id === undefined)) return null;
  return <Renderer {...props} />;
}

export function EditLoader() {
  const [Editor, setEditor] = useState<ComponentType | null>(null);
  useEffect(() => {
    let flagged = false;
    try {
      flagged = localStorage.getItem(EDITOR_FLAG) !== null;
    } catch {
      // storage blocked: behave like any visitor
    }
    if (flagged) import("./Editor").then((m) => setEditor(() => m.default)).catch(() => {});
  }, []);
  return Editor ? <Editor /> : null;
}
