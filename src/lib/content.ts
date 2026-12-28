import { isHidden } from "./sections";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const jsYaml = require("js-yaml");
const parseYaml = (input: string) => jsYaml.load(input) as Record<string, unknown>;
import {
  projectSchema,
  publicationSchema,
  postSchema,
  timelineItemSchema,
  toolSchema,
  profileSchema,
  photoSchema,
  domainSchema,
  experimentSchema,
  appSchema,
  type App,
  type Photo,
  type Domain,
  type Experiment,
  type Project,
  type Publication,
  type Post,
  type TimelineItem,
  type Tool,
  type Profile,
} from "@/lib/schemas";

export type {
  Project,
  Publication,
  Post,
  TimelineItem,
  Tool,
  Profile,
};

const CONTENT_DIR = join(process.cwd(), "content");

function readJson<T>(file: string): T | null {
  const full = join(CONTENT_DIR, file);
  if (!existsSync(full)) return null;
  return JSON.parse(readFileSync(full, "utf8"));
}

function readYaml<T>(file: string): T | null {
  const full = join(CONTENT_DIR, file);
  if (!existsSync(full)) return null;
  return parseYaml(readFileSync(full, "utf8")) as T;
}

// ---------- Projects ----------
export function getProjects(): Project[] {
  const data = readJson<Project[]>("projects/index.json");
  if (!data) return [];
  const items: Project[] = [];
  for (const raw of data) {
    items.push(projectSchema.parse(raw));
  }
  return sortProjects(items);
}

export function getProject(slug: string): Project | undefined {
  return getProjects().find((p) => p.slug === slug);
}

/** Optional long write-up for a project: content/projects/details/<slug>.md */
export function getProjectDetail(slug: string): string | null {
  const full = join(CONTENT_DIR, "projects", "details", `${slug}.md`);
  return existsSync(full) ? readFileSync(full, "utf8").trim() || null : null;
}

export function sortProjects(items: Project[]): Project[] {
  return [...items].sort((a, b) => {
    if (b.featured && !a.featured) return -1;
    if (a.featured && !b.featured) return 1;
    return a.order - b.order || a.title.localeCompare(b.title);
  });
}

export function getFeaturedProjects(): Project[] {
  return getProjects().filter((p) => p.featured).slice(0, 8);
}

export function getProjectsByCategory(category: string): Project[] {
  if (category === "All" || category === "all") return getProjects();
  return getProjects().filter((p) => p.category === category);
}

// ---------- Posts ----------
const POSTS_DIR = join(CONTENT_DIR, "posts");

export function getPosts(): Post[] {
  if (!existsSync(POSTS_DIR)) return [];
  const items: Post[] = [];
  for (const f of readdirSync(POSTS_DIR)) {
    if (!f.endsWith(".md") && !f.endsWith(".mdx")) continue;
    const raw = readFileSync(join(POSTS_DIR, f), "utf8");
    const parsed = parsePost(f, raw);
    if (parsed) items.push(parsed);
  }
  return items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getPost(slug: string): (Post & { body: string }) | undefined {
  return getPosts().find((p) => p.slug === slug) as (Post & { body: string }) | undefined;
}

export function getPublishedPosts(): Post[] {
  return getPosts().filter((p) => !p.draft);
}

function parsePost(file: string, raw: string): (Post & { body: string }) | null {
  if (!raw.startsWith("---")) return null;
  const parts = raw.split("---");
  if (parts.length < 3) return null;
  const frontmatter = parseFrontmatter(parts[1]);
  const slug = file.replace(/\.(md|mdx)$/, "");
  // coerce booleans (frontmatter is all strings)
  if (frontmatter.draft !== undefined) frontmatter.draft = String(frontmatter.draft) === "true";
  if (frontmatter.hasMath !== undefined) frontmatter.hasMath = String(frontmatter.hasMath) === "true";
  if (frontmatter.tags !== undefined) frontmatter.tags = String(frontmatter.tags)
    .replace(/^\[|\]$/g, "")
    .split(",")
    .map((t) => t.trim().replace(/^["']|["']$/g, ""))
    .filter(Boolean);
  if (frontmatter.series === "null" || frontmatter.series === "") delete frontmatter.series;
  const parsed = postSchema.parse({ ...frontmatter, slug });
  return { ...parsed, body: parts.slice(2).join("---") };
}

function parseFrontmatter(fm: string): Record<string, unknown> {
  const obj: Record<string, unknown> = {};
  for (const line of fm.split("\n")) {
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const val = line.slice(idx + 1).trim().replace(/^"|"$/g, "");
    obj[key] = val;
  }
  return obj;
}

// ---------- Publications (BibTeX) ----------
function parseBibtex(text: string): Record<string, unknown>[] {
  const entries: Record<string, unknown>[] = [];
  let i = 0;
  while (i < text.length) {
    const at = text.indexOf("@", i);
    if (at === -1) break;
    const typeMatch = /^@(\w+)/.exec(text.slice(at));
    if (!typeMatch) { i = at + 1; continue; }
    const afterType = at + typeMatch[0].length;
    const braceOpen = text.indexOf("{", afterType);
    if (braceOpen === -1) { i = at + 1; continue; }
    let depth = 0, end = -1;
    for (let j = braceOpen; j < text.length; j++) {
      if (text[j] === "{") depth++;
      else if (text[j] === "}") { depth--; if (depth === 0) { end = j; break; } }
    }
    if (end === -1) { i = at + 1; continue; }
    const entryBody = text.slice(braceOpen + 1, end);
    const comma = entryBody.indexOf(",");
    const key = comma === -1 ? entryBody.trim() : entryBody.slice(0, comma).trim();
    const fieldsBody = comma === -1 ? "" : entryBody.slice(comma + 1);
    const fields = parseBibtexFields(fieldsBody);
    entries.push({ entrytype: typeMatch[1], id: key, key, ...fields } as Record<string, unknown>);
    i = end + 1;
  }
  return entries;
}

function parseBibtexFields(body: string): Record<string, string> {
  const fields: Record<string, string> = {};
  let depth = 0, cur = "";
  const parts: string[] = [];
  for (const ch of body) {
    if (ch === "{") { depth++; cur += ch; }
    else if (ch === "}") { depth--; cur += ch; }
    else if (ch === "," && depth === 0) { parts.push(cur); cur = ""; }
    else cur += ch;
  }
  if (cur.trim()) parts.push(cur);
  for (const part of parts) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    const field = part.slice(0, eq).trim();
    let value = part.slice(eq + 1).trim();
    if (value.startsWith("{") && value.endsWith("}")) value = value.slice(1, -1);
    fields[field] = value;
  }
  return fields;
}

export function getPublications(): Publication[] {
  const bibPath = join(CONTENT_DIR, "research/publications.bib");
  if (!existsSync(bibPath)) return [];
  const text = readFileSync(bibPath, "utf8");
  const entries = parseBibtex(text);
  const items: Publication[] = [];
  for (const e of entries) {
    try {
      items.push(publicationSchema.parse(bibEntryToPublication(e)));
    } catch {
      // invalid entry skipped
    }
  }
  return items.sort((a, b) => b.year - a.year || b.title.localeCompare(a.title));
}

export function getPublication(key: string): Publication | undefined {
  return getPublications().find((p) => p.key === key);
}

function bibEntryToPublication(e: Record<string, unknown>): Publication {
  const get = (k: string) => String(e[k] ?? "");
  return {
    key: get("key") || get("id") || "",
    title: get("title"),
    authors: (get("author") || "").split(" and ").map((a) => a.trim()).filter(Boolean),
    venue: get("journal") || get("booktitle") || get("venue"),
    year: Number(get("year")) || 0,
    type: mapBibType(get("entrytype") || get("type") || "preprint"),
    status: ((get("status") || "Preprint") as Publication["status"]),
    doi: get("doi") || null,
    url: get("url") || null,
    pdf: get("pdf") || null,
    code: get("code") || null,
    abstract: get("abstract") || null,
    topics: get("topics").split(",").map((t) => t.trim()).filter(Boolean),
    // "value | label; value | label"
    highlights: get("highlights")
      .split(";")
      .map((h) => h.split("|").map((x) => x.trim()))
      .filter((h) => h.length === 2 && h[0] && h[1])
      .map(([value, label]) => ({ value, label })),
  };
}

function mapBibType(t: string): "journal" | "conference" | "workshop" | "preprint" | "thesis" {
  const m: Record<string, "journal" | "conference" | "workshop" | "preprint" | "thesis"> = {
    article: "journal",
    inproceedings: "conference",
    proceedings: "conference",
    workshop: "workshop",
    preprint: "preprint",
    thesis: "thesis",
    phdthesis: "thesis",
    mastersthesis: "thesis",
  };
  return m[t] || "preprint";
}

/** The write-up for a paper's page, from content/research/<key>.md. Optional:
 *  a paper without one still gets a page from its BibTeX entry. */
export function getPaperNote(key: string): { summary?: string; body: string } | null {
  const note = readCollection("research", []).find((n) => n.data.slug === key);
  if (!note) return null;
  return { summary: typeof note.data.summary === "string" ? note.data.summary : undefined, body: note.body };
}

/** The standard BibTeX entry for each type, and the field that holds its venue.
 *  BibTeX skips names it does not know, such as @preprint or "venue". */
const BIBTEX: Record<Publication["type"], [entry: string, venue: string]> = {
  journal: ["article", "journal"],
  conference: ["inproceedings", "booktitle"],
  workshop: ["inproceedings", "booktitle"],
  preprint: ["misc", "howpublished"],
  thesis: ["misc", "howpublished"],
};

export function formatCitation(pub: Publication): string {
  const [entry, venue] = BIBTEX[pub.type];
  const authors = pub.authors.join(" and ");
  const fields: string[] = [
    `title = {{${pub.title}}}`, // the second pair keeps capitals such as "LLMs"
    `author = {${authors}}`,
    `year = {${pub.year}}`,
  ];
  if (pub.venue) fields.push(`${venue} = {${pub.venue}}`);
  if (pub.doi) fields.push(`doi = {${pub.doi}}`);
  if (pub.url) fields.push(`url = {${pub.url}}`);
  return `@${entry}{${pub.key},\n  ${fields.join(",\n  ")}\n}`;
}

// ---------- Timeline ----------
export function getTimeline(): TimelineItem[] {
  const data = readYaml<{ items: TimelineItem[] }>("data/timeline.yaml");
  if (!data?.items) return [];
  const valid: TimelineItem[] = [];
  for (const item of data.items) {
    try {
      valid.push(timelineItemSchema.parse(item));
    } catch {
      // invalid entry skipped
    }
  }
  return valid.sort((a, b) => new Date(b.start).getTime() - new Date(a.start).getTime());
}

// ---------- Toolbox ----------
export function getTools(): Tool[] {
  const data = readYaml<{ tools: Tool[] }>("data/toolbox.yaml");
  if (!data?.tools) return [];
  const valid: Tool[] = [];
  for (const t of data.tools) {
    try {
      valid.push(toolSchema.parse(t));
    } catch {
      // invalid entry skipped
    }
  }
  return valid.sort((a, b) => b.level - a.level);
}

// ---------- Markdown collections (AI notes, experiments) ----------
function parseList(v: unknown): string[] {
  return String(v ?? "")
    .replace(/^\[|\]$/g, "")
    .split(",")
    .map((t) => t.trim().replace(/^["']|["']$/g, ""))
    .filter(Boolean);
}

function readCollection(dir: string, listKeys: string[]): { data: Record<string, unknown>; body: string }[] {
  const full = join(CONTENT_DIR, dir);
  if (!existsSync(full)) return [];
  const out: { data: Record<string, unknown>; body: string }[] = [];
  for (const f of readdirSync(full)) {
    if (!f.endsWith(".md") || f.startsWith("_")) continue;
    const raw = readFileSync(join(full, f), "utf8");
    if (!raw.startsWith("---")) continue;
    const parts = raw.split("---");
    if (parts.length < 3) continue;
    const data = parseFrontmatter(parts[1]);
    for (const k of listKeys) if (data[k] !== undefined) data[k] = parseList(data[k]);
    for (const k of Object.keys(data)) if (data[k] === "" || data[k] === "null") delete data[k];
    out.push({ data: { ...data, slug: f.replace(/\.md$/, "") }, body: parts.slice(2).join("---").trim() });
  }
  return out;
}

export function getDomains(): (Domain & { body: string })[] {
  const items: (Domain & { body: string })[] = [];
  for (const { data, body } of readCollection("ai", ["papers", "projects"])) {
    const r = domainSchema.safeParse(data);
    if (r.success) items.push({ ...r.data, body });
  }
  return items.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
}

export function getDomain(slug: string) {
  return getDomains().find((d) => d.slug === slug);
}

export function getExperiments(): (Experiment & { body: string })[] {
  const items: (Experiment & { body: string })[] = [];
  for (const { data, body } of readCollection("experiments", ["tags"])) {
    const r = experimentSchema.safeParse(data);
    if (r.success) items.push({ ...r.data, body });
  }
  return items.sort((a, b) => b.date.localeCompare(a.date));
}

export function getExperiment(slug: string) {
  return getExperiments().find((e) => e.slug === slug);
}

// ---------- Apps ----------
/** One YAML file each in content/apps. A mistake in one stops the build. */
export function getApps(): App[] {
  const dir = join(CONTENT_DIR, "apps");
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".yaml") && !f.startsWith("_"))
    .map((f) => appSchema.parse({ slug: f.replace(/\.yaml$/, ""), ...readYaml<object>(`apps/${f}`) }))
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}

// ---------- Gallery ----------
export function getGallery(): Photo[] {
  const data = readYaml<{ photos: unknown[] }>("data/gallery.yaml");
  if (!data?.photos) return [];
  const valid: Photo[] = [];
  for (const p of data.photos) {
    const r = photoSchema.safeParse(p);
    if (r.success && existsSync(join(process.cwd(), "public", r.data.src))) valid.push(r.data);
  }
  return valid;
}

// ---------- Profile ----------
export function getProfile(): Profile | null {
  const data = readYaml<Profile>("data/profile.yaml");
  if (!data) return null;
  try {
    return profileSchema.parse(data);
  } catch {
    return null;
  }
}

// ---------- Search index ----------
export function buildSearchIndex() {
  const projects = getProjects().map((p) => ({
    id: `project:${p.slug}`,
    title: p.title,
    summary: p.summary,
    tags: p.tags,
    type: "project" as const,
    href: `/projects#${p.slug}`,
  }));
  const posts = getPublishedPosts().map((p) => ({
    id: `post:${p.slug}`,
    title: p.title,
    summary: p.summary,
    tags: p.tags,
    type: "post" as const,
    href: `/blog/${p.slug}`,
  }));
  const pubs = getPublications().map((p) => ({
    id: `pub:${p.key}`,
    title: p.title,
    summary: p.abstract ?? "",
    tags: p.topics,
    type: "publication" as const,
    href: `/papers/${p.key}`,
  }));
  const domains = getDomains().map((d) => ({
    id: `ai:${d.slug}`,
    title: d.title,
    summary: d.summary,
    tags: [] as string[],
    type: "ai notes" as const,
    href: `/ai/${d.slug}`,
  }));
  const experiments = getExperiments().map((e) => ({
    id: `exp:${e.slug}`,
    title: e.title,
    summary: e.summary,
    tags: e.tags,
    type: "experiment" as const,
    href: `/experiments/${e.slug}`,
  }));
  const apps = getApps().map((a) => ({
    id: `app:${a.slug}`,
    title: `${a.name}: ${a.tagline}`,
    summary: a.summary,
    tags: [...a.about, ...a.facts.map((f) => f.label)],
    type: "app" as const,
    href: `/apps#${a.slug}`,
  }));
  return [...projects, ...posts, ...pubs, ...domains, ...apps, ...experiments].filter((item) => !isHidden(item.href));
}

export type SearchResult = {
  id: string;
  title: string;
  summary: string;
  type: string;
  href: string;
};
