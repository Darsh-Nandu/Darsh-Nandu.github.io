import Link from "next/link";
import { Arrow } from "@/components/PixelArt";

/* Stair-stepped edge between two bands (ModelScope). Blocks rise from the
   bottom (or hang from the top with `hang`) in the colour of the next band. */
type Step = { l: number; w: number; h: number };
const VARIANTS: Record<string, Step[]> = {
  a: [
    { l: 11, w: 7, h: 16 },
    { l: 18, w: 7, h: 8 },
    { l: 79, w: 21, h: 24 },
    { l: 82, w: 18, h: 48 },
  ],
  b: [
    { l: 0, w: 14, h: 48 },
    { l: 14, w: 14, h: 24 },
    { l: 66, w: 6, h: 12 },
    { l: 72, w: 9, h: 24 },
  ],
  c: [
    { l: 0, w: 9, h: 24 },
    { l: 40, w: 8, h: 12 },
    { l: 48, w: 6, h: 24 },
    { l: 88, w: 12, h: 36 },
  ],
};

export function StepEdge({
  variant = "a",
  color = "var(--night)",
  hang = false,
}: {
  variant?: keyof typeof VARIANTS;
  color?: string;
  hang?: boolean;
}) {
  return (
    <div aria-hidden className="relative h-12 pointer-events-none" style={hang ? { marginBottom: "-3rem" } : { marginTop: "-3rem" }}>
      {VARIANTS[variant].map((s, i) => (
        <div
          key={i}
          className="absolute"
          style={{ left: `${s.l}%`, width: `${s.w}%`, height: s.h, background: color, ...(hang ? { top: 0 } : { bottom: 0 }) }}
        />
      ))}
    </div>
  );
}

/* Mistral-style section tab: filled label with a thin rule to the right edge. */
export function Tab({ children, color = "var(--orange)" }: { children: React.ReactNode; color?: string }) {
  return (
    <div className="flex items-end" style={{ borderBottom: `1px solid ${color}` }}>
      <span className="label px-2 py-1" style={{ background: color, color: "var(--on-accent)" }}>
        {children}
      </span>
    </div>
  );
}

export function SectionHead({
  tab,
  title,
  blurb,
  href,
  linkLabel,
  dot = "var(--orange)",
  tabColor,
}: {
  tab: string;
  title: string;
  blurb?: string;
  href?: string;
  linkLabel?: string;
  dot?: string;
  tabColor?: string;
}) {
  return (
    <header className="mb-10">
      <Tab color={tabColor}>{tab}</Tab>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2
            className="dot text-3xl md:text-[2.75rem] font-bold tracking-tight leading-[1.05]"
            style={{ ["--dot" as string]: dot }}
          >
            {title}
          </h2>
          {blurb && <p className="mt-3 text-ink-soft max-w-xl">{blurb}</p>}
        </div>
        {href && (
          <Link href={href} className="group inline-flex items-center gap-2 font-semibold hover:text-accent-text">
            {linkLabel}
            <Arrow size={11} className="transition-transform duration-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        )}
      </div>
    </header>
  );
}

const STATUS_COLOR: Record<string, string> = {
  Published: "var(--cyan)",
  Accepted: "var(--cyan)",
  "Under review": "var(--amber)",
  Preprint: "var(--pink)",
  Active: "var(--cyan)",
  Research: "var(--amber)",
  Archived: "color-mix(in srgb, var(--ink) 15%, transparent)",
};

export function Status({ children }: { children: string }) {
  const bg = STATUS_COLOR[children] ?? "var(--tint)";
  return (
    <span className="label px-1.5 py-0.5 whitespace-nowrap" style={{ background: bg, color: children === "Archived" ? "var(--ink)" : "var(--on-accent)" }}>
      {children}
    </span>
  );
}

/* Deterministic pixel mosaic used as cover art (no images needed). */
function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
export function PixelCover({ seed, cols = 24, rows = 9, className }: { seed: string; cols?: number; rows?: number; className?: string }) {
  const base = hash(seed);
  const dir = (base >> 4) % 2;
  const cells: React.ReactNode[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const n = (hash(`${seed}:${x}:${y}`) % 1000) / 1000;
      const g = dir ? (x / cols + (rows - y) / rows) / 2 : (x / cols + y / rows) / 2;
      const v = g * 0.75 + n * 0.45;
      const idx = v < 0.38 ? 0 : v < 0.6 ? 1 : v < 0.8 ? 2 : 3;
      if (idx === 0) continue;
      cells.push(<rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} style={{ fill: `var(--b${idx})` }} />);
    }
  }
  return (
    <svg viewBox={`0 0 ${cols} ${rows}`} preserveAspectRatio="none" shapeRendering="crispEdges" className={className} aria-hidden data-band={base % 5} style={{ background: "var(--b0)" }}>
      {cells}
    </svg>
  );
}

/** The band across the top of a post. Narrow screens get fewer columns, so its
 *  squares stay square instead of being squeezed into thin bars. */
export function CoverBand({ seed, rows, className }: { seed: string; rows: number; className: string }) {
  return (
    <div className={className}>
      <PixelCover seed={seed} cols={20} rows={rows} className="size-full sm:hidden" />
      <PixelCover seed={seed} cols={40} rows={rows} className="hidden size-full sm:block lg:hidden" />
      <PixelCover seed={seed} cols={64} rows={rows} className="hidden size-full lg:block" />
    </div>
  );
}
