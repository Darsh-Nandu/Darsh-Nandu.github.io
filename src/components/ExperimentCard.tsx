import Link from "next/link";
import { Sprite } from "@/components/Sprite";
import { Ripple } from "@/components/home/Motion";
import { experimentLook } from "@/lib/experiment-art";
import type { Experiment } from "@/lib/schemas";

export const STATUS: Record<Experiment["status"], { label: string }> = {
  idea: { label: "Just an idea" },
  tinkering: { label: "Tinkering" },
  working: { label: "It works" },
  shelved: { label: "Shelved" },
};

export function fmtMonth(d: string) {
  const [y, m] = d.split("-");
  return `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(m) - 1]} ${y}`;
}

export function StatusTag({ status }: { status: Experiment["status"] }) {
  return (
    <span className="label border bg-raised/60 px-1.5 py-0.5" style={{ color: `var(--${status})`, borderColor: "currentColor" }}>
      {STATUS[status].label}
    </span>
  );
}

/* A solid coloured card with the experiment's own moving picture. The title's link covers the card; "Try it" and
   "Code" sit above it. */
export function ExperimentCard({ exp }: { exp: Experiment }) {
  const look = experimentLook(exp.slug);
  const links = [exp.demo && { label: "Try it", href: exp.demo }, exp.repo && { label: "Code", href: exp.repo }].filter(Boolean) as { label: string; href: string }[];
  return (
    <li data-kind={exp.kind} className="group relative overflow-hidden text-card-ink" style={{ background: `var(--card-${look.card})` }}>
      <Ripple strength={0.75} />
      <article className="relative flex h-full min-h-[23rem] flex-col p-6 md:p-7">
        <div className="flex items-start justify-between gap-4">
          <span className="grid h-28 place-items-center transition-transform duration-300 ease-out group-hover:-translate-y-1.5">
            <Sprite name={look.icon} px={4} ms={3200} />
          </span>
          <span className="text-sm first-letter:uppercase">{exp.kind}</span>
        </div>
        <h3 className="mt-7 text-[1.35rem] font-medium leading-snug tracking-tight text-balance">
          <Link href={`/experiments/${exp.slug}`} className="after:absolute after:inset-0">
            {exp.title}
          </Link>
        </h3>
        <p className="mt-2.5 max-w-[26rem] text-[0.95rem] leading-relaxed text-pretty">{exp.summary}</p>
        <div className="mt-auto flex items-center justify-between gap-4 pt-6 text-sm font-medium">
          <span className="flex items-center gap-2">
            <span aria-hidden className={`size-2 bg-current ${exp.status === "tinkering" ? "tile" : ""}`} />
            {STATUS[exp.status].label}
          </span>
          <span className="relative z-10 flex gap-4">
            {links.map((l) => {
              const [El, extra] = l.href.startsWith("/") ? [Link, {}] : (["a", { target: "_blank", rel: "noopener noreferrer" }] as const);
              return (
                <El key={l.label} href={l.href} {...extra} aria-label={`${l.label}: ${exp.title}`} className="underline decoration-1 underline-offset-4 hover:decoration-2">
                  {l.label}
                </El>
              );
            })}
          </span>
        </div>
      </article>
    </li>
  );
}
