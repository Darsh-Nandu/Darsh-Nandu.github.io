import type { CSSProperties } from "react";
import { PaintedScene } from "@/components/PaintedScene";
import { REFUSAL_BY_LANGUAGE, REFUSAL_ENGLISH } from "@/lib/refusal";

/** Tallest a bar can be on the monitor, in art pixels. */
const FULL = 40;
const pct = (v: number) => `${Math.round(v * 100)}%`;
const vars = (v: Record<string, number>) => Object.fromEntries(Object.entries(v).map(([k, n]) => [`--${k}`, n])) as CSSProperties;

/** Where each sheet hangs on the wall, in art pixels: left edge and top. */
const SHEETS = [
  [89, 167],
  [131, 170],
  [173, 167],
];

/** The research desk behind the page title. The papers on the wall link to
 *  their rows, and the monitor plots the real averages from the refusal paper. */
export function Desk({ sheets }: { sheets: { name: string; href: string }[] }) {
  const indian = REFUSAL_BY_LANGUAGE.reduce((sum, [, v]) => sum + v, 0) / REFUSAL_BY_LANGUAGE.length;
  const bars = [REFUSAL_ENGLISH, ...REFUSAL_BY_LANGUAGE.map(([, v]) => v).sort((a, b) => b - a)];
  return (
    <PaintedScene scene="desk">
      {sheets.slice(0, SHEETS.length).map((s, i) => (
        <a key={s.href} href={s.href} className="desk-sheet" style={vars({ x: SHEETS[i][0], y: SHEETS[i][1], i })}>
          <span aria-hidden className="desk-paper">
            <span className="desk-day" />
            <span className="desk-night" />
          </span>
          <span className="desk-name">{s.name}</span>
        </a>
      ))}

      <div
        className="desk-screen"
        role="img"
        aria-label={`Share of harmful requests refused, averaged over four models: English ${pct(REFUSAL_ENGLISH)}, average of ${REFUSAL_BY_LANGUAGE.length} Indian languages ${pct(indian)}`}
      >
        <p>
          Refusal rate
          <span style={{ "--key": "#7c72f7" } as CSSProperties}>English {pct(REFUSAL_ENGLISH)}</span>
          <span style={{ "--key": "#ff8204" } as CSSProperties}>Indian {pct(indian)}</span>
        </p>
        {bars.map((v, i) => (
          <i key={i} style={vars({ i, h: Math.max(1, Math.round(v * FULL)) })} />
        ))}
      </div>

      <span aria-hidden className="desk-steam">
        <i />
        <i />
        <i />
      </span>
    </PaintedScene>
  );
}
