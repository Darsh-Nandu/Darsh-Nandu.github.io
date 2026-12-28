"use client";

import { useEffect, useState } from "react";

/* Two stacks of blocks at the edges of the hero that keep rearranging
   themselves. Positions are in blocks: column from the outer edge, row from
   the ground, then the turn in degrees. */
type Spot = [col: number, row: number, turn?: number];
type Step = Record<string, Spot>;

const COLORS: Record<string, string> = { o: "var(--orange)", a: "var(--amber)", r: "var(--red)", s: "var(--amber)", d: "var(--red)" };

const LEFT: Step[] = [
  { o: [0, 0], a: [0, 1], r: [1, 0, 45], s: [2, 0], top: [0, 2] },
  { o: [0, 0], a: [0, 1], r: [1, 0], s: [2, 0], top: [0, 2] },
  { o: [0, 0], a: [0, 1], r: [0, 0], s: [1, 0], top: [0, 2] },
  { o: [0, 0], a: [0, 0], r: [0, 0], s: [1, 0], top: [0, 1] },
  { o: [0, 0], a: [0, 1], r: [0, 0], s: [1, 0], top: [0, 2] },
  { o: [0, 0], a: [0, 1], r: [1, 0], s: [2, 0], top: [0, 2] },
];
const RIGHT: Step[] = [
  { o: [0, 0], a: [0, 1], r: [1, 0, 45], d: [0, 2, 45] },
  { o: [0, 0], a: [0, 1], r: [1, 0], d: [0, 2, 45] },
  { o: [0, 0], a: [0, 0], r: [1, 0], d: [0, 1, 45] },
  { o: [0, 0], a: [0, 0], r: [0, 0], d: [0, 1, 45] },
  { o: [0, 0], a: [0, 0], r: [1, 0], d: [0, 1, 45] },
  { o: [0, 0], a: [0, 1], r: [1, 0], d: [0, 2, 45] },
];

function Tower({ step, side, mascot }: { step: Step; side: "left" | "right"; mascot?: React.ReactNode }) {
  const dir = side === "left" ? 1 : -1;
  return (
    <div className={`tower ${side === "left" ? "left-0" : "right-0"}`}>
      {Object.entries(step).map(([id, [col, row, turn = 0]]) => {
        const move = `translate(calc(var(--u) * ${col * dir}), calc(var(--u) * ${-row}))`;
        if (id === "top")
          return (
            <span key={id} className="tower-item" style={{ transform: move }}>
              {mascot}
            </span>
          );
        return (
          <span key={id} className="tower-item" style={{ transform: move, zIndex: { o: 0, a: 1, d: 1, r: 2, s: 2 }[id] }}>
            <span
              className={`absolute bottom-0 ${side === "left" ? "left-0" : "right-0"} transition-transform duration-700`}
              style={{
                width: id === "s" ? "50%" : "100%",
                height: id === "s" ? "50%" : "100%",
                background: COLORS[id],
                transform: turn ? `rotate(${turn}deg) scale(0.7071)` : "none",
              }}
            />
          </span>
        );
      })}
    </div>
  );
}

export function Towers({ mascot }: { mascot: React.ReactNode }) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (!document.hidden && scrollY < innerHeight) setT((v) => v + 1);
    }, 1300);
    return () => clearInterval(id);
  }, []);
  // The two sides take turns, so something is always moving but never everything.
  return (
    <div aria-hidden className="towers pointer-events-none absolute inset-0 overflow-hidden">
      <Tower side="left" step={LEFT[Math.floor(t / 2) % LEFT.length]} mascot={mascot} />
      <Tower side="right" step={RIGHT[Math.floor((t + 1) / 2) % RIGHT.length]} />
    </div>
  );
}
