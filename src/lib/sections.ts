import { existsSync } from "node:fs";
import { join } from "node:path";

/* A section is shown when its page folder exists. To hide one, put an underscore
   in front of its folder (src/app/projects -> src/app/_projects): Next.js then
   builds no pages for it, and every menu, link and search result drops it.
   Remove the underscore to bring it back. */
const has = (name: string) => existsSync(join(process.cwd(), "src", "app", name));

export const SHOW = { projects: has("projects"), ai: has("ai") };

/** True for a link into a section that is hidden right now. */
export const isHidden = (href: string) =>
  (!SHOW.projects && /^\/projects(\/|$)/.test(href)) || (!SHOW.ai && /^\/ai(\/|$)/.test(href));
