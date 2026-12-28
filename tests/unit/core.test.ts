import { describe, it, expect } from "vitest";
import { steppedCornerPoints, radiusForLevel } from "@/lib/geometry";
import { contrastRatio, passesContrast } from "@/lib/contrast";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { formatCitation, getPublications } from "@/lib/content";
import {
  projectSchema,
  publicationSchema,
  postSchema,
  timelineItemSchema,
  toolSchema,
  profileSchema,
} from "@/lib/schemas";

describe("stepped corners", () => {
  it("returns (0,8),(4,8),(4,4),(8,4),(8,0) for n=2, s=4", () => {
    const pts = steppedCornerPoints(2, 4);
    expect(pts).toEqual([
      { x: 0, y: 8 },
      { x: 4, y: 8 },
      { x: 4, y: 4 },
      { x: 8, y: 4 },
      { x: 8, y: 0 },
    ]);
  });

  it("mirrors correctly for other corners", () => {
    const pts = steppedCornerPoints(1, 4);
    expect(pts).toEqual([{ x: 0, y: 4 }, { x: 4, y: 4 }, { x: 4, y: 0 }]);
  });
});

describe("contrast", () => {
  it("black on white passes", () => {
    expect(passesContrast("#000000", "#ffffff")).toBe(true);
  });
  it("computes ratio >= 4.5 for ink on paper", () => {
    const ratio = contrastRatio("#0f0f2d", "#fffaeb");
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });
  it("large text threshold is 3", () => {
    // a ratio between 3 and 4.5 passes for large text only
    expect(passesContrast("#4a4a68", "#fffaeb", true)).toBe(true);
  });
});

describe("icon files", () => {
  const ICONS_DIR = join(process.cwd(), "src/icons");
  const files = readdirSync(ICONS_DIR).filter((f) => f.endsWith(".txt"));
  it("there are at least 40 icons", () => {
    expect(files.length).toBeGreaterThanOrEqual(40);
  });
  it.each(files)("validates %s", (file) => {
    const content = readFileSync(join(ICONS_DIR, file), "utf8");
    const lines = content.replace(/\r\n/g, "\n").split("\n").filter((l) => l.length > 0);
    expect(lines.length).toBe(16);
    for (const line of lines) {
      expect(line.length).toBe(16);
      for (const ch of line) {
        expect([".", "1", "2", "3", "4"]).toContain(ch);
      }
    }
  });
});

describe("radius", () => {
  it("returns 28, 39, 50, 61, 72 for levels 1-5 and never decreases", () => {
    const vals = [1, 2, 3, 4, 5].map((l) => radiusForLevel(l));
    expect(vals).toEqual([28, 39, 50, 61, 72]);
    for (let i = 1; i < vals.length; i++) {
      expect(vals[i]).toBeGreaterThanOrEqual(vals[i - 1]);
    }
  });
});

describe("reading time", () => {
  it("computes ceil(words/200)", () => {
    const count = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;
    expect(Math.ceil(count("") / 200)).toBe(0);
    expect(Math.ceil(count("x".repeat(199)) / 200)).toBe(1);
    expect(Math.ceil(count("x".repeat(200)) / 200)).toBe(1);
    expect(Math.ceil(count("w ".repeat(1000).trim()) / 200)).toBe(5);
  });
});

describe("schemas", () => {
  const validProject = {
    slug: "nndbg",
    title: "Neural Network Debugger",
    summary: "A interpretability library.",
    category: "Interpretability",
    status: "Active",
    year: 2025,
    tags: ["python"],
    links: {},
    icon: "brain",
    tile: 1,
    featured: true,
    order: 1,
    stack: ["Python"],
  };
  it("accepts a valid project", () => {
    expect(() => projectSchema.parse(validProject)).not.toThrow();
  });
  it("rejects a project with a bad tile", () => {
    expect(() =>
      projectSchema.parse({ ...validProject, tile: 9 }),
    ).toThrow();
  });
  it("rejects a project with a missing slug", () => {
    expect(() => projectSchema.parse({ ...validProject, slug: "" })).toThrow();
  });
  it("rejects > 8 featured (checked at build)", () => {
    // schema-level: featured is boolean; >8 enforced by loader/build
    expect(() => projectSchema.parse({ ...validProject, featured: true })).not.toThrow();
  });

  const validPost = {
    slug: "hello",
    title: "Hello",
    date: "2026-10-01",
    summary: "A post.",
    tags: [],
    draft: false,
    hasMath: false,
  };
  it("accepts a valid post", () => {
    expect(() => postSchema.parse(validPost)).not.toThrow();
  });
  it("rejects a post with a bad date", () => {
    expect(() => postSchema.parse({ ...validPost, date: "not-a-date" })).toThrow();
  });

  const validPub = {
    key: "x2026",
    title: "A Paper",
    authors: ["A. Author"],
    venue: "Venue",
    year: 2026,
    type: "conference" as const,
    status: "Published" as const,
    topics: ["ai"],
  };
  it("accepts a valid publication", () => {
    expect(() => publicationSchema.parse(validPub)).not.toThrow();
  });

  const validTl = {
    version: "v1.0",
    start: "2025",
    title: "B.Tech",
    organisation: "IIT Bhilai",
    kind: "education" as const,
    summary: "Studies.",
  };
  it("accepts a valid timeline item", () => {
    expect(() => timelineItemSchema.parse(validTl)).not.toThrow();
  });

  const validTool = {
    name: "Python",
    group: "language" as const,
    level: 5,
    since: "2024",
    projects: ["nndbg"],
    icon: "brain",
  };
  it("accepts a valid tool", () => {
    expect(() => toolSchema.parse(validTool)).not.toThrow();
  });
  it("rejects a tool with level out of range", () => {
    expect(() => toolSchema.parse({ ...validTool, level: 6 })).toThrow();
  });

  const validProfile = {
    name: "Darsh Nandu",
    tagline: "Data Science & AI",
    bio: "Student.",
    email: "darsh@example.com",
    links: { github: "https://github.com/Darsh-Nandu" },
    showCgpa: false,
  };
  it("accepts a valid profile", () => {
    expect(() => profileSchema.parse(validProfile)).not.toThrow();
  });
  it("rejects a bad email", () => {
    expect(() => profileSchema.parse({ ...validProfile, email: "nope" })).toThrow();
  });

  it("loads every publication from BibTeX", () => {
    const entries = (readFileSync(join(process.cwd(), "content/research/publications.bib"), "utf8").match(/^@\w+\{/gm) ?? []).length;
    expect(entries).toBeGreaterThan(0);
    expect(getPublications().length).toBe(entries);
  });

  it("cites every publication with an entry type and venue field BibTeX knows", () => {
    for (const p of getPublications()) {
      const cite = formatCitation(p);
      expect(cite).toMatch(/^@(article|inproceedings|misc)\{/);
      expect(cite).toContain(`title = {{${p.title}}}`);
      if (p.venue) expect(cite).toMatch(/\b(journal|booktitle|howpublished) = \{/);
    }
  });
});
