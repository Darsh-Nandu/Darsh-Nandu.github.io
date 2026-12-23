#!/usr/bin/env node
/**
 * generate-meta.js: generates public/sitemap.xml, public/robots.txt, public/rss.xml
 * from the content files. Runs after `next build` for static export.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = path.join(process.cwd());
const CONTENT = path.join(ROOT, "content");
const PUBLIC = path.join(ROOT, "public");
const BASE = "https://darsh-nandu.github.io";

function readJson(file) {
  const full = path.join(CONTENT, file);
  if (!fs.existsSync(full)) return null;
  return JSON.parse(fs.readFileSync(full, "utf8"));
}

function escapeXml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function parseFrontmatter(fm) {
  const obj = {};
  for (const line of fm.split("\n")) {
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    obj[line.slice(0, idx).trim()] = line.slice(idx + 1).trim().replace(/^"|"$/g, "");
  }
  return obj;
}

// Projects
const projectsRaw = readJson("projects/index.json") || [];
const projects = projectsRaw.map((p) => ({
  slug: p.slug,
  title: p.title,
  updated: p.year ? String(p.year) + "-01-01" : new Date().toISOString().slice(0, 10),
}));

// Publications (BibTeX)
const bibRaw = fs.existsSync(path.join(CONTENT, "research/publications.bib"))
  ? fs.readFileSync(path.join(CONTENT, "research/publications.bib"), "utf8")
  : "";
const publications = [];
if (bibRaw) {
  const entries = bibRaw.split(/\n@/).filter((e) => e.trim());
  for (const e of entries) {
    const m = /^(\w+)\s*\{\s*([^,\s]+)\s*,([\s\S]*)\}$/.exec(e);
    if (!m) continue;
    const fields = {};
    for (const line of m[3].split(",")) {
      const kv = line.split("=");
      if (kv.length === 2) fields[kv[0].trim()] = kv[1].trim().replace(/^\{|\}$/g, "");
    }
    publications.push({
      key: m[2],
      title: fields.title || "",
      year: fields.year || new Date().getFullYear(),
    });
  }
}

// Posts
const postsDir = path.join(CONTENT, "posts");
const posts = [];
if (fs.existsSync(postsDir)) {
  for (const f of fs.readdirSync(postsDir)) {
    if (!f.endsWith(".md") && !f.endsWith(".mdx")) continue;
    const raw = fs.readFileSync(path.join(postsDir, f), "utf8");
    if (!raw.startsWith("---")) continue;
    const parts = raw.split("---");
    if (parts.length < 3) continue;
    const fm = parseFrontmatter(parts[1]);
    posts.push({ slug: f.replace(/\.(md|mdx)$/, ""), date: fm.date || new Date().toISOString().slice(0, 10), title: fm.title || "" });
  }
}

// Sections whose page folder is renamed to _name are hidden (see src/lib/sections.ts)
const shown = (route) => fs.existsSync(path.join(ROOT, "src/app", route.split("/")[1] ?? ""));
const staticRoutes = ["", "/papers", "/projects", "/ai", "/experiments", "/blog"];
const mdSlugs = (dir) => {
  const full = path.join(CONTENT, dir);
  return fs.existsSync(full)
    ? fs.readdirSync(full).filter((f) => f.endsWith(".md") && !f.startsWith("_")).map((f) => f.replace(/\.md$/, ""))
    : [];
};

const now = new Date().toISOString();

// Sitemap
const sitemapEntries = [...staticRoutes, ...projects.map((p) => `/projects/${p.slug}`), ...publications.map((p) => `/papers/${p.key}`), ...posts.map((p) => `/blog/${p.slug}`), ...mdSlugs("ai").map((s) => `/ai/${s}`), ...mdSlugs("experiments").map((s) => `/experiments/${s}`)].filter(shown);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries.map((u) => `  <url><loc>${escapeXml(BASE + (u.endsWith("/") ? u : u + "/"))}</loc><lastmod>${now}</lastmod></url>`).join("\n")}
</urlset>
`;
fs.writeFileSync(path.join(PUBLIC, "sitemap.xml"), sitemap);

// Robots
fs.writeFileSync(
  path.join(PUBLIC, "robots.txt"),
  `User-agent: *\nAllow: /\nSitemap: ${BASE}/sitemap.xml\n`,
);

// RSS
const sortedPosts = [...posts].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 20);
const latestDate = sortedPosts.length ? new Date(sortedPosts[0].date).toUTCString() : new Date().toUTCString();
const items = sortedPosts
  .map(
    (p) =>
      `  <item>
    <title>${escapeXml(p.title)}</title>
    <link>${escapeXml(BASE + "/blog/" + p.slug + "/")}</link>
    <guid isPermaLink="false">${escapeXml(BASE + "/blog/" + p.slug + "/")}</guid>
    <pubDate>${new Date(p.date).toUTCString()}</pubDate>
    <description>${escapeXml("New post on Darsh's journal.")}</description>
  </item>`,
  )
  .join("");
const rss = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
<channel>
  <title>Darsh Nandu | Blog</title>
  <link>${escapeXml(BASE + "/blog/")}</link>
  <description>${escapeXml("Notes on AI agents, activation steering, and building in public.")}</description>
  <lastBuildDate>${latestDate}</lastBuildDate>
${items}
</channel>
</rss>`;
fs.writeFileSync(path.join(PUBLIC, "rss.xml"), rss);

console.log(`Generated sitemap.xml (${sitemapEntries.length} urls), robots.txt, rss.xml (${sortedPosts.length} items)`);
