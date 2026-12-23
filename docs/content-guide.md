# Content Guide

How to add content to the portfolio. Adding a project, paper, or post means adding **one file**;
no code changes are required. Run `pnpm check` to validate before committing.

## Add a project

Create one entry in `content/projects/index.json` (a JSON array, one object per project). Required
fields (validated by Zod at build time):

- `slug` (lowercase, numbers, hyphens), `title`, `summary` (max 140 chars), `category`,
  `status` ("Active" | "Research" | "Archived"), `year`, `tags`, `links`, `icon` (name from the
  icon kit), `tile` (1–6), `featured` (boolean), `order`, `stack`.
- Archived items also need `retired` and `alternative`.

Example:

```json
{
  "slug": "my-project",
  "title": "My Project",
  "summary": "One-line description.",
  "category": "Agents",
  "status": "Active",
  "year": 2026,
  "tags": ["typescript", "langgraph"],
  "links": { "repository": "https://github.com/Darsh-Nandu/my-project", "demo": null, "paper": null },
  "icon": "graph-nodes",
  "tile": 2,
  "featured": false,
  "order": 1,
  "stack": ["TypeScript", "LangGraph"]
}
```

Icon names must exist in `src/icons/*.txt`; `tile` must be 1–6. At most 8 projects may be
`featured`.

## Add a blog post

Create `content/posts/<slug>.md` with YAML frontmatter:

```markdown
---
title: My Post
date: 2026-11-01
summary: A short summary.
tags: ["agents", "steering"]
draft: false
hasMath: false
---

# My Post

Body in Markdown. Mathematics via KaTeX when `hasMath: true`.
```

`draft: true` keeps it out of production. Reading time is computed automatically.

## Add a publication

Add an entry to `content/research/publications.bib` (BibTeX), then add `status`,
`abstract`, and `topics` fields to that entry:

```
@article{darsh2026example,
  author = {Darsh Nandu},
  title = {Example Paper},
  journal = {Example Journal},
  year = {2026},
  entrytype = {article},
  status = {Published},
  abstract = {Summary here.},
  topics = {knowledge graphs, AI}
}
```

## Add timeline / toolbox / profile

Edit `content/data/timeline.yaml`, `content/data/toolbox.yaml`, or
`content/data/profile.yaml`. Each is validated by its Zod schema at build time.

## Build & validate

```
pnpm check        # type-check + lint + unit tests
pnpm build        # static export + generates sitemap.xml, robots.txt, rss.xml
```

The build fails with a clear message (naming the file and field) if any content file is invalid,
and fails if any `TODO(content)` remains in production.

## Hide or show Projects, AI notes and the CV

- **Projects / AI notes:** a section is hidden when its folder starts with an underscore. They are
  `src/app/_projects` and `src/app/_ai` now. Rename them to `projects` and `ai` to bring them back. Menus,
  home page, search, footer and sitemap follow by themselves.
- **CV:** move `hidden/Darsh_Nandu_Resume.pdf` to `public/` and set `links.cv` in
  `content/data/profile.yaml` to `/Darsh_Nandu_Resume.pdf`.
