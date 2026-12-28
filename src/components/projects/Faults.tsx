"use client";

import { useState } from "react";
import { FAULTS } from "@/lib/projects-data";

/** The fault map of a sample table: one line for each column, from the first row to the last. */
export function Faults() {
  const [k, setK] = useState(6);
  const now = FAULTS[k];
  return (
    <div className="w-full">
      <div role="group" aria-label="Columns of the table">
        {FAULTS.map((f, i) => (
          <button key={f.column} type="button" className="fault" aria-pressed={i === k} aria-label={`${f.column}: ${f.rows} rows at fault`} onClick={() => setK(i)} onPointerEnter={(e) => e.pointerType === "mouse" && setK(i)}>
            <span className="fault-name">{f.column}</span>
            <svg viewBox="0 0 382.4 14" preserveAspectRatio="none" aria-hidden>
              {[...f.map].map((d, x) => (
                <rect key={x} x={x * 8} width="6.4" height="14" className="pj-sq" data-c={d === "0" ? "off" : "red"} opacity={d === "0" ? undefined : 0.42 + (+d / 9) * 0.58} />
              ))}
            </svg>
            <span className="fault-count">{f.rows || "–"}</span>
          </button>
        ))}
      </div>
      <p aria-live="polite" className="pj-say mb-1 mt-3 min-h-[2.7em]">
        {now.what}
      </p>
      <p className="pj-note">Its sample of 2,400 orders, with faults planted on purpose. One mark is 50 rows.</p>
    </div>
  );
}
