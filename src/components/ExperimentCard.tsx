import Link from "next/link";
import { Icon } from "@/components/PixelArt";
import type { Experiment } from "@/lib/schemas";

const NOTE = ["#fff3b8", "#ffd9f3", "#d6f6f5", "#e3ddff", "#ffe2c2"];
const TAPE = ["var(--orange)", "var(--indigo)", "var(--cyan)", "var(--pink)", "var(--amber)"];
const TILT = [-1.4, 1, -0.6, 1.6, -1];

const STATUS: Record<Experiment["status"], { label: string; color: string }> = {
  idea: { label: "Just an idea", color: "#7a5cff" },
  tinkering: { label: "Tinkering", color: "#d9730d" },
  working: { label: "It works", color: "#12905f" },
  shelved: { label: "Shelved", color: "#6b6a80" },
};
const KIND_ICON = { experiment: "flask", toy: "steer", idea: "chat" } as const;

export function fmtMonth(d: string) {
  const [y, m] = d.split("-");
  return `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(m) - 1]} ${y}`;
}

export function StatusTag({ status }: { status: Experiment["status"] }) {
  const s = STATUS[status];
  return (
    <span className="label px-1.5 py-0.5 border bg-white/60" style={{ color: s.color, borderColor: s.color }}>
      {s.label}
    </span>
  );
}

/* An experiment as a taped-up lab note: pastel paper, a strip of tape, a
   slight tilt that straightens on hover. Always dark ink on light paper, in
   both themes, the way a real sticky note would be. */
export function ExperimentCard({ exp, index }: { exp: Experiment; index: number }) {
  const external = exp.demo && /^https?:/.test(exp.demo);
  return (
    <article
      className="group relative flex flex-col p-5 pt-7 text-[#11102b] shadow-[5px_5px_0_color-mix(in_srgb,var(--ink)_18%,transparent)] transition-transform duration-150 ease-[steps(3)] rotate-[var(--tilt)] hover:!rotate-0 hover:-translate-y-1"
      style={{ background: NOTE[index % NOTE.length], ["--tilt" as string]: `${TILT[index % TILT.length]}deg` }}
    >
      <span aria-hidden className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-20 h-5 opacity-80" style={{ background: TAPE[index % TAPE.length] }} />
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 label opacity-80" style={{ ["--px-accent" as string]: "#11102b" }}>
          <Icon name={KIND_ICON[exp.kind]} size={16} />
          {exp.kind}
        </span>
        <StatusTag status={exp.status} />
      </div>
      <h3 className="mt-4 text-xl font-bold leading-snug tracking-tight">
        <Link href={`/experiments/${exp.slug}`} className="after:absolute after:inset-0 group-hover:underline decoration-2 underline-offset-4">
          {exp.title}
        </Link>
      </h3>
      <p className="mt-2 text-sm leading-snug opacity-85">{exp.summary}</p>
      <p className="mt-3 flex flex-wrap gap-1.5">
        {exp.tags.map((t) => (
          <span key={t} className="font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 bg-[#11102b]/10">
            {t}
          </span>
        ))}
      </p>
      <div className="mt-auto pt-5 flex items-center justify-between gap-3 text-sm font-semibold">
        <span className="font-mono text-xs opacity-70">{fmtMonth(exp.date)}</span>
        <span className="relative z-10 flex gap-4">
          {exp.demo &&
            (external ? (
              <a href={exp.demo} target="_blank" rel="noopener noreferrer" className="underline decoration-2 underline-offset-4">
                Try it ↗
              </a>
            ) : (
              <Link href={exp.demo} className="underline decoration-2 underline-offset-4">
                Try it
              </Link>
            ))}
          {exp.repo && (
            <a href={exp.repo} target="_blank" rel="noopener noreferrer" className="underline decoration-2 underline-offset-4">
              Code ↗
            </a>
          )}
        </span>
      </div>
    </article>
  );
}
