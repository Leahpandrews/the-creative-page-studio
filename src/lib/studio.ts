import type { Enums, Tables } from "@/integrations/supabase/types";

export type PipelineStatus = Enums<"pipeline_status">;
export type Idea = Tables<"ideas">;
export type Collection = Tables<"collections">;
export type Brand = Tables<"brands">;
export type Brief = Tables<"collection_briefs">;
export type Asset = Tables<"assets">;
export type Task = Tables<"tasks">;
export type Deliverable = Tables<"deliverables">;
export type Swatch = { name: string; hex: string };

export const PIPELINE: { value: PipelineStatus; label: string }[] = [
  { value: "captured", label: "Captured" },
  { value: "research", label: "Research" },
  { value: "planning", label: "Planning" },
  { value: "design", label: "Design" },
  { value: "qa", label: "QA" },
  { value: "listing_prep", label: "Listing prep" },
  { value: "published", label: "Published" },
  { value: "archived", label: "Archived" },
];

export const statusLabel = (s: PipelineStatus) => PIPELINE.find((p) => p.value === s)?.label ?? s;

export const PRIORITIES = ["low", "medium", "high"] as const;
export type Priority = (typeof PRIORITIES)[number];

export const SEASONS = ["Evergreen", "Spring", "Summer", "Fall", "Winter", "Holiday", "Valentine's", "Back to school"];

const HEX = /^#[0-9a-fA-F]{6}$/;
/** Normalizes user-entered hex like "abc", "#AbC" or "aabbcc" to "#AABBCC"; null when invalid. */
export function normalizeHex(input: string): string | null {
  let v = input.trim();
  if (!v.startsWith("#")) v = `#${v}`;
  if (/^#[0-9a-fA-F]{3}$/.test(v)) {
    v = `#${v[1]}${v[1]}${v[2]}${v[2]}${v[3]}${v[3]}`;
  }
  return HEX.test(v) ? v.toUpperCase() : null;
}

export function parseSwatches(value: unknown): Swatch[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((v) => {
    if (v && typeof v === "object" && "hex" in v && typeof v.hex === "string") {
      const name = "name" in v && typeof v.name === "string" ? v.name : "";
      return [{ name, hex: v.hex }];
    }
    return [];
  });
}

/** Comma-separated text to a clean, de-duplicated list. */
export function splitList(text: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of text.split(",")) {
    const t = part.trim();
    if (t && !seen.has(t.toLowerCase())) {
      seen.add(t.toLowerCase());
      out.push(t);
    }
  }
  return out;
}

export function isSafeUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

export function errorMessage(e: unknown): string {
  if (e && typeof e === "object" && "message" in e && typeof e.message === "string") return e.message;
  return "Something went wrong.";
}
