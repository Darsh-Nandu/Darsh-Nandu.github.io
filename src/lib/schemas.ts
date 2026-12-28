import { z } from "zod";

export const projectSchema = z.object({
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/, "Slug must be lowercase, numbers and hyphens only"),
  title: z.string().min(1).max(120),
  summary: z.string().max(140),
  category: z.string().min(1),
  status: z.enum(["Active", "Research", "Archived"]),
  year: z.number().int().min(1900).max(2100),
  version: z.string().optional(),
  tags: z.array(z.string()).default([]),
  links: z
    .object({
      repository: z.string().url().optional().nullable(),
      demo: z.string().url().optional().nullable(),
      paper: z.string().url().optional().nullable(),
    })
    .default({}),
  icon: z.string().min(1),
  tile: z.number().int().min(1).max(8),
  featured: z.boolean().default(false),
  order: z.number().int().default(0),
  stack: z.array(z.string()).default([]),
  retired: z.string().optional(),
  alternative: z.string().optional(),
});

export const publicationSchema = z.object({
  key: z.string().min(1),
  title: z.string().min(1),
  authors: z.array(z.string()).min(1),
  venue: z.string().optional(),
  year: z.number().int().min(1900).max(2100),
  type: z.enum(["journal", "conference", "workshop", "preprint", "thesis"]),
  status: z.enum(["Published", "Accepted", "Under review", "Preprint"]),
  doi: z.string().optional().nullable(),
  url: z.string().url().optional().nullable(),
  pdf: z.string().url().optional().nullable(),
  code: z.string().url().optional().nullable(),
  abstract: z.string().optional().nullable(),
  topics: z.array(z.string()).default([]),
  highlights: z.array(z.object({ value: z.string(), label: z.string() })).default([]),
});

export const postSchema = z.object({
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/, "Slug must be lowercase, numbers and hyphens only"),
  title: z.string().min(1).max(160),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  updated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  summary: z.string().max(280),
  tags: z.array(z.string()).default([]),
  series: z.string().optional(),
  draft: z.boolean().default(false),
  hasMath: z.boolean().default(false),
});

export const timelineItemSchema = z.object({
  version: z.string().min(1),
  start: z.coerce.string().regex(/^\d{4}(-\d{2}(-\d{2})?)?$/),
  end: z.coerce.string().regex(/^(\d{4}(-\d{2}(-\d{2})?)?|present)$/).optional(),
  title: z.string().min(1),
  organisation: z.string().min(1),
  kind: z.enum(["education", "research", "internship", "award", "project", "leadership"]),
  summary: z.string(),
  links: z.array(z.object({ label: z.string(), href: z.string().url() })).default([]),
});

export const toolSchema = z.object({
  name: z.string().min(1),
  group: z.enum(["language", "framework", "model", "infrastructure"]),
  level: z.number().int().min(1).max(5),
  since: z.coerce.string().regex(/^\d{4}(-\d{2}(-\d{2})?)?$/),
  projects: z.array(z.string()).default([]),
  icon: z.string().min(1),
});

export const photoSchema = z.object({
  src: z.string().regex(/^\/[\w./-]+$/),
  alt: z.string().min(1),
  caption: z.string().min(1).max(60),
  place: z.string().optional(),
  focus: z.string().regex(/^\d{1,3}% \d{1,3}%$/).default("50% 50%"),
});

const slugRule = z.string().min(1).regex(/^[a-z0-9-]+$/);

// A domain of AI I write about (content/ai/*.md).
export const domainSchema = z.object({
  slug: slugRule,
  title: z.string().min(1).max(60),
  summary: z.string().max(180),
  icon: z.string().min(1),
  tile: z.coerce.number().int().min(1).max(8),
  status: z.enum(["written", "drafting", "planned"]),
  order: z.coerce.number().int().default(0),
  papers: z.array(z.string()).default([]),
  projects: z.array(z.string()).default([]),
});

// A small experiment, toy or idea (content/experiments/*.md).
export const experimentSchema = z.object({
  slug: slugRule,
  title: z.string().min(1).max(80),
  summary: z.string().max(200),
  kind: z.enum(["experiment", "toy", "idea"]),
  status: z.enum(["idea", "tinkering", "working", "shelved"]),
  date: z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/),
  tags: z.array(z.string()).default([]),
  repo: z.string().url().optional(),
  demo: z.string().optional(),
});

const appImage = z.string().regex(/^[\w-]+\.(webp|png|jpg|svg)$/, "File name only: pictures live in public/apps/<slug>/");
export const appSchema = z.object({
  slug: slugRule,
  order: z.number().int().default(0),
  name: z.string().min(1).max(40),
  soon: z.boolean().default(false),
  tagline: z.string().min(1).max(80),
  summary: z.string().min(1).max(400),
  about: z.array(z.string()).default([]),
  ground: z.enum(["coral", "sky", "lilac", "peach", "pink", "mint", "gold"]),
  code: z.string().url().optional(),
  site: z.string().url().optional(),
  install: z.string().optional(),
  terminal: z.object({ label: z.string(), note: z.string(), command: z.string(), lines: z.array(z.string()) }).optional(),
  shots: z
    .array(z.object({ label: z.string(), note: z.string(), light: appImage, dark: appImage, width: z.number().int(), height: z.number().int() }))
    .default([]),
  facts: z.array(z.object({ name: z.string(), text: z.string() })).max(4).default([]),
});

export const linkSchema = z.object({ label: z.string(), href: z.string().url() });

export const profileSchema = z.object({
  name: z.string().min(1),
  tagline: z.string().min(1),
  bio: z.string().min(1),
  email: z.string().email(),
  links: z.object({
    github: z.string().url(),
    linkedin: z.string().url().optional().nullable(),
    scholar: z.string().url().optional().nullable(),
    cv: z.union([z.string().url(), z.string().regex(/^\/[\w./-]+$/)]).optional().nullable(),
    others: z.array(linkSchema).default([]),
  }),
  showCgpa: z.boolean().default(false),
});

export type Project = z.infer<typeof projectSchema>;
export type Publication = z.infer<typeof publicationSchema>;
export type Post = z.infer<typeof postSchema>;
export type TimelineItem = z.infer<typeof timelineItemSchema>;
export type Tool = z.infer<typeof toolSchema>;
export type Profile = z.infer<typeof profileSchema>;
export type Photo = z.infer<typeof photoSchema>;
export type Domain = z.infer<typeof domainSchema>;
export type Experiment = z.infer<typeof experimentSchema>;
export type App = z.infer<typeof appSchema>;
