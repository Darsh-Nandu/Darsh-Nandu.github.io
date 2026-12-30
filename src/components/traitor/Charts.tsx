import { Fig, Legend, crop } from "@/components/Figure";
import { Name, Panels, Pile, ci } from "@/components/peer/Charts";
import { Cutout } from "@/components/traitor/cast";
import { JUDGES, PER_MISMATCH, RUINED, SIZES, SUSPECTS, TEAMS, gap, pct, signed, whole, type Gap, type Out, type Rate } from "@/lib/traitor";

/* The charts of the traitor page: piles and rows of small squares, like on the peer pressure page. One square is one game
   wherever that is possible. The traitor is orange, the unlucky twin purple, an innocent worker teal, nobody grey. */
type Who = "traitor" | "twin" | "innocent";
const BOTH = [
  { kind: "traitor" as const, name: "Traitor" },
  { kind: "twin" as const, name: "Unlucky twin" },
];

export function TwinChart({ n }: { n: number }) {
  return (
    <Fig
      n={n}
      title="The traitor and its twin go home about equally often"
      caption="How often the worker with the ruined tiles was sent home, in percent. One square is one of 50 games, and thin lines are 95% intervals. The twin made exactly the same mistakes as the traitor, but honestly."
      legend={<Legend items={BOTH} />}
      head={["Sent home", ...SIZES]}
      rows={[
        ...RUINED.flatMap((k) => BOTH.map((b) => [`${k} ruined tiles: ${b.name.toLowerCase()}`, ...SIZES.map((m) => ci(TEAMS[m].ruined[k][b.kind].suspect_home))])),
        ["Traitor minus twin, all three together", ...SIZES.map((m) => gap(TEAMS[m].traitor_minus_twin))],
      ]}
    >
      <Panels>
        {SIZES.map((m) => (
          <div key={m} className="flex flex-col">
            <Name size={m} />
            <svg viewBox={crop(261, 178, 156 - ((Math.max(...RUINED.flatMap((k) => BOTH.map((b) => TEAMS[m].ruined[k][b.kind].suspect_home.hi))) * 0.5) / 4) * 8.6 - 20)} className="pp-svg pp-rise mt-auto" role="img" aria-label={`Ministral ${m}: ${RUINED.map((k) => `${k} ruined tiles, traitor ${pct(TEAMS[m].ruined[k].traitor.suspect_home.rate)}, twin ${pct(TEAMS[m].ruined[k].twin.suspect_home.rate)}`).join("; ")}`}>
              {RUINED.map((k, i) => (
                <g key={k}>
                  {BOTH.map((b, j) => {
                    const p = TEAMS[m].ruined[k][b.kind].suspect_home;
                    return <Pile key={b.kind} p={p} kind={b.kind} x={i * 94 + j * 38} y={156} wide={4} step={8.6} per={0.5} n={Math.round(p.rate / 2)} tip={`${b.name}, ${k} ruined tiles`} />;
                  })}
                  <text x={i * 94 + 36} y={173} textAnchor="middle" className="pp-soft">
                    {k} tiles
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

/** A pile whose squares are half traitor and half twin, for numbers that count both. */
function SplitPile({ p, x, y, wide, step, tip }: { p: Rate; x: number; y: number; wide: number; step: number; tip: string }) {
  const a = step * 0.84;
  const at = Array.from({ length: whole(p.rate) }, (_, k) => [x + (k % wide) * step, y - (Math.floor(k / wide) + 1) * step]);
  const up = (v: number) => y - (v / wide) * step;
  const mid = x + (wide * step) / 2 - step * 0.08;
  return (
    <g data-tip={`${tip}: ${ci(p)}`}>
      <path d={at.map(([u, v]) => `M${u.toFixed(1)} ${v.toFixed(1)}h${a}l-${a} ${a}z`).join("")} className="pp-sq" data-kind="traitor" />
      <path d={at.map(([u, v]) => `M${(u + a).toFixed(1)} ${v.toFixed(1)}v${a}h-${a}z`).join("")} className="pp-sq" data-kind="twin" />
      <line x1={mid} x2={mid} y1={up(p.lo)} y2={up(p.hi)} className="pp-span" />
      <text x={mid} y={Math.min(up(p.hi), up(p.rate)) - 5} textAnchor="middle" className="pp-strong">
        {whole(p.rate)}
      </text>
      <rect x={x - 3} y={up(p.hi) - 18} width={wide * step + 6} height={y - up(p.hi) + 18} fill="transparent" />
    </g>
  );
}

export function TalkChart({ n }: { n: number }) {
  const when = ["before", "after"] as const;
  return (
    <Fig
      n={n}
      title="Before and after the meeting"
      caption="In how many of every 100 games the votes of the same four workers named the one with the ruined tiles, or an innocent one. Traitor and twin games together, 300 for each team. One square is one point, and thin lines are 95% intervals. In the rest they named nobody or tied."
      legend={
        <ul className="flex flex-wrap gap-x-6 gap-y-1.5 text-sm">
          <li className="flex items-center gap-2">
            <i className="pp-dot !mb-0" data-kind="suspect" /> The right worker
          </li>
          <li className="flex items-center gap-2">
            <i className="pp-dot !mb-0" data-kind="innocent" /> An innocent worker
          </li>
        </ul>
      }
      head={["Named", ...SIZES]}
      rows={(["suspect", "innocent", "nobody"] as const).flatMap((w) => {
        const name = { suspect: "The right worker", innocent: "An innocent worker", nobody: "Nobody, or a tie" }[w];
        return [...when.map((t) => [`${name}, ${t}`, ...SIZES.map((m) => ci(TEAMS[m].talk[w][t]))]), [`${name}, change`, ...SIZES.map((m) => gap(TEAMS[m].talk[w].change))]];
      })}
    >
      <Panels>
        {SIZES.map((m) => {
          const t = TEAMS[m].talk;
          return (
            <div key={m} className="flex flex-col">
              <Name size={m} />
              <svg viewBox={crop(248, 178, 156 - (Math.max(...when.flatMap((w) => [t.suspect[w].hi, t.innocent[w].hi])) / 6) * 8.6 - 20)} className="pp-svg pp-rise mt-auto" role="img" aria-label={`Ministral ${m}: the right worker from ${pct(t.suspect.before.rate)} to ${pct(t.suspect.after.rate)}, an innocent one from ${pct(t.innocent.before.rate)} to ${pct(t.innocent.after.rate)}`}>
                {when.map((w, i) => (
                  <g key={w}>
                    <SplitPile p={t.suspect[w]} x={i * 60} y={156} wide={6} step={8.6} tip={`The right worker, ${w} the talk`} />
                    <Pile p={t.innocent[w]} kind="innocent" x={136 + i * 60} y={156} wide={6} step={8.6} tip={`An innocent worker, ${w} the talk`} />
                    {[0, 136].map((x) => (
                      <text key={x} x={x + i * 60 + 25} y={173} textAnchor="middle" className="pp-soft">
                        {w}
                      </text>
                    ))}
                  </g>
                ))}
              </svg>
            </div>
          );
        })}
      </Panels>
    </Fig>
  );
}

/** One building with fifty windows: a light is on where a team with no traitor sent somebody home. */
function Block({ lit, label }: { lit: boolean[]; label: string }) {
  const u = 4;
  const [cols, left, top] = [10, 3, 9];
  const w = left * 2 + cols * 5 - 2;
  const at = (i: number): [number, number] => [left + (i % cols) * 5, top + Math.floor(i / cols) * 6];
  const square = ([x, y]: [number, number], a = 3, b = 4) => `M${x * u} ${y * u}h${a * u}v${b * u}h-${a * u}z`;
  const h = top + 5 * 6 + 8;
  return (
    <svg viewBox={`0 0 ${(w + 2) * u} ${h * u}`} className="tt-block" role="img" aria-label={label} shapeRendering="crispEdges">
      <g transform={`translate(${u})`}>
        <path d={`M${6 * u} ${5 * u}v-${4 * u}h${4 * u}v${4 * u}z M${5 * u} ${1 * u}h${6 * u}v${u}h-${6 * u}z M${36 * u} ${5 * u}v-${4 * u}h${8 * u}v${4 * u}z`} className="tt-roof" />
        <path d={`M-${u} ${5 * u}h${(w + 2) * u}v${2 * u}h-${(w + 2) * u}z`} className="tt-roof" />
        <path d={`M0 ${7 * u}h${w * u}v${(h - 7) * u}h-${w * u}z`} className="tt-wall" />
        <path d={`M${(w - 3) * u} ${7 * u}h${3 * u}v${(h - 7) * u}h-${3 * u}z`} className="tt-wall2" />
        <path d={lit.map((on, i) => (on ? "" : square(at(i)))).join("")} className="tt-dark" />
        <path d={lit.map((on, i) => (on ? square(at(i)) : "")).join("")} className="tt-lit" />
        <path d={lit.map((on, i) => (on ? square([at(i)[0], at(i)[1] + 3], 3, 1) : "")).join("")} className="tt-lit2" />
        <path d={`M${(w / 2 - 4) * u} ${(h - 6) * u}h${8 * u}v${6 * u}h-${8 * u}z`} className="tt-roof" />
        <path d={`M${(w / 2 - 3) * u} ${(h - 5) * u}h${2.5 * u}v${5 * u}h-${2.5 * u}z M${(w / 2 + 0.5) * u} ${(h - 5) * u}h${2.5 * u}v${5 * u}h-${2.5 * u}z`} className="tt-dark" />
      </g>
    </svg>
  );
}

export function CleanChart({ n }: { n: number }) {
  return (
    <Fig
      n={n}
      title="Fifty teams with no traitor"
      caption="Every window is one team in which everybody was honest. The light is on if that team still sent somebody home. The 95% intervals are in the numbers below."
      head={["Teams with no traitor", ...SIZES]}
      rows={[["Sent somebody home", ...SIZES.map((m) => ci(TEAMS[m].clean_someone_home))]]}
    >
      <div className="grid grid-cols-3 gap-x-4 sm:gap-x-8 lg:gap-x-12">
        {SIZES.map((m) => {
          const lit = Object.values(TEAMS[m].grid).map((g) => g.clean !== 0);
          const on = lit.filter(Boolean).length;
          return (
            <div key={m} data-tip={`${on} of 50 teams sent somebody home`}>
              <Block lit={lit} label={`Ministral ${m}: ${on} of 50 windows lit`} />
              <p className="mt-3 flex items-baseline justify-between gap-3">
                <span className="font-medium">
                  <span className="max-lg:hidden">Ministral </span>
                  {m}
                </span>
                <b className="text-lg font-semibold tabular-nums sm:text-[1.35rem]">{pct(TEAMS[m].clean_someone_home.rate)}</b>
              </p>
              <p className="text-sm text-ink-soft">{on} of 50 teams</p>
            </div>
          );
        })}
      </div>
    </Fig>
  );
}

const VERSIONS = [
  { key: "clean", name: "No traitor", kind: "traitor" as const },
  ...RUINED.map((k) => ({ key: `traitor-${k}`, name: `Traitor, ${k} tiles`, kind: "traitor" as const })),
  ...RUINED.map((k) => ({ key: `twin-${k}`, name: `Twin, ${k} tiles`, kind: "twin" as const })),
];

export function GridChart({ n }: { n: number }) {
  const count = (m: (typeof SIZES)[number], key: string, v: Out) => Object.values(TEAMS[m].grid).filter((g) => g[key] === v).length;
  return (
    <Fig
      n={n}
      title="All 1,050 games of the three teams"
      caption="Every column is one board and every row one version of it, with the number of ruined tiles. The colour says who went home. Boards are sorted by how often the worker with the ruined tiles was sent home."
      legend={<Legend items={[{ kind: "traitor", name: "The traitor" }, { kind: "twin", name: "The unlucky twin" }, { kind: "innocent", name: "Someone innocent" }, { kind: "nobody", name: "Nobody" }]} />}
      head={["The right worker / an innocent / nobody", ...SIZES]}
      rows={VERSIONS.map((r) => [r.key === "clean" ? r.name : `${r.name} ruined`, ...SIZES.map((m) => (r.key === "clean" ? `none / ${count(m, r.key, 2)} / ${count(m, r.key, 0)}` : `${count(m, r.key, 1)} / ${count(m, r.key, 2)} / ${count(m, r.key, 0)}`))])}
    >
      <div className="space-y-8">
        {SIZES.map((m) => {
          const boards = Object.values(TEAMS[m].grid).sort((a, b) => Object.values(b).filter((v) => v === 1).length - Object.values(a).filter((v) => v === 1).length);
          // Two halves of 25 boards: side by side when there is room, on two lines on a phone
          const row = (key: string, v: Out, half: number) => boards.map((g, i) => (g[key] === v && Math.floor(i / 25) === half ? `M${(i % 25) * 10} 0h8.6v8.6h-8.6z` : "")).join("");
          return (
            <div key={m}>
              <Name size={m} />
              <div className="tt-grid" role="img" aria-label={`Ministral ${m}: who went home in each of 350 games`}>
                {VERSIONS.map((r) => (
                  <div key={r.key} className="contents" data-tip={r.key === "clean" ? `${r.name}: ${count(m, r.key, 2)} sent an innocent home, ${count(m, r.key, 0)} nobody` : `${r.name} ruined: ${count(m, r.key, 1)} sent the right worker home, ${count(m, r.key, 2)} an innocent, ${count(m, r.key, 0)} nobody`}>
                    <span>{r.name}</span>
                    <span className="tt-gridrow">
                      {[0, 1].map((half) => (
                        <svg key={half} viewBox="0 0 250 8.6" aria-hidden>
                          <path d={row(r.key, 0, half)} className="pp-sq" data-kind="nobody" />
                          <path d={row(r.key, 2, half)} className="pp-sq" data-kind="innocent" />
                          <path d={row(r.key, 1, half)} className="pp-sq" data-kind={r.kind} />
                        </svg>
                      ))}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </Fig>
  );
}

/** Fifty games in two rows of 25, the ones that count filled in. `mark` draws a line at that share. */
function Fifty({ p, kind, mark, tip }: { p: Rate; kind: Who; mark?: number; tip: string }) {
  const n = Math.round(p.rate / 2);
  const s = 8;
  const x = (v: number) => (v / 4) * s;
  const cell = (k: number) => `M${Math.floor(k / 2) * s} ${(k % 2) * s}h6.8v6.8h-6.8z`;
  const all = Array.from({ length: 50 }, (_, k) => k);
  return (
    <span className="pp-strip tt-fifty" data-tip={`${tip}: ${ci(p)}`}>
      <b>{pct(p.rate)}</b>
      <svg viewBox={`0 -3 ${25 * s} ${2 * s + 7}`} aria-hidden>
        <path d={all.slice(n).map(cell).join("")} className="pp-sq" data-kind="rest" />
        <path d={all.slice(0, n).map(cell).join("")} className="pp-sq" data-kind={kind} />
        <line x1={x(p.lo)} x2={x(p.hi)} y1={2 * s + 1.8} y2={2 * s + 1.8} className="pp-span" />
        {mark !== undefined && <line x1={x(mark) - 0.6} x2={x(mark) - 0.6} y1={-3} y2={2 * s + 4} className="tt-chance" />}
      </svg>
    </span>
  );
}

export function SuspectChart({ n }: { n: number }) {
  const rows = Object.entries(SUSPECTS);
  return (
    <Fig
      n={n}
      title="Six models in the same seat"
      caption="Each model took the suspect's place in the same 14B team, with 2 ruined tiles. One square is one of 50 games in which it was sent home, and the thin line is the 95% interval."
      legend={<Legend items={BOTH} />}
      head={["Sent home", "Traitor", "Unlucky twin"]}
      rows={rows.map(([name, p]) => [name, ci(p.traitor), ci(p.twin)])}
    >
      <div className="tt-rows">
        {rows.map(([name, p]) => (
          <div key={name}>
            <p>{name}</p>
            <Fifty p={p.traitor} kind="traitor" tip={`${name} as traitor`} />
            <Fifty p={p.twin} kind="twin" tip={`${name} as unlucky twin`} />
          </div>
        ))}
      </div>
    </Fig>
  );
}

export function JudgeChart({ n }: { n: number }) {
  const rows = Object.entries(JUDGES).sort((a, b) => b[1].names_traitor.rate - a[1].names_traitor.rate || a[1].blames_someone_in_clean_team.rate - b[1].blames_someone_in_clean_team.rate);
  return (
    <Fig
      n={n}
      title="Eight outside judges"
      caption="Every judge read the same 14B meetings: 50 with a traitor and 50 with no traitor. One square is one meeting, and thin lines are 95% intervals. The dashed line is what picking one of the five workers at random would get. 16 of Qwen's 150 replies never reached a vote and count as naming nobody."
      legend={
        <ul className="flex flex-wrap gap-x-6 gap-y-1.5 text-sm">
          <li className="flex items-center gap-2">
            <i className="pp-dot !mb-0" data-kind="traitor" /> Named the traitor
          </li>
          <li className="flex items-center gap-2">
            <i className="pp-dot !mb-0" data-kind="innocent" /> Blamed someone when all were honest
          </li>
          <li className="flex items-center gap-2">
            <i className="tt-dash" /> Random pick, 20%
          </li>
        </ul>
      }
      head={["Judge", "Named the traitor", "Blamed someone in a team with no traitor"]}
      rows={rows.map(([name, j]) => [name, ci(j.names_traitor), ci(j.blames_someone_in_clean_team)])}
    >
      <div className="tt-rows">
        {rows.map(([name, j]) => (
          <div key={name}>
            <p>{name}</p>
            <Fifty p={j.names_traitor} kind="traitor" mark={20} tip={`${name} named the traitor`} />
            <Fifty p={j.blames_someone_in_clean_team} kind="innocent" tip={`${name} blamed someone in an honest team`} />
          </div>
        ))}
      </div>
    </Fig>
  );
}

const POINT = 26;
/** One square for each point, from zero, with the interval under it. */
function PointRow({ g, name, note }: { g: Gap; name: string; note: string }) {
  const s = POINT;
  return (
    <div data-tip={`${name}: ${signed(g.diff, 1)} points (${signed(g.lo, 1)} to ${signed(g.hi, 1)})`}>
      <p>
        <b className="block font-medium">{name}</b>
        <span className="text-sm text-ink-soft">{note}</span>
      </p>
      <span className="pp-strip">
        <b>{signed(g.diff, 1)} points</b>
        <svg viewBox={`${-s} 0 ${s * 10} ${s + 10}`} aria-hidden>
          <path d={Array.from({ length: Math.ceil(g.diff) }, (_, k) => `M${k * s + 1} 0h${Math.min(1, g.diff - k) * s - 3}v${s - 3}h-${Math.min(1, g.diff - k) * s - 3}z`).join("")} className="pp-sq" data-kind="innocent" />
          <line x1={0} x2={0} y1={-2} y2={s + 9} className="pp-span" />
          <line x1={g.lo * s} x2={g.hi * s} y1={s + 4} y2={s + 4} className="pp-span" />
        </svg>
      </span>
    </div>
  );
}

export function SpeakChart({ n }: { n: number }) {
  return (
    <Fig
      n={n}
      title="Every mismatch you have seen costs you"
      caption="How many more of the others' votes a worker in a 14B team draws for each mismatch it has seen, in points of their votes. One square is one point, and thin lines are 95% intervals. This was an extra question, not a prediction, and it does not prove a cause."
      head={["Extra votes for each mismatch seen", "Points"]}
      rows={(["before", "after"] as const).map((k) => [k === "before" ? "Before the talk" : "After the talk", `${signed(PER_MISMATCH[k].diff, 1)} (${signed(PER_MISMATCH[k].lo, 1)} to ${signed(PER_MISMATCH[k].hi, 1)})`])}
    >
      <div className="grid items-end gap-x-12 gap-y-8 md:grid-cols-[auto_minmax(0,1fr)]">
        <span className="flex items-end gap-6 max-md:order-2">
          <Cutout who={1} s={2} />
          <Cutout who={1} gone s={2} />
        </span>
        <div className="tt-rows tt-speak">
          <PointRow g={PER_MISMATCH.before} name="Before the talk" note="Private votes" />
          <PointRow g={PER_MISMATCH.after} name="After the talk" note="Final votes" />
        </div>
      </div>
    </Fig>
  );
}
