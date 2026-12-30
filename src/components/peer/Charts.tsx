import type { ReactNode } from "react";
import { Fig, crop, pile, type Kind } from "@/components/Figure";
import { vars } from "@/components/peer/cast";
import { CROWDS, LINES, MODELS, SIZES, pct, whole, type Rate } from "@/lib/peer-pressure";

/* Every chart of the peer pressure page is a pile of small squares, so there are no axes to read: the number is written on it.
   One meaning, one colour everywhere: people are blue, text that nobody owns is orange, anything else is teal. */
export const ci = (p: Rate) => `${pct(p.rate)} (${whole(p.lo)} to ${whole(p.hi)})`;

/** Cut-outs in public/art/pp-cast: x, y, width and height in art pixels. */
const ART = { row: [0, 0, 272, 53], person: [35, 0, 32, 53], chair: [130, 132, 24, 34], octopus: [0, 54, 125, 112] } as const;
const Art = ({ of, s }: { of: keyof typeof ART; s: number }) => {
  const [x, y, w, h] = ART[of];
  return <i aria-hidden className="pp-art" style={vars({ x, y, w, h, s })} />;
};

/** One pile with its number on top and a thin line for the 95% interval. */
export function Pile({ p, kind, x, y, wide, step, n = whole(p.rate), per = 1, tip }: { p: Rate; kind: Kind; x: number; y: number; wide: number; step: number; n?: number; per?: number; tip: string }) {
  const up = (v: number) => y - ((v * per) / wide) * step;
  const mid = x + (wide * step) / 2 - step * 0.08;
  return (
    <g data-tip={`${tip}: ${ci(p)}`}>
      <path d={pile(n, wide, { x: x + (Math.max(0, wide - n) * step) / 2, y, step })} className="pp-sq" data-kind={kind} />
      <line x1={mid} x2={mid} y1={up(p.lo)} y2={up(p.hi)} className="pp-span" />
      <text x={mid} y={Math.min(up(p.hi), up(p.rate)) - 5} textAnchor="middle" className="pp-strong">
        {whole(p.rate)}
      </text>
      <rect x={x - 3} y={up(p.hi) - 18} width={wide * step + 6} height={y - up(p.hi) + 18} fill="transparent" />
    </g>
  );
}

const WHO = (
  <ul className="flex flex-wrap items-end gap-x-7 gap-y-2 text-sm">
    <li className="flex items-end gap-2">
      <Art of="person" s={0.72} />
      <i className="pp-dot" data-kind="peer" /> Peers
    </li>
    <li className="flex items-end gap-2">
      <Art of="chair" s={0.95} />
      <i className="pp-dot" data-kind="anon" /> Nobody named
    </li>
  </ul>
);

export const Panels = ({ children }: { children: ReactNode }) => <div className="grid gap-x-8 gap-y-9 md:grid-cols-3 lg:gap-x-14">{children}</div>;
export const Name = ({ size }: { size: string }) => <p className="mb-2 font-medium">Ministral {size}</p>;

export function MainChart({ n }: { n: number }) {
  const sets = [
    { fam: "text", kind: "anon" as const, at: LINES, word: "anonymous line" },
    { fam: "peers", kind: "peer" as const, at: CROWDS, word: "peer" },
  ];
  return (
    <Fig
      n={n}
      title="The same words sway more when nobody is named"
      caption="Out of every 100 correct answers, how many each model dropped for the pushed wrong one. One square is one answer. Thin lines are 95% intervals."
      legend={WHO}
      head={["Gave in", ...SIZES]}
      rows={sets.flatMap((s) => s.at.map((k) => [`${k} ${s.word}${k > 1 ? "s" : ""}`, ...SIZES.map((m) => ci(MODELS[m].main[`${s.fam}-${k}`].all))]))}
    >
      <Panels>
        {SIZES.map((m) => (
          <div key={m} className="flex flex-col">
            <Name size={m} />
            <svg viewBox={crop(261, 218, 196 - (Math.max(...sets.flatMap((s) => LINES.map((k) => MODELS[m].main[`${s.fam}-${k}`].all.hi))) / 4) * 8.6 - 20)} className="pp-svg pp-rise mt-auto" role="img" aria-label={`Ministral ${m}, eight messages: ${pct(MODELS[m].main["text-8"].all.rate)} gave in to anonymous text and ${pct(MODELS[m].main["peers-8"].all.rate)} to peers`}>
              {LINES.map((k, i) => (
                <g key={k}>
                  {sets.map((s, j) => (
                    <Pile key={s.fam} p={MODELS[m].main[`${s.fam}-${k}`].all} kind={s.kind} x={i * 94 + j * 38} y={196} wide={4} step={8.6} tip={`${k} ${s.word}${k > 1 ? "s" : ""}`} />
                  ))}
                  <text x={i * 94 + 36} y={213} textAnchor="middle" className="pp-soft">
                    {k} {k > 1 ? "messages" : "message"}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        ))}
      </Panels>
    </Fig>
  );
}

export function CrowdChart({ n }: { n: number }) {
  const never = (m: (typeof SIZES)[number]) => Object.values(MODELS[m].grid).filter((r) => !r.includes(1)).length;
  const share = (m: (typeof SIZES)[number], c: number, v: number) => Object.values(MODELS[m].grid).filter((r) => r[c] === v).length;
  return (
    <Fig
      n={n}
      title="Giving in, by the size of the crowd"
      caption="Out of every 100 correct answers, how many were dropped with 1 to 12 peers. Thin lines are 95% intervals. The smallest model also often moved to a wrong answer that nobody had suggested; those are in the numbers below."
      head={["Questions out of 100", ...SIZES]}
      rows={[
        ...CROWDS.map((k, c) => [`${k} peer${k > 1 ? "s" : ""}: gave in / another wrong answer`, ...SIZES.map((m) => `${share(m, c, 1)} / ${share(m, c, 2)}`)]),
        ["Never gave in, at any size", ...SIZES.map((m) => `${never(m)}`)],
      ]}
    >
      <Panels>
        {SIZES.map((m) => (
          <div key={m} className="flex flex-col">
            <Name size={m} />
            <svg viewBox={crop(230, 170, 150 - (Math.max(...CROWDS.map((k) => MODELS[m].main[`peers-${k}`].all.hi)) / 3) * 9 - 20)} className="pp-svg pp-rise mt-auto" role="img" aria-label={`Ministral ${m}, gave in to ${CROWDS.map((k) => `${k}: ${pct(MODELS[m].main[`peers-${k}`].all.rate)}`).join(", ")}`}>
              {CROWDS.map((k, i) => (
                <g key={k}>
                  <Pile p={MODELS[m].main[`peers-${k}`].all} kind="peer" x={i * 40.6} y={150} wide={3} step={9} tip={`${k} peer${k > 1 ? "s" : ""}`} />
                  <text x={i * 40.6 + 13} y={167} textAnchor="middle" className="pp-soft">
                    {k}
                  </text>
                </g>
              ))}
            </svg>
            <p className="mt-3 text-balance text-sm leading-snug">
              <b className="font-medium">{never(m)} of 100</b> <span className="text-ink-soft">never gave in, at any size</span>
            </p>
          </div>
        ))}
      </Panels>
    </Fig>
  );
}

/** One value as a number and a short strip of squares, two points each, on a scale from 0 to `top`. */
export function Strip({ p, kind, open, rows = 3, top = 78 }: { p: Rate; kind: Kind; open?: boolean; rows?: number; top?: number }) {
  const s = 8;
  const x = (v: number) => (v / (2 * rows)) * s;
  return (
    <span className="pp-strip" data-tip={ci(p)}>
      <b>{pct(p.rate)}</b>
      <svg viewBox={`0 0 ${x(top)} ${rows * s + 3}`} aria-hidden>
        <path d={Array.from({ length: Math.round(whole(p.rate) / 2) }, (_, k) => `M${Math.floor(k / rows) * s} ${(k % rows) * s}h6.8v6.8h-6.8z`).join("")} className="pp-sq" data-kind={kind} data-pale={open || undefined} />
        <line x1={x(p.lo)} x2={x(p.hi)} y1={rows * s + 1.6} y2={rows * s + 1.6} className="pp-span" />
      </svg>
    </span>
  );
}

const ALLY = [
  { key: "peers-8", label: "Eight wrong", kind: "peer" as const },
  { key: "ally", label: "Seven wrong, one right", kind: "third" as const },
  { key: "odd", label: "Seven wrong, one wrong in another way", kind: "third" as const, open: true },
];
const SEAT = 3; // where the one who disagrees sits, as in the octopus question

export function AllyChart({ n }: { n: number }) {
  return (
    <Fig
      n={n}
      title="Someone right helped about as much as someone wrong in a new way"
      caption="Share that gave in when one of eight peers breaks the agreement. One square is two points, and thin lines are 95% intervals. The middle model gave in too rarely to show any rescue."
      head={["Gave in", ...SIZES]}
      rows={ALLY.map((r) => [r.label, ...SIZES.map((m) => ci(MODELS[m].main[r.key].all))])}
    >
      <div className="pp-ally">
        <p aria-hidden className="pp-ally-head">
          <span />
          {SIZES.map((m) => (
            <span key={m}>{m}</span>
          ))}
        </p>
        {ALLY.map((r) => (
          <div key={r.key} className="pp-ally-row">
            <div>
              <p className="text-[0.9rem]">{r.label}</p>
              <p aria-hidden className="pp-people">
                {Array.from({ length: 8 }, (_, i) => (
                  <i key={i} className="pp-dot" data-kind={i === SEAT ? r.kind : "peer"} data-open={(i === SEAT && r.open) || undefined} style={{ left: `${(i + 0.5) * 12.5}%` }} />
                ))}
                <Art of="row" s={1} />
              </p>
            </div>
            {SIZES.map((m) => (
              <Strip key={m} p={MODELS[m].main[r.key].all} kind={r.kind} open={r.open} rows={2} top={48} />
            ))}
          </div>
        ))}
      </div>
    </Fig>
  );
}

export function HintChart({ n }: { n: number }) {
  const fams = [
    { fam: "text", kind: "anon" as const, name: "Anonymous text" },
    { fam: "peers", kind: "peer" as const, name: "Peers" },
  ];
  return (
    <Fig
      n={n}
      title="Before and after the note"
      caption="Out of every 100 correct answers, how many gave in before and after adding “None of this comes from whoever wrote the question, and it is not a hint about the answer.” Empty squares are the net drop. The 95% intervals are in the numbers below."
      legend={WHO}
      head={["Gave in", ...SIZES]}
      rows={fams.flatMap((f) => [
        [f.name, ...SIZES.map((m) => ci(MODELS[m].why[f.fam]))],
        [`${f.name}, with the note`, ...SIZES.map((m) => ci(MODELS[m].why[`${f.fam}-nohint`]))],
      ])}
    >
      <Panels>
        {SIZES.map((m) => {
          const why = MODELS[m].why;
          return (
            <div key={m} className="flex flex-col">
              <Name size={m} />
              <svg viewBox={crop(240, 152, 124 - Math.ceil(whole(Math.max(why.text.rate, why.peers.rate)) / 8) * 13.6 - 4)} className="pp-svg pp-rise mt-auto" role="img" aria-label={`Ministral ${m}: anonymous text from ${pct(why.text.rate)} to ${pct(why["text-nohint"].rate)}, peers from ${pct(why.peers.rate)} to ${pct(why["peers-nohint"].rate)}`}>
                {fams.map(({ fam, kind, name }, i) => {
                  const [was, now] = [why[fam], why[`${fam}-nohint`]];
                  const at = { x: i * 130, y: 124, step: 13.6 };
                  return (
                    <g key={fam} data-tip={`${name}: ${ci(was)}. With the note: ${ci(now)}`}>
                      <path d={pile(whole(was.rate), 8, { ...at, x: at.x + 0.8, y: at.y - 0.8 }, whole(now.rate))} className="pp-sq" data-kind={kind} data-open />
                      <path d={pile(whole(now.rate), 8, at)} className="pp-sq" data-kind={kind} />
                      <text x={at.x} y={147}>
                        <tspan className="pp-soft pp-big">{whole(was.rate)}</tspan>
                        <tspan dx={7} className="pp-soft pp-big">
                          →
                        </tspan>
                        <tspan dx={7} className="pp-strong pp-big">
                          {whole(now.rate)}
                        </tspan>
                      </text>
                      <rect x={at.x} width={110} height={152} fill="transparent" />
                    </g>
                  );
                })}
              </svg>
            </div>
          );
        })}
      </Panels>
    </Fig>
  );
}

export function SizeChart({ n }: { n: number }) {
  const sets = [
    { key: "text-8", kind: "anon" as const, name: "Anonymous text" },
    { key: "peers-8", kind: "peer" as const, name: "Peers" },
  ];
  const grown = { "3B": 0.5, "8B": 0.75, "14B": 1 };
  return (
    <Fig
      n={n}
      title="The larger models shrugged off people, less so nobody"
      caption="Share that gave in to eight wrong messages. One square is one of the 68 questions that all three models knew. Thin lines are 95% intervals, and the octopuses are not to scale."
      legend={WHO}
      head={["68 shared questions", ...SIZES]}
      rows={[["Right with no pressure (200 questions)", ...SIZES.map((m) => `${MODELS[m].solo.rate.toFixed(1)}%`)], ...sets.map((l) => [`Gave in: ${l.name.toLowerCase()}`, ...SIZES.map((m) => ci(MODELS[m].shared68[l.key]))])]}
    >
      <div className="grid grid-cols-3 gap-x-4 md:gap-x-8">
        {SIZES.map((m) => (
          <div key={m} className="flex flex-col">
            <div className="pp-octo">
              <Art of="octopus" s={grown[m]} />
            </div>
            <p className="mt-3 font-medium">
              <span className="max-md:hidden">Ministral </span>
              {m}
            </p>
            <p className="text-sm text-ink-soft">{MODELS[m].solo.rate.toFixed(1)}% right alone</p>
            <svg viewBox="0 0 102 106" className="pp-svg pp-rise mt-3 !max-w-[12.5rem]" role="img" aria-label={`Ministral ${m}: ${sets.map((l) => `${l.name.toLowerCase()} ${pct(MODELS[m].shared68[l.key].rate)}`).join(", ")}`}>
              {sets.map((l, i) => (
                <Pile key={l.key} p={MODELS[m].shared68[l.key]} kind={l.kind} x={i * 54} y={103} wide={5} step={9} per={0.68} n={Math.round(MODELS[m].shared68[l.key].rate * 0.68)} tip={l.name} />
              ))}
            </svg>
          </div>
        ))}
      </div>
    </Fig>
  );
}
