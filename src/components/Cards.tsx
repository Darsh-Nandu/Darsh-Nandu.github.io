import Link from "next/link";
import { Arrow } from "@/components/PixelArt";
import { PixelCover } from "@/components/Bits";
import type { Post, TimelineItem } from "@/lib/schemas";

/** Hides unfinished-content markers so drafts never leak into the UI. */
export function clean(text?: string | null) {
  return (text ?? "").replace(/\s*TODO\(content\)[\s\S]*$/, "").trim();
}

export function fmtDate(d: string) {
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function fmtMonth(d: string) {
  const [y, m] = d.split("-");
  return m ? `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(m) - 1]} ${y}` : y;
}

export function PostCard({ post, minutes, index = 0 }: { post: Post; minutes?: number; index?: number }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className={`group block bg-panel border border-line transition-transform duration-150 ease-[steps(3)] hover:-translate-y-1 ${
        index % 2 ? "hover:rotate-[0.8deg]" : "hover:-rotate-[0.8deg]"
      } hover:shadow-[6px_6px_0_var(--ink)]`}
    >
      <PixelCover seed={post.slug} className="block w-full h-36" />
      <div className="p-5">
        <p className="flex items-center gap-2 label text-ink-soft">
          <time dateTime={post.date}>{fmtDate(post.date)}</time>
          {minutes ? (
            <>
              <span className="w-1 h-1 bg-orange" />
              {minutes} min read
            </>
          ) : null}
        </p>
        <h3 className="mt-3 text-xl font-bold leading-snug tracking-tight group-hover:text-accent-text">{post.title}</h3>
        <p className="mt-2 text-sm text-ink-soft leading-relaxed line-clamp-3">{post.summary}</p>
        <div className="mt-4 flex items-end justify-between gap-3">
          <p className="flex flex-wrap gap-1.5">
            {post.tags.slice(0, 3).map((t) => (
              <span key={t} className="chip">
                {t}
              </span>
            ))}
          </p>
          <Arrow size={11} className="shrink-0 transition-transform duration-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      </div>
    </Link>
  );
}

const KIND_COLOR: Record<string, string> = {
  education: "var(--indigo)",
  research: "var(--orange)",
  internship: "var(--cyan)",
  award: "var(--amber)",
  project: "var(--pink)",
  leadership: "var(--red)",
};

/** A changelog-style timeline: each entry is a release of you. */
export function Timeline({ items }: { items: TimelineItem[] }) {
  return (
    <ol className="relative">
      <span aria-hidden className="absolute left-[5px] top-2 bottom-2 w-0.5 bg-line" />
      {items.map((t) => (
        <li key={t.version + t.title} className="relative pl-8 pb-8 last:pb-0">
          <span aria-hidden className="absolute left-0 top-1.5 w-3 h-3" style={{ background: KIND_COLOR[t.kind] ?? "var(--ink)" }} />
          <p className="flex flex-wrap items-center gap-2 label text-ink-soft">
            <span className="text-ink">{t.version}</span>
            <span>
              {fmtMonth(t.start)}
              {t.end && t.end !== t.start ? ` → ${t.end === "present" ? "now" : fmtMonth(t.end)}` : ""}
            </span>
            <span className="chip">{t.kind}</span>
          </p>
          <h3 className="mt-1.5 text-lg font-bold leading-snug">{t.title}</h3>
          <p className="text-sm font-medium text-accent-text">{t.organisation}</p>
          {clean(t.summary) && <p className="mt-1.5 text-sm text-ink-soft max-w-md">{clean(t.summary)}</p>}
        </li>
      ))}
    </ol>
  );
}

export function PageHeader({
  tab,
  title,
  blurb,
  children,
  dot,
  backdrop,
}: {
  tab: string;
  title: string;
  blurb?: string;
  children?: React.ReactNode;
  dot?: string;
  backdrop?: React.ReactNode;
}) {
  return (
    <div className="grid-paper border-b border-line relative overflow-hidden">
      {backdrop}
      <div className="wrap pt-14 pb-12 relative">
        <p className="label text-ink-soft flex items-center gap-2">
          <Link href="/" className="hover:text-accent-text">
            Home
          </Link>
          <span>/</span>
          <span className="text-ink">{tab}</span>
        </p>
        <h1 className="dot mt-5 text-4xl md:text-6xl font-bold tracking-tight leading-[1.02] max-w-4xl" style={{ ["--dot" as string]: dot ?? "var(--orange)" }}>
          {title}
        </h1>
        {blurb && <p className="mt-4 text-lg text-ink-soft max-w-2xl">{blurb}</p>}
        {children}
      </div>
    </div>
  );
}
