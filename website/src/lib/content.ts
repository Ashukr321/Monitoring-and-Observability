import fs from "node:fs";
import path from "node:path";

/*
 * Reads the markdown notes from the repo root at build time. Every page is
 * prerendered, so none of this runs on the server at request time.
 * The turbopackIgnore comments stop Turbopack from tracing the whole repo.
 */

export const CONTENT_ROOT = process.env.CONTENT_DIR
  ? path.resolve(/*turbopackIgnore: true*/ process.env.CONTENT_DIR)
  : path.join(/*turbopackIgnore: true*/ process.cwd(), "..");

/** Images that are not part of any note. Ask before adding to this list. */
export const IGNORED_IMAGES: string[] = [];

const SKIP_TOP = new Set(["website", "node_modules"]);
const IMAGE_RE = /\.(svg|png|jpe?g|webp|gif)$/i;
const ASSET_RE = /\.(svg|png|jpe?g|webp|gif|html)$/i;
const NUMBERED_RE = /^\d+[_-]/;
const ROOT_CATEGORY = { slug: "introduction", title: "Introduction" };
const ACRONYMS = new Set(
  "api apis aws apm cpu csp csrf css cors db dns ec2 elk gc html http https io jvm jwt json k8s kpi mttd mttr mttf mtbf os otel ram rca rum sdk sla sli slo sql sre ssl tcp tls ui url ux xss yaml".split(
    " ",
  ),
);

export type Figure = { src: string; path: string; caption: string };

export type Doc = {
  slug: string;
  title: string;
  description?: string;
  body: string;
  category: string;
  categorySlug: string;
  group?: string;
  /** repo path of the .md file; undefined for an image-only folder page */
  source?: string;
  /** repo folder the doc lives in ("" = repo root) */
  dir: string;
  images: Figure[];
  visualizations: { src: string; title: string }[];
};

export type Category = { slug: string; title: string; docs: Doc[] };

// ---------- helpers ----------

const read = (rel: string) =>
  fs.readFileSync(path.join(/*turbopackIgnore: true*/ CONTENT_ROOT, rel), "utf8");

function walk(rel = ""): string[] {
  const abs = path.join(/*turbopackIgnore: true*/ CONTENT_ROOT, rel);
  return fs.readdirSync(abs, { withFileTypes: true }).flatMap((e) => {
    if (e.name.startsWith(".") || e.name === "node_modules") return [];
    if (!rel && SKIP_TOP.has(e.name)) return [];
    const r = rel ? `${rel}/${e.name}` : e.name;
    return e.isDirectory() ? walk(r) : [r];
  });
}

const dirOf = (f: string) => (f.includes("/") ? f.slice(0, f.lastIndexOf("/")) : "");
const baseOf = (f: string) => f.slice(f.lastIndexOf("/") + 1);
const stem = (f: string) => baseOf(f).replace(/\.[^.]+$/, "");
const stripNum = (s: string) => s.replace(/^\d+[_\-. ]*/, "");
const isReadme = (f: string) => /^readme\.md$/i.test(baseOf(f));
const words = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

export const slugify = (s: string) =>
  stripNum(s)
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export function humanize(s: string) {
  return stripNum(s)
    .replace(/[_-]+/g, " ")
    .trim()
    .split(/\s+/)
    .map((w) =>
      ACRONYMS.has(w.toLowerCase())
        ? w.toUpperCase().replace(/S$/, "s")
        : w[0].toUpperCase() + w.slice(1),
    )
    .join(" ");
}

export const assetUrl = (repoPath: string) =>
  "/content/" + repoPath.split("/").map(encodeURIComponent).join("/");

/** Apply fn to the parts of a markdown string that are outside fenced code blocks. */
function outsideCode(md: string, fn: (s: string) => string) {
  return md
    .split(/(^```[\s\S]*?^```[^\n]*$)/m)
    .map((part, i) => (i % 2 ? part : fn(part)))
    .join("");
}

/** Resolve a link from a note's folder to a repo path; null for external or escaping links. */
function resolve(dir: string, href: string): string | null {
  if (/^[a-z][a-z0-9+.-]*:|^\/\/|^#/i.test(href)) return null;
  let p: string;
  try {
    p = decodeURIComponent(href);
  } catch {
    p = href;
  }
  const joined = p.startsWith("/") ? p.slice(1) : path.posix.join(dir || ".", p);
  const norm = path.posix.normalize(joined).replace(/\/$/, "");
  return norm.startsWith("..") ? null : norm === "." ? "" : norm;
}

function splitTitle(md: string) {
  let h1: string | undefined;
  let body = md;
  outsideCode(md, (part) => {
    if (h1 === undefined) {
      const m = part.match(/^#[ \t]+(.+?)[ \t#]*$/m);
      if (m) h1 = m[1].replace(/[*_`]/g, "").trim();
    }
    return part;
  });
  if (h1 !== undefined && h1.length <= 60) {
    body = md.replace(/^#[ \t]+.+$\n?/m, "");
    return { title: h1, body };
  }
  return { title: undefined, body };
}

function describe(md: string): string | undefined {
  const text = md.replace(/^```[\s\S]*?^```.*$/gm, "");
  for (const para of text.split(/\n\s*\n/)) {
    const p = para.trim();
    if (!p || /^(#|!\[|<|\||[-*+] |\d+\. |>|```|---|===)/.test(p)) continue;
    const plain = p
      .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/[*_`~]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (!/[a-z]/i.test(plain)) continue;
    if (plain.length <= 160) return plain;
    return plain.slice(0, 159).replace(/\s+\S*$/, "") + "…";
  }
  return undefined;
}

function svgTitle(repoPath: string) {
  if (!/\.svg$/i.test(repoPath)) return undefined;
  const t = read(repoPath).match(/<title[^>]*>([^<]{1,160})<\/title>/i)?.[1].trim();
  return t || undefined;
}

// ---------- build ----------

type Built = { categories: Category[]; docs: Doc[]; assets: string[] };
let cache: Built | undefined;

function build(): Built {
  const files = walk();
  const fileSet = new Set(files);
  const images = files.filter((f) => IMAGE_RE.test(f) && !IGNORED_IMAGES.includes(f));
  const assets = files.filter((f) => ASSET_RE.test(f));

  const childDirs = (dir: string) => {
    const prefix = dir ? dir + "/" : "";
    const set = new Set<string>();
    for (const f of files) {
      if (!f.startsWith(prefix)) continue;
      const rest = f.slice(prefix.length).split("/");
      if (rest.length > 1) set.add(prefix + rest[0]);
    }
    return [...set].sort();
  };

  const numbered = childDirs("").filter((d) => NUMBERED_RE.test(d));
  // notes outside numbered folders (loose .md files, other folders) form a first "Introduction" category
  const rootHasContent =
    !numbered.length ||
    files.some((f) =>
      f.includes("/")
        ? !numbered.includes(f.split("/")[0]) && (IMAGE_RE.test(f) || /\.md$/i.test(f))
        : /\.md$/i.test(f) && !isReadme(f),
    );

  const catDefs = [
    ...(rootHasContent ? [{ dir: "", ...ROOT_CATEGORY }] : []),
    ...numbered.map((d) => ({ dir: d, slug: slugify(d), title: humanize(d) })),
  ];

  const categories: Category[] = [];
  const bySource = new Map<string, Doc>();

  const makeDoc = (
    cat: (typeof catDefs)[number],
    dir: string,
    group: string | undefined,
    source?: string,
  ): Doc => {
    const rel = (cat.dir ? dir.slice(cat.dir.length) : dir).replace(/^\//, "");
    const segs = rel ? rel.split("/").map(slugify) : [];
    if (source && !isReadme(source)) segs.push(slugify(stem(source)));
    const folderName = humanize(baseOf(dir) || cat.title);
    let title = folderName;
    let body = "";
    if (source) {
      const split = splitTitle(read(source));
      body = split.body;
      const own = isReadme(source) || /^concept\.md$/i.test(baseOf(source));
      title = own ? folderName : (split.title ?? humanize(stem(source)));
    }
    return {
      slug: [cat.slug, ...segs].filter(Boolean).join("/"),
      title,
      body,
      category: cat.title,
      categorySlug: cat.slug,
      group,
      source,
      dir,
      images: [],
      visualizations: [],
    };
  };

  for (const cat of catDefs) {
    const docs: Doc[] = [];
    const visit = (dir: string, group?: string) => {
      const md = files.filter((f) => dirOf(f) === dir && /\.md$/i.test(f));
      const readme = md.find(isReadme);
      const others = md.filter((f) => f !== readme).sort();
      // the root README becomes the Overview page instead
      const ordered = dir === "" ? others : [readme, ...others].filter(Boolean);
      for (const f of ordered as string[]) docs.push(makeDoc(cat, dir, group, f));
      if (!md.length && dir && images.some((f) => dirOf(f) === dir)) {
        docs.push(makeDoc(cat, dir, group)); // image-only folder page, dropped later if empty
      }
      for (const sub of childDirs(dir)) {
        if (dir === "" && numbered.includes(sub)) continue;
        visit(sub, group ?? humanize(baseOf(sub)));
      }
    };
    visit(cat.dir);
    categories.push({ slug: cat.slug, title: cat.title, docs });
  }

  const rootReadme = files.find((f) => !f.includes("/") && isReadme(f));
  if (rootReadme && categories[0]) {
    const first = categories[0];
    const overview = makeDoc(catDefs[0], "", undefined, rootReadme);
    overview.title = "Overview";
    overview.slug = `${first.slug}/overview`;
    first.docs.unshift(overview);
  }

  let docs = categories.flatMap((c) => c.docs);
  for (const d of docs) if (d.source) bySource.set(d.source, d);

  // rewrite image + note links, remember which images are linked
  const linked = new Set<string>();
  const docForPath = (p: string) =>
    bySource.get(p) ?? bySource.get(p ? `${p}/README.md` : "README.md") ?? bySource.get(`${p}/readme.md`);

  for (const d of docs) {
    if (!d.source) continue;
    const dir = d.dir;
    d.body = outsideCode(d.body, (s) =>
      s
        .replace(/!\[([^\]]*)\]\(\s*<?([^)\s>]+)>?((?:\s+"[^"]*")?)\s*\)/g, (m, alt, url, t) => {
          const p = resolve(dir, url);
          if (p === null || !fileSet.has(p)) return m;
          linked.add(p);
          return `![${alt}](${assetUrl(p)}${t})`;
        })
        .replace(/(<img\b[^>]*?\bsrc=)(["'])([^"']+)\2/gi, (m, pre, q, url) => {
          const p = resolve(dir, url);
          if (p === null || !fileSet.has(p)) return m;
          linked.add(p);
          return `${pre}${q}${assetUrl(p)}${q}`;
        })
        .replace(/(?<!!)\[([^\]]*)\]\(\s*([^)\s]+)((?:\s+"[^"]*")?)\s*\)/g, (m, text, href, t) => {
          const [target, hash] = href.split("#");
          if (!target) return m;
          const p = resolve(dir, target);
          if (p === null) return m;
          const isNote = /\.md$/i.test(p) || !/\.[a-z0-9]+$/i.test(p);
          if (isNote) {
            const doc = docForPath(p);
            return doc ? `[${text}](/docs/${doc.slug}${hash ? "#" + hash : ""}${t})` : text;
          }
          return fileSet.has(p) && ASSET_RE.test(p) ? `[${text}](${assetUrl(p)}${t})` : m;
        }),
    );
  }

  const figure = (p: string): Figure => ({
    src: assetUrl(p),
    path: p,
    caption: svgTitle(p) ?? humanize(stem(p)),
  });

  // images whose file-name words all appear in a note's file name
  const placed = new Set(linked);
  for (const img of images) {
    const iw = words(stem(img));
    if (!iw.length) continue;
    for (const d of docs) {
      if (!d.source || isReadme(d.source)) continue;
      const dw = words(stem(d.source));
      if (iw.every((w) => dw.includes(w)) && !d.body.includes(assetUrl(img))) {
        d.images.push(figure(img));
        placed.add(img);
      }
    }
  }

  // anything still unplaced: nearest note in its folder (README first), else the folder's own page
  for (const img of images) {
    if (placed.has(img)) continue;
    const dir = dirOf(img);
    const here = docs.filter((d) => d.dir === dir);
    const target =
      here.find((d) => d.source && isReadme(d.source)) ?? here.find((d) => d.source) ?? here[0];
    if (target) {
      target.images.push(figure(img));
      placed.add(img);
    }
  }

  // HTML visualisations next to a README
  for (const f of files.filter((f) => /\.html$/i.test(f))) {
    const doc = bySource.get(`${dirOf(f) ? dirOf(f) + "/" : ""}README.md`);
    if (doc) doc.visualizations.push({ src: assetUrl(f), title: humanize(stem(f)) });
  }

  // drop image-only pages that ended up with nothing to show
  for (const c of categories) c.docs = c.docs.filter((d) => d.source || d.images.length);
  docs = categories.flatMap((c) => c.docs);
  for (const d of docs) {
    if (!d.source) d.description = `Diagrams from the ${d.title} folder.`;
    else d.description = describe(d.body);
  }

  return { categories: categories.filter((c) => c.docs.length), docs, assets };
}

function get() {
  // rebuild on every call in dev so note edits show up; cache for the build
  if (!cache || process.env.NODE_ENV === "development") cache = build();
  return cache;
}

export const getCategories = () => get().categories;
export const getAllDocs = () => get().docs;
export const getDoc = (slug: string) => get().docs.find((d) => d.slug === slug);
export const getAssets = () => get().assets;

export function getNeighbours(slug: string) {
  const docs = get().docs;
  const i = docs.findIndex((d) => d.slug === slug);
  return { prev: i > 0 ? docs[i - 1] : undefined, next: docs[i + 1] };
}

/** Light tree for the sidebar and search palette (no bodies). */
export type NavCategory = {
  slug: string;
  title: string;
  docs: { slug: string; title: string; group?: string }[];
};
export const getNav = (): NavCategory[] =>
  get().categories.map((c) => ({
    slug: c.slug,
    title: c.title,
    docs: c.docs.map((d) => ({ slug: d.slug, title: d.title, group: d.group })),
  }));

/** Read an asset for the /content route, only if it is in the allowed list. */
export function readAsset(repoPath: string) {
  if (!get().assets.includes(repoPath)) return undefined;
  return fs.readFileSync(path.join(/*turbopackIgnore: true*/ CONTENT_ROOT, repoPath));
}
