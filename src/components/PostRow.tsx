import Link from "next/link";
import { fmtDate } from "@/components/Cards";
import { Sprite } from "@/components/Sprite";
import type { Post } from "@/lib/schemas";
import type { SpriteName } from "@/lib/sprites";

/* The picture and the hover colour (a data-sky name in globals.css) of each
   post. A new post gets the last pair until it has a line here. */
const LOOKS: Record<string, [SpriteName, string]> = {
  "my-first-conference-cods-2026": ["badge", "lilac"],
};
const PLAIN: [SpriteName, string] = ["page", "mint"];

/* The front edge of the hover colour: squares that thin out to the right. */
const EDGE = Array.from({ length: 8 * 14 }, (_, i) => [i % 8, Math.floor(i / 8)])
  .filter(([x, y]) => ((x * 73 + y * 151 + x * y * 37) % 97) / 97 > (x + 0.6) / 8.5)
  .map(([x, y]) => `M${x} ${y}h1.02v1.02h-1.02z`)
  .join("");

/** One post as a ruled row across the page. */
export function PostRow({ post, minutes }: { post: Post; minutes: number }) {
  const [icon, sky] = LOOKS[post.slug] ?? PLAIN;
  return (
    <article className="post-row sky-hero relative border-b border-line" data-sky={sky}>
      <span aria-hidden className="absolute inset-0 overflow-hidden">
        <span className="post-fill">
          <svg viewBox="0 0 8 14" shapeRendering="crispEdges" className="absolute left-full top-0 h-[28rem] w-64">
            <path d={EDGE} fill="var(--sky)" />
          </svg>
        </span>
      </span>
      <div className="frame frame-pad grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-4 py-10 md:gap-x-10 md:py-14 lg:grid-cols-[9.5rem_minmax(0,1fr)_auto]">
        <p className="flex gap-x-3 text-[0.95rem] leading-relaxed text-ink-soft max-lg:col-span-2 lg:row-span-2 lg:flex-col lg:pt-2.5">
          <time dateTime={post.date} className="text-ink">
            {fmtDate(post.date)}
          </time>
          <span>{minutes} min read</span>
        </p>
        <h2 className="text-balance text-[clamp(1.75rem,4vw,3.1rem)] font-medium leading-[1.08] tracking-[-0.035em]">
          <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0 after:z-10">
            {post.title}
          </Link>
        </h2>
        <span aria-hidden className="post-icon grid w-16 justify-items-center self-start md:row-span-2 md:w-28 lg:self-center">
          <Sprite name={icon} px="var(--p)" />
        </span>
        <p className="max-w-[36rem] text-pretty leading-relaxed text-ink-soft max-md:col-span-2 md:text-lg md:leading-relaxed">{post.summary}</p>
      </div>
    </article>
  );
}
