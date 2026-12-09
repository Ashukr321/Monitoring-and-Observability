import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CONTENT_ROOT,
  IGNORED_IMAGES,
  assetUrl,
  getAllDocs,
  getAssets,
  getCategories,
  getDoc,
  slugify,
} from "@/lib/content";

const docs = getAllDocs();

function repoImages(rel = ""): string[] {
  return fs.readdirSync(path.join(CONTENT_ROOT, rel), { withFileTypes: true }).flatMap((e) => {
    if (e.name.startsWith(".") || e.name === "node_modules" || (!rel && e.name === "website")) return [];
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) return repoImages(r);
    return /\.(svg|png|jpe?g|webp|gif)$/i.test(e.name) ? [r] : [];
  });
}

describe("content loader", () => {
  it("finds docs and categories", () => {
    expect(docs.length).toBeGreaterThan(0);
    expect(getCategories().length).toBeGreaterThan(0);
  });

  it("gives every doc a unique, URL-safe slug and a title", () => {
    const slugs = docs.map((d) => d.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const d of docs) {
      expect(d.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/);
      expect(d.title.trim()).not.toBe("");
    }
  });

  it("maps a README to its folder URL and returns undefined for a missing doc", () => {
    for (const d of docs.filter((d) => d.source && /(^|\/)readme\.md$/i.test(d.source) && d.dir)) {
      expect(d.slug.split("/").at(-1)).toBe(slugify(d.dir.split("/").at(-1)!));
    }
    expect(getDoc("introduction/overview")?.title).toBe("Overview");
    expect(getDoc("does/not/exist")).toBeUndefined();
  });

  it("never titles a doc 'Concept'", () => {
    expect(docs.filter((d) => d.title === "Concept")).toEqual([]);
  });

  it("shows every repo image on at least one page", () => {
    const missing = repoImages()
      .filter((img) => !IGNORED_IMAGES.includes(img))
      .filter((img) => !docs.some((d) => d.body.includes(assetUrl(img)) || d.images.some((f) => f.path === img)));
    expect(missing).toEqual([]);
  });

  it("gives an image-only folder its own page", () => {
    const page = docs.find((d) => !d.source);
    expect(page).toBeDefined();
    expect(page!.images.length).toBeGreaterThan(0);
  });

  it("never serves files from website/, .git or .claude", () => {
    expect(getAssets().filter((a) => /^(website|\.git|\.claude)\//.test(a) || a.includes("/."))).toEqual([]);
  });
});
