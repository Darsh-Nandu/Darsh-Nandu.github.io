"use client";

import { useState } from "react";
import { LIMITS } from "@/lib/projects-data";

/** Widths of the sentences on each page, and which of them help with the question. */
const PAGES = [
  { lines: [0.95, 0.7, 1, 0.6, 0.85], keep: [0, 2, 3] },
  { lines: [0.8, 1, 0.55, 0.9, 0.7], keep: [1, 3] },
  { lines: [1, 0.65, 0.9, 0.75, 0.5], keep: [0, 1, 3] },
  { lines: [0.7, 0.9, 0.8, 0.55, 1], keep: [2, 4] },
];

/** Four passages whose scores you can set. The two limits are the ones in the project's code. */
export function Rag() {
  const [scores, setScores] = useState([0.9, 0.2, 0.5, 0.1]);
  const good = scores.map((s) => s > LIMITS.good);
  const n = good.filter(Boolean).length;
  const none = scores.every((s) => s < LIMITS.bad);
  const say = n
    ? `${n === 1 ? "One passage is" : `${["", "", "Two", "Three", "All four"][n]} passages are`} good enough. Only the useful sentences get through.`
    : none
      ? "Nothing here is useful, so it searches the web instead."
      : "Nothing here is clearly good, so it searches the web before it answers.";
  return (
    <div className="w-full">
      <div className="grid grid-cols-4 gap-3">
        {PAGES.map((p, i) => (
          <div key={i} className="min-w-0">
            <div className="rag-page" data-good={good[i] || undefined}>
              {p.lines.map((w, k) => (
                <i key={k} style={{ width: `${w * 100}%` }} data-keep={(good[i] && p.keep.includes(k)) || undefined} />
              ))}
            </div>
            <div className="pj-range mt-3" style={{ "--v": scores[i] } as React.CSSProperties} data-level={good[i] ? "good" : scores[i] < LIMITS.bad ? "bad" : "mid"}>
              <svg viewBox="0 0 98 14" preserveAspectRatio="none" aria-hidden>
                {Array.from({ length: 10 }, (_, k) => (
                  <rect key={k} x={k * 10} y="0" width="8" height="14" className="pj-sq" data-c={k < Math.round(scores[i] * 10) ? (good[i] ? "green" : scores[i] < LIMITS.bad ? "red" : "orange") : "off"} />
                ))}
              </svg>
              <input type="range" min="0" max="1" step="0.1" value={scores[i]} aria-label={`Score of passage ${i + 1}`} onChange={(e) => setScores((s) => s.map((v, k) => (k === i ? +e.target.value : v)))} />
            </div>
            <p className="mt-1 text-center text-sm font-medium tabular-nums">{scores[i].toFixed(1)}</p>
          </div>
        ))}
      </div>
      <p aria-live="polite" className="pj-say mt-3 min-h-[2.7em]">
        {say}
      </p>
      <p className="pj-note mt-2">Slide the scores. Above {LIMITS.good} a passage is kept. In the project, a language model gives them.</p>
    </div>
  );
}
