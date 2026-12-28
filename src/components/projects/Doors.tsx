"use client";

import { useState, type CSSProperties } from "react";
import { answer, ROUTES, type Who } from "@/lib/projects-data";

const PEOPLE: { who: Who; name: string }[] = [
  { who: "nobody", name: "Not signed in" },
  { who: "user", name: "A user" },
  { who: "admin", name: "An admin" },
];

/** Three routes as three doors. Each opens only for the roles its code lets through. */
export function Doors() {
  const [who, setWho] = useState<Who>("user");
  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-center gap-1" role="group" aria-label="Who is asking">
        {PEOPLE.map((p) => (
          <button key={p.who} type="button" className="pj-key" aria-pressed={who === p.who} onClick={() => setWho(p.who)}>
            {p.name}
          </button>
        ))}
      </div>
      <div className="doors" aria-live="polite">
        <div className="doors-art" aria-hidden>
          <span className="desk-day" />
          <span className="desk-night" />
          {ROUTES.map((r, i) => (
            <span key={r.path} className="door" data-open={answer(r, who).code === 200 || undefined} style={{ "--x": 6 + i * 61 } as CSSProperties}>
              <span className="desk-day" />
              <span className="desk-night" />
            </span>
          ))}
        </div>
        <ul>
          {ROUTES.map((r) => {
            const a = answer(r, who);
            return (
              <li key={r.path} title={a.text}>
                <code>{r.path}</code>
                <b data-ok={a.code === 200 || undefined}>{a.code}</b>
              </li>
            );
          })}
        </ul>
      </div>
      <p className="pj-note mt-2 text-center">The real answers of three routes. 200 lets you in.</p>
    </div>
  );
}
