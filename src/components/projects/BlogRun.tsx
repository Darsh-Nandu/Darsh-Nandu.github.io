"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { POST, RUN } from "@/lib/projects-data";
import { still, useSeen } from "./useSeen";

/** Where each step starts, counted in squares of about ten seconds. */
const STEPS = RUN.reduce<{ step: (typeof RUN)[number]; from: number; to: number }[]>((all, step) => {
  const from = all.at(-1)?.to ?? 0;
  return [...all, { step, from, to: from + ("squares" in step ? step.squares : 0) }];
}, []);
const TOTAL = STEPS.at(-1)!.to;
const STOPS = STEPS.filter((s) => "stop" in s.step).map((s) => s.from);
const WAITS = RUN.flatMap((s) => ("stop" in s ? [s.stop] : []));
const [, , , OUTLINE, , WRITE, EDIT] = STEPS;
const time = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;
const LINES = [1, 0.7, 0.92, 0.55, 1, 0.8, 0.95, 0.5];
const PER = LINES.length / POST.parts.length;

/** A recorded run played back: the page on the left is written while the squares of each step fill up. */
export function BlogRun() {
  const box = useRef<HTMLDivElement>(null);
  const seen = useSeen(box);
  const timer = useRef(0);
  const [at, setAt] = useState(TOTAL);
  const [waits, setWaits] = useState(false);

  const go = useCallback((from: number) => {
    clearTimeout(timer.current);
    const jump = still();
    let n = from;
    const tick = () => {
      n = jump ? (STOPS.find((s) => s > n) ?? TOTAL) : n + 1;
      setAt(n);
      const stop = STOPS.includes(n);
      setWaits(stop);
      if (stop) timer.current = window.setTimeout(tick, 2600);
      else if (n < TOTAL) timer.current = window.setTimeout(tick, 75);
    };
    setWaits(false);
    setAt(from);
    timer.current = window.setTimeout(tick, 200);
  }, []);

  useEffect(() => {
    if (!seen || still()) return;
    const start = window.setTimeout(() => go(0), 0);
    return () => {
      clearTimeout(start);
      clearTimeout(timer.current);
    };
  }, [seen, go]);

  const done = at >= TOTAL;
  return (
    <div ref={box} className="run">
      <div className="run-paper" aria-hidden>
        <p data-on={at >= OUTLINE.to || undefined}>{POST.title}</p>
        {POST.parts.map((part, k) => (
          <div key={part}>
            <b data-on={at >= OUTLINE.to || undefined}>{part}</b>
            {LINES.slice(k * PER, k * PER + PER).map((w, j) => {
              const line = k * PER + j + 1;
              const written = at >= WRITE.from + (line * (WRITE.to - WRITE.from)) / LINES.length;
              const edited = at >= EDIT.from + (line * (EDIT.to - EDIT.from)) / LINES.length;
              return <i key={j} style={{ width: `${w * 100}%` }} data-on={edited ? "edited" : written ? "written" : undefined} />;
            })}
          </div>
        ))}
      </div>
      <ol className="run-steps">
        {STEPS.map(
          ({ step, from, to }) =>
            "name" in step && (
              <li key={step.name}>
                <span className="flex justify-between gap-2">
                  <span>{step.name}</span>
                  <span className="tabular-nums opacity-70">{time(step.s)}</span>
                </span>
                <svg viewBox="0 0 290 9" aria-hidden>
                  {Array.from({ length: to - from }, (_, k) => (
                    <rect key={k} x={k * 10} width="8.4" height="8.4" className="pj-sq" data-c={at > from + k ? "red" : "off"} />
                  ))}
                </svg>
              </li>
            ),
        )}
      </ol>
      <div className="run-foot">
        <button type="button" className="pj-key" onClick={() => go(waits ? at : 0)} disabled={!waits && !done}>
          {waits ? "Go on" : done ? "Run it again" : "Working"}
        </button>
        <p className="pj-note">{waits ? WAITS[STOPS.indexOf(at)] : "A real run of 11 minutes. One square is 10 seconds."}</p>
      </div>
    </div>
  );
}
