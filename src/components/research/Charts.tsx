import type { ReactNode } from "react";
import { crop, pile, type Kind } from "@/components/Figure";

/* The square charts of the paper pages. They are built from plain numbers, so any paper can use them. */

export type Item = { name: string; n: number; text?: string; kind: Kind; pale?: boolean };
const say = (i: Item) => `${i.name}: ${i.text ?? i.n}`;

/** Piles side by side on one line, each with its number on top. The drawing is only as tall as its tallest pile and stands at
 *  the bottom of a flex column, so all panels of a figure share one scale and one ground line. */
export function Piles({ items, wide = 5, step = 8, gap = 10, label, className = "" }: { items: Item[]; wide?: number; step?: number; gap?: number; label: string; className?: string }) {
  const w = wide * step;
  const y = Math.ceil(Math.max(...items.map((i) => Math.round(i.n))) / wide) * step + 22;
  return (
    <svg viewBox={crop(items.length * (w + gap) - gap, y + 1, 0)} className={`pp-svg pp-rise mt-auto ${className}`} role="img" aria-label={`${label}. ${items.map(say).join(", ")}`}>
      {items.map((it, i) => {
        const x = i * (w + gap);
        const n = Math.round(it.n);
        const rows = Math.ceil(n / wide);
        return (
          <g key={it.name} data-tip={say(it)}>
            <path d={pile(n, wide, { x: x + (Math.max(0, wide - n) * step) / 2, y, step })} className="pp-sq" data-kind={it.kind} data-pale={it.pale || undefined} />
            {n === 0 && <line x1={x + w * 0.3} x2={x + w * 0.7} y1={y - 1} y2={y - 1} className="pp-span" />}
            <text x={x + w / 2 - step * 0.08} y={y - rows * step - 6} textAnchor="middle" className="pp-strong">
              {it.text ?? n}
            </text>
            <rect x={x} y={y - rows * step - 20} width={w} height={rows * step + 20} fill="transparent" />
          </g>
        );
      })}
    </svg>
  );
}

/** One hundred squares: the filled ones count, the faint ones are the rest. */
export function Hundred({ n, kind, name }: { n: number; kind: Kind; name: string }) {
  const at = { x: 0, y: 100, step: 10 };
  return (
    <div data-tip={`${name}: ${n.toFixed(1)} of 100`}>
      <svg viewBox="0 0 98.4 100" className="block h-auto w-full" aria-hidden>
        <path d={pile(100, 10, at, Math.round(n))} className="pp-sq" data-kind="rest" />
        <path d={pile(Math.round(n), 10, at)} className="pp-sq pp-rise" data-kind={kind} />
      </svg>
      <p className="mt-3 text-[1.4rem] font-medium leading-none tracking-[-0.03em] tabular-nums md:text-[2rem]">{Math.round(n)}%</p>
      <p className="mt-1.5 text-sm leading-snug text-ink-soft">{name}</p>
    </div>
  );
}

/** A share as a number and a strip of squares, `each` points to a square. */
export function Share({ v, kind, name, mark = "", each = 2 }: { v: number; kind: Kind; name: string; mark?: string; each?: number }) {
  const s = 8;
  const wide = 50 / each;
  const n = Math.round((v * 100) / each);
  return (
    <span className="rp-share" data-tip={`${name}: ${+(v * 100).toFixed(1)}%`}>
      <b>
        {Math.round(v * 100)}%{mark}
      </b>
      <svg viewBox={`0 0 ${wide * s} ${2 * s}`} aria-hidden>
        <path d={Array.from({ length: n }, (_, k) => `M${Math.floor(k / 2) * s} ${(k % 2) * s}h6.8v6.8h-6.8z`).join("")} className="pp-sq" data-kind={kind} />
        <rect width={wide * s} height={2 * s} fill="transparent" />
      </svg>
    </span>
  );
}

/** Squares to the left of a middle line for less, to the right for more: 0.02 each, on a scale of 0.4 both ways. */
export function Change({ d, kind, pale, name }: { d: number; kind: Kind; pale?: boolean; name: string }) {
  const s = 9;
  const n = Math.round(Math.abs(d) / 0.02);
  const mid = 10 * s + 3;
  return (
    <svg viewBox={`0 0 ${mid * 2} ${2 * s + 6}`} className="block h-auto w-full max-w-[24rem]" aria-hidden data-tip={`${name}: d = ${d.toFixed(3)}`}>
      <path d={Array.from({ length: n }, (_, k) => `M${(d < 0 ? mid - 3.2 - (Math.floor(k / 2) + 1) * s + 1.4 : mid + 3.2 + Math.floor(k / 2) * s).toFixed(1)} ${(k % 2) * s + 3.6}h7.6v7.6h-7.6z`).join("")} className="pp-sq" data-kind={kind} data-pale={pale || undefined} />
      <line x1={mid} x2={mid} y1={0} y2={2 * s + 6} className="pp-span" />
      <rect width={mid * 2} height={2 * s + 6} fill="transparent" />
    </svg>
  );
}

/** A plain list of squares, `wide` to a row, coloured in runs. */
export function Field({ runs, wide, className = "", label }: { runs: { n: number; kind: Kind; pale?: boolean; name: string }[]; wide: number; className?: string; label: string }) {
  const all = runs.flatMap((r) => Array.from({ length: r.n }, () => r));
  const s = 10;
  return (
    <svg viewBox={`0 0 ${wide * s - 1.6} ${Math.ceil(all.length / wide) * s - 1.6}`} className={`block h-auto w-full ${className}`} role="img" aria-label={label}>
      {runs.map((r) => (
        <path key={r.name} data-tip={r.name} d={all.map((x, k) => (x === r ? `M${(k % wide) * s} ${Math.floor(k / wide) * s}h8.4v8.4h-8.4z` : "")).join("")} className="pp-sq" data-kind={r.kind} data-pale={r.pale || undefined} />
      ))}
    </svg>
  );
}

/** What a paper does not show, in the experiment page's layout. */
export const Limits = ({ items }: { items: [string, ReactNode][] }) => (
  <dl className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
    {items.map(([k, v]) => (
      <div key={k}>
        <dt className="font-medium">{k}</dt>
        <dd className="mt-1 text-[0.95rem] leading-relaxed text-ink-soft text-pretty">{v}</dd>
      </div>
    ))}
  </dl>
);

/** The one thing to take away, in large type. */
export const Closing = ({ children }: { children: ReactNode }) => (
  <section className="border-b border-line">
    <p className="frame frame-pad py-12 text-[clamp(1.35rem,2.6vw,2.1rem)] font-medium leading-snug tracking-[-0.02em] text-pretty md:py-16">
      <span className="block max-w-[58rem]">{children}</span>
    </p>
  </section>
);
