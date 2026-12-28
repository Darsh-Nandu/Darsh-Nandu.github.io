"use client";

import { useEffect, useRef, useState } from "react";
import { still, useSeen } from "@/components/projects/useSeen";

const FACTS = [
  { slot: "CUSTOMER_NAME", value: "Asha" },
  { slot: "PRODUCT", value: "kettle" },
  { slot: "ORDER_ID", value: "401" },
];
const BEFORE = ["Hi, this is ", ". The ", " from order ", " arrived broken."];
const AFTER = ["I am so sorry, ", ". A new ", " for order ", " is on its way."];
const STEPS = [
  { key: "Facts in", words: BEFORE, out: false, note: "The customer writes. Facts are found." },
  { key: "Facts out", words: BEFORE, out: true, note: "They wait in a small graph. Placeholders take their places." },
  { key: "Tone set", words: AFTER, out: true, note: "The model replies, with its tone steered." },
  { key: "Facts back", words: AFTER, out: false, note: "The stored values are looked up, not guessed." },
];

/** The method of the steering paper on one made-up message. It plays once by itself. */
export function SteerSteps() {
  const box = useRef<HTMLDivElement>(null);
  const seen = useSeen(box);
  const [at, setAt] = useState(0);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!seen || !auto || at === STEPS.length - 1 || still()) return;
    const t = setTimeout(() => setAt(at + 1), at ? 2300 : 1500);
    return () => clearTimeout(t);
  }, [seen, auto, at]);

  return (
    <div ref={box} className="pp">
      <div className="grid">
        {STEPS.map((s, i) => (
          <p key={s.key} aria-hidden={i !== at} data-on={i === at || undefined} className="steer-line">
            {s.words.map((w, k) => (
              <span key={w}>
                {w}
                {FACTS[k] && (s.out ? <span className="rp-slot">{FACTS[k].slot}</span> : <b className="rp-fact">{FACTS[k].value}</b>)}
              </span>
            ))}
          </p>
        ))}
      </div>
      <ul aria-label="The graph" className="steer-graph" data-on={at > 0 || undefined}>
        {FACTS.map((f, i) => (
          <li key={f.slot} style={{ transitionDelay: `${i * 90}ms` }}>
            <span>{f.slot}</span>
            <b style={{ transitionDelay: `${i * 90}ms` }}>{f.value}</b>
          </li>
        ))}
      </ul>
      <p aria-live="polite" className="pj-say mt-4 min-h-[2.7em]">
        {STEPS[at].note}
      </p>
      <div role="group" aria-label="Steps" className="mt-2 flex flex-wrap gap-1.5">
        {STEPS.map((s, i) => (
          <button
            key={s.key}
            type="button"
            className="pj-key"
            aria-pressed={i === at}
            onClick={() => {
              setAuto(false);
              setAt(i);
            }}
          >
            {s.key}
          </button>
        ))}
      </div>
      <p className="pj-note mt-3">A made-up message, to show the method.</p>
    </div>
  );
}
