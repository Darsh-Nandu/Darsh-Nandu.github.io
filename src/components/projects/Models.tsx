"use client";

import { useEffect, useRef, useState } from "react";
import { DIGITS, FOLDS, LOOKBACK, SAMPLE } from "@/lib/projects-data";
import { still, useSeen } from "./useSeen";

/* ---------- MiniGPT ---------- */
const WIDE = 24;
/** The sample in rows of 24 letters, broken between words. Every letter keeps its place in the text. */
const ROWS = (() => {
  const rows: { ch: string; i: number }[][] = [];
  let i = 0;
  for (const line of SAMPLE.split("\n")) {
    let row: { ch: string; i: number }[] = [];
    for (const word of line.split(" ")) {
      if (row.length && row.length + word.length > WIDE) {
        rows.push(row);
        row = [];
      }
      for (const ch of word) row.push({ ch, i: i++ });
      if (row.length < WIDE && i < SAMPLE.length) row.push({ ch: " ", i });
      i++; // the space, or the end of the line
    }
    rows.push(row);
  }
  return rows;
})();

export function Letters() {
  const box = useRef<HTMLDivElement>(null);
  const seen = useSeen(box);
  const [typed, setTyped] = useState(SAMPLE.length);
  const [over, setOver] = useState<number | null>(null);
  useEffect(() => {
    if (!seen || still()) return;
    let n = 0;
    const id = window.setInterval(() => {
      setTyped(n);
      if (n++ >= SAMPLE.length) clearInterval(id);
    }, 34);
    return () => {
      clearInterval(id);
      setTyped(SAMPLE.length);
    };
  }, [seen]);
  const now = over ?? typed - 1;
  const point = (e: React.PointerEvent) => {
    const i = (e.target as HTMLElement).dataset.i;
    setOver(i === undefined ? null : +i);
  };
  return (
    <div ref={box} className="letters">
      <p className="sr-only">{`A sample it wrote after 2,000 steps on Tiny Shakespeare: ${SAMPLE}`}</p>
      <div aria-hidden className="letters-grid" onPointerMove={point} onPointerDown={point} onPointerLeave={() => setOver(null)}>
        {ROWS.map((row, r) =>
          Array.from({ length: WIDE }, (_, c) => {
            const cell = row[c];
            if (!cell) return <span key={`${r}-${c}`} />;
            const { i, ch } = cell;
            const state = i >= typed ? "blank" : i === now ? "now" : i > now ? "ahead" : i >= now - LOOKBACK ? "back" : "lost";
            return (
              <span key={`${r}-${c}`} data-i={i} data-s={state}>
                {i < typed ? ch : ""}
              </span>
            );
          }),
        )}
      </div>
      <p className="pj-note mt-4">Its own writing after 2,000 steps on Tiny Shakespeare. Pick a letter: the shaded ones are what it could look back at.</p>
    </div>
  );
}

/* ---------- LoRA ---------- */
const PER = 10;
export function Adapter() {
  const box = useRef<HTMLDivElement>(null);
  const seen = useSeen(box);
  const [on, setOn] = useState(false);
  const [touched, setTouched] = useState(false);
  useEffect(() => {
    if (!seen || touched) return;
    const id = window.setTimeout(() => setOn(true), 1300);
    return () => clearTimeout(id);
  }, [seen, touched]);
  const counts = on ? DIGITS.on : DIGITS.off;
  const sum = counts.reduce((a, b) => a + b, 0);
  const pick = (v: boolean) => {
    setTouched(true);
    setOn(v);
  };
  const H = 214;
  return (
    <div ref={box} className="w-full">
      <div className="flex items-start justify-between gap-4">
        <p className="pj-say">{on ? "Trained on nines: every nine is right, the rest gets worse." : "The original model. Nine is its weakest digit."}</p>
        <div className="flex shrink-0 gap-1" role="group" aria-label="Add-on">
          <button type="button" className="pj-key" aria-pressed={!on} onClick={() => pick(false)}>
            Off
          </button>
          <button type="button" className="pj-key" aria-pressed={on} onClick={() => pick(true)}>
            On
          </button>
        </div>
      </div>
      <svg viewBox={`0 0 494 ${H}`} className="pj-chart mt-4" role="img" aria-label={`Wrong answers for each digit with the add-on ${on ? "on" : "off"}: ${counts.map((c, d) => `${d}: ${c}`).join(", ")}`}>
        {counts.map((c, d) => {
          const most = Math.ceil(Math.max(DIGITS.off[d], DIGITS.on[d]) / PER);
          const n = Math.ceil(c / PER);
          const x = d * 50;
          return (
            <g key={d}>
              {Array.from({ length: most }, (_, k) => (
                <rect key={k} x={x + (k % 5) * 9} y={H - 27 - Math.floor(k / 5) * 9} width="7.6" height="7.6" className="pj-sq pj-hop" data-c={d === 9 ? "orange" : "blue"} data-on={k < n || undefined} style={{ transitionDelay: `${(on ? k : most - k) * 5}ms` }} />
              ))}
              <text x={x + 22} y={H - 22 - Math.ceil(n / 5) * 9} textAnchor="middle" className="pj-num pj-small">
                {c}
              </text>
              <text x={x + 22} y={H - 2} textAnchor="middle" className="pj-digit">
                {d}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="pj-note mt-3">
        Wrong answers for each digit, {sum.toLocaleString("en-US")} in all out of 10,000. One square is up to {PER}.
      </p>
    </div>
  );
}

/* ---------- Knowledge distillation ---------- */
const WHO = [
  { key: "teacher", name: "Teacher", c: "red" },
  { key: "student", name: "Student", c: "indigo" },
  { key: "twin", name: "Twin", c: "ink" },
] as const;
export function Distilled() {
  const [k, setK] = useState(0);
  const fold = FOLDS[k];
  return (
    <div className="w-full">
      <div className="grid grid-cols-3 gap-[6%]">
        {WHO.map((m) => {
          const v = fold[m.key];
          return (
            <div key={m.key}>
              <p className="flex items-baseline justify-between text-sm font-medium">
                {m.name} <span className="text-2xl leading-none tracking-[-0.03em] tabular-nums">{Math.round(v)}</span>
              </p>
              <svg viewBox="0 0 98.4 98.4" aria-hidden className="pj-chart mt-2">
                {Array.from({ length: 100 }, (_, n) => (
                  <rect key={n} x={(n % 10) * 10} y={90 - Math.floor(n / 10) * 10} width="8.4" height="8.4" className="pj-sq" data-c={n < Math.round(v) ? m.c : "off"} style={{ transitionDelay: `${n * 3}ms` }} />
                ))}
              </svg>
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-1" role="group" aria-label="Test split">
        {FOLDS.map((f, i) => (
          <button key={f.name} type="button" className="pj-key" aria-pressed={i === k} aria-label={i ? `Test split ${f.name}` : "Average of five splits"} onClick={() => setK(i)}>
            {f.name}
          </button>
        ))}
      </div>
      <p className="pj-note mt-3">Right answers out of 100 on made-up data: the average, or one of five test splits. A hint, not proof.</p>
    </div>
  );
}
