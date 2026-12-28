import Link from "next/link";
import type { TimelineItem } from "@/lib/schemas";

/** Hides unfinished-content markers so drafts never leak into the UI. */
export function clean(text?: string | null) {
  return (text ?? "").replace(/\s*TODO\(content\)[\s\S]*$/, "").trim();
}

export function fmtDate(d: string) {
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function fmtMonth(d: string) {
  const [y, m] = d.split("-");
  return m ? `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(m) - 1]} ${y}` : y;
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
