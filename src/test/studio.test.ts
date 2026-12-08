import { describe, expect, it } from "vitest";
import { filterIdeas, isSafeUrl, normalizeHex, safeFileName, splitList, statusPatch, type Idea } from "@/lib/studio";

const idea = (over: Partial<Idea>): Idea => ({
  id: "1",
  organization_id: "o",
  brand_id: null,
  kind: "idea",
  title: "Untitled",
  description: null,
  niche: null,
  target_audience: null,
  product_types: [],
  tags: [],
  source_url: null,
  research_notes: null,
  season: null,
  priority: "medium",
  status: "captured",
  target_launch_date: null,
  converted_collection_id: null,
  archived_at: null,
  is_sample: false,
  created_by: null,
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
  ...over,
});

describe("hex colors", () => {
  it("normalizes short, unprefixed and lowercase codes", () => {
    expect(normalizeHex("abc")).toBe("#AABBCC");
    expect(normalizeHex("718da5")).toBe("#718DA5");
    expect(normalizeHex(" #c77968 ")).toBe("#C77968");
  });
  it("rejects anything that is not a hex color", () => {
    expect(normalizeHex("#12")).toBeNull();
    expect(normalizeHex("french blue")).toBeNull();
  });
});

describe("lists and links", () => {
  it("splits comma-separated text, trimming and dropping duplicates", () => {
    expect(splitList(" mug, Mug ,tote,, ")).toEqual(["mug", "tote"]);
  });
  it("only accepts web links", () => {
    expect(isSafeUrl("https://www.canva.com/design/x")).toBe(true);
    expect(isSafeUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeUrl("canva.com")).toBe(false);
  });
  it("keeps file names readable and path-safe", () => {
    expect(safeFileName("Pet portrait (final) v2.png")).toBe("Pet-portrait-final-v2.png");
    expect(safeFileName("../..")).not.toContain("/");
  });
});

describe("pipeline status", () => {
  it("stamps archived_at when archiving and clears it when restoring", () => {
    const now = new Date("2026-12-08T12:00:00Z");
    expect(statusPatch("archived", now)).toEqual({ status: "archived", archived_at: now.toISOString() });
    expect(statusPatch("design", now)).toEqual({ status: "design", archived_at: null });
  });
});

describe("idea filters", () => {
  const ideas = [
    idea({ id: "a", title: "Pet portrait party kit", tags: ["pets"], priority: "high", season: "Evergreen", brand_id: "b1" }),
    idea({ id: "b", title: "Coffee tasting journal", niche: "home barista", status: "research" }),
    idea({ id: "c", title: "Old idea", status: "archived" }),
  ];
  it("hides archived ideas unless the archived status is chosen", () => {
    expect(filterIdeas(ideas, {}).map((i) => i.id)).toEqual(["a", "b"]);
    expect(filterIdeas(ideas, { status: "archived" }).map((i) => i.id)).toEqual(["c"]);
  });
  it("searches title, niche and tags, and combines with filters", () => {
    expect(filterIdeas(ideas, { q: "barista" }).map((i) => i.id)).toEqual(["b"]);
    expect(filterIdeas(ideas, { q: "PETS" }).map((i) => i.id)).toEqual(["a"]);
    expect(filterIdeas(ideas, { priority: "high", tag: "pets", season: "Evergreen", brandId: "b1" }).map((i) => i.id)).toEqual(["a"]);
    expect(filterIdeas(ideas, { brandId: "b1", q: "coffee" })).toEqual([]);
  });
});
