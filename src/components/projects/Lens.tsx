"use client";

import { useEffect, useRef, useState } from "react";
import { LENS } from "@/lib/projects-data";
import { still, useSeen } from "./useSeen";

const LAST = LENS.guess.length - 1;
/** Only the last words of the sentence are shown. */
const FROM = 5;
const show = (t: string) => (t === "\\n" ? "↵" : t);

/** GPT-2 finishing a sentence, read out after each of its layers. */
export function Lens() {
  const box = useRef<HTMLDivElement>(null);
  const seen = useSeen(box, 0.35);
  const [row, setRow] = useState(LAST);
  const [touched, setTouched] = useState(false);
  useEffect(() => {
    if (!seen || touched || still()) return;
    let n = 0;
    const id = window.setInterval(() => {
      setRow(n);
      if (n++ >= LAST) clearInterval(id);
    }, 520);
    return () => clearInterval(id);
  }, [seen, touched]);
  const pick = (r: number) => {
    setTouched(true);
    setRow(r);
  };
  const guess = LENS.guess[row].at(-1)!;
  return (
    <div ref={box} className="lens">
      <p className="lens-line">
        The Eiffel Tower is in the city of{" "}
        <span key={guess} className="lens-word">
          {show(guess)}
        </span>
      </p>
      <label className="lens-pick">
        <span className="tabular-nums">
          After layer <b>{row + 1}</b> of 12
        </span>
        <span className="pj-range" data-level="lens">
          <svg viewBox="0 0 118 14" preserveAspectRatio="none" aria-hidden>
            {LENS.guess.map((_, k) => (
              <rect key={k} x={k * 10} width="8" height="14" className="pj-sq" data-c={k <= row ? "indigo" : "off"} />
            ))}
          </svg>
          <input type="range" min="1" max="12" step="1" value={row + 1} aria-valuetext={`Layer ${row + 1}: ${guess}, ${Math.round(LENS.sure[row].at(-1)! * 100)}% sure`} onChange={(e) => pick(+e.target.value - 1)} />
        </span>
      </label>
      <div aria-hidden className="lens-grid" onPointerLeave={() => setTouched(true)}>
        {LENS.tokens.slice(FROM).map((t, c) => (
          <span key={c} className="lens-head">
            {t}
          </span>
        ))}
        {LENS.guess.map((words, r) =>
          words.slice(FROM).map((w, k) => {
            const c = k + FROM;
            return (
            <span key={`${r}-${c}`} className="lens-cell" data-row={r === row || undefined} data-hot={LENS.sure[r][c] > 0.82 ? 2 : LENS.sure[r][c] > 0.5 ? 1 : undefined} style={{ "--p": `${Math.round(LENS.sure[r][c] * 100)}%` } as React.CSSProperties} data-tip={`After layer ${r + 1}, following “${LENS.tokens[c]}”: ${show(w)}, ${Math.round(LENS.sure[r][c] * 100)}% sure`} onPointerEnter={() => pick(r)}>
              {show(w)}
            </span>
            );
          }),
        )}
      </div>
      <p className="pj-note">GPT-2 small. Each row is one layer’s guess for the next word. Stronger colour, more sure.</p>
    </div>
  );
}
