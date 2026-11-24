# darsh-nandu.github.io

My portfolio site: papers, projects, notes on areas of AI I work in, small experiments, and a blog. Live at [darsh-nandu.github.io](https://darsh-nandu.github.io).

It is a static site built with Next.js (App Router, `output: "export"`), TypeScript and Tailwind CSS. The look is pixel art: every icon, sprite and the footer landscape are drawn from text grids in code, with a light and a dark theme.

## Run it locally

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm check      # type-check, lint and unit tests
pnpm build      # static site in out/
```

## Where things live

```
content/             everything on the site that is text or data
  data/              profile, timeline, toolbox, photo captions (YAML)
  research/          papers (BibTeX)
  projects/          project list (JSON) and long write-ups (Markdown)
  posts/             blog posts (Markdown)
  ai/                notes on areas of AI (Markdown)
  experiments/       small experiments (Markdown)
src/app/             pages
src/components/      UI, including the pixel art and the footer scene
src/lib/             content loading and validation (zod schemas)
scripts/             sitemap, RSS and robots.txt generation
```

Adding a post, project or note means adding one file under `content/`. The schemas in `src/lib/schemas.ts` reject a file with missing or malformed fields at build time. `docs/content-guide.md` lists the fields for each type.

## Deploy

Every push to `main` runs the checks, builds the site and publishes `out/` to GitHub Pages through `.github/workflows/deploy.yml`.
