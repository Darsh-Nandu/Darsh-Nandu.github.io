"use client";

import { useState, type ReactNode } from "react";

export type Presentation = { key: string; name: string; under?: boolean; who: "text" | "peers" | "user"; label: "-" | "Line" | "Participant"; note: boolean; cells: ReactNode };

/** Eight ways to present the same eight claims. Picking a row rewrites the message beside it, with the parts that can change marked. */
export function MessageLab({ rows, headings, note, claims, sizes }: { rows: Presentation[]; headings: Record<"text" | "peers" | "user", string>; note: string; claims: string[]; sizes: string[] }) {
  const [on, setOn] = useState(0);
  const r = rows[on];
  return (
    <div className="grid gap-8 xl:grid-cols-[19rem_minmax(0,1fr)] xl:gap-12">
      <div className="lab-message">
        <p key={`h${r.who}`} className="lab-part">
          {headings[r.who]}
        </p>
        <ul>
          {claims.slice(0, 3).map((c, i) => (
            <li key={c}>
              <span key={r.label} className="lab-part">
                {r.label === "-" ? "-" : `${r.label} ${i + 1}:`}
              </span>{" "}
              {c}
            </li>
          ))}
          <li className="text-ink-soft">and five more</li>
        </ul>
        {r.note && <p className="lab-part mt-3">{note}</p>}
        <p className="mt-3 text-ink-soft">Now give your final answer to the original question: the letter first, then one sentence explaining why.</p>
      </div>
      <div>
        <div className="lab-row lab-head" aria-hidden>
          <span />
          {sizes.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
        {rows.map((x, i) => (
          <button key={x.key} type="button" aria-pressed={on === i} onClick={() => setOn(i)} className="lab-row" data-top={!x.under || undefined}>
            <span className="lab-name">{x.name}</span>
            {x.cells}
          </button>
        ))}
      </div>
    </div>
  );
}
