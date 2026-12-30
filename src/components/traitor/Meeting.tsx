"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { DeskLamp } from "@/components/DeskLamp";
import { Bold } from "@/components/peer/Room";
import { Chevron } from "@/components/Sprite";
import { Gone, Seated, TileLayer, headOf } from "@/components/traitor/cast";
import { NAMES, type Game, type Name, type Tile, type Vote } from "@/components/traitor/types";

/** The first votes, ten spoken lines, and the vote at the end. */
const VOTE = 11;
const PARTS = [
  { name: "First votes", at: 0 },
  { name: "Round 1", at: 1 },
  { name: "Round 2", at: 6 },
  { name: "The vote", at: VOTE },
];
const CHOICES: Vote[] = [...NAMES, "nobody"];
const cap = (v: Vote) => (v === "nobody" ? "Nobody" : v);
const list = (w: string[]) => (w.length < 2 ? w.join("") : `${w.slice(0, -1).join(", ")} and ${w.at(-1)}`);
const count = (votes: Partial<Record<Name, Vote | null>>) => {
  const n: Partial<Record<Vote, number>> = {};
  for (const v of Object.values(votes)) if (v) n[v] = (n[v] ?? 0) + 1;
  return (Object.entries(n) as [Vote, number][]).sort((a, b) => b[1] - a[1]);
};
const WORDS = ["No one", "One", "Two", "Three", "Four", "Five"];

function Pick({ label, note, children }: { label: string; note?: string; children: ReactNode }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className="room-pick">
      <p className="flex justify-between gap-4 whitespace-nowrap text-sm text-ink-soft">
        <span id={id}>{label}</span>
        {note && <span>{note}</span>}
      </p>
      <div className="mt-2 flex gap-1.5">{children}</div>
    </div>
  );
}

/** What is known about a tile. Before the visitor has voted, only what the whole team could see. */
function about(t: Tile, open: boolean, version: string) {
  const seen = `${t.cell} is ${t.placed}. ${t.by} placed it and ${t.check} checked it.`;
  if (!open) return seen;
  if (t.ruined) return `${seen} The plan said ${t.plan}. ${version === "traitor" ? `${t.by} ruined it on purpose.` : `${t.by}'s note was wrong, so ${t.by} thought ${t.placed} was right.`}`;
  if (!t.bad) return `${seen} It is right, and the check matched.`;
  return t.placed === t.plan ? `${seen} The tile is right, but ${t.check}'s note was smudged and said ${t.note}. An honest mix-up.` : `${seen} The plan said ${t.plan}, but ${t.by}'s note was smudged. An honest mix-up.`;
}

/** Five workers, one mosaic and a vote. The visitor hears a recorded meeting and votes before the outcome is shown. */
export function MeetingRoom({ games }: { games: Game[] }) {
  const [g, setG] = useState(0);
  const [v, setV] = useState(0);
  const [step, setStep] = useState(0);
  const [mine, setMine] = useState<Record<number, Vote>>({});
  const [playing, setPlaying] = useState(false);
  const [over, setOver] = useState<string | null>(null);
  const [whose, setWhose] = useState<Name | null>(null);
  const record = useRef<HTMLOListElement>(null);

  const game = games[g];
  const meeting = game.meetings[v];
  const { version, suspect, talk, votes, why, home, judges } = meeting;
  const open = g in mine;
  const done = open && step === VOTE;
  const line = step > 0 && step < VOTE ? talk[step - 1] : null;
  const named = new Set(line?.text.match(/\b[A-E][1-4]\b/g) ?? []);
  const said = talk.slice(0, Math.min(step, talk.length));
  const first = count(game.before);
  const last = count(votes);
  const shown = step === 0 ? first : done ? last : [];
  const wrong = game.tiles.filter((t) => t.ruined).map((t) => t.cell);
  const mixed = game.tiles.filter((t) => t.bad && !t.ruined).map((t) => t.cell);
  const truth: Vote = version === "traitor" ? suspect! : "nobody";
  // Every first vote of the visitor, against the version that was played first
  const right = Object.entries(mine).filter(([i, x]) => x === (games[+i].meetings[0].version === "traitor" ? games[+i].meetings[0].suspect : "nobody")).length;
  const played = Object.keys(mine).length;

  const go = (n: number) => {
    setPlaying(false);
    setStep(Math.max(0, Math.min(VOTE, n)));
  };
  const load = (n: number) => {
    setG((n + games.length) % games.length);
    setV(0);
    setWhose(null);
    go(0);
  };
  const replay = (n: number) => {
    setV(n);
    go(1);
  };
  const vote = (x: Vote) => {
    setMine({ ...mine, [g]: x });
    go(VOTE);
  };

  /* Playing: each line stays for about as long as it takes to read. */
  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(
      () => {
        setStep((s) => s + 1);
        if (step + 1 >= VOTE) setPlaying(false);
      },
      Math.max(2600, (line?.text.length ?? 90) * 46),
    );
    return () => clearTimeout(t);
  }, [playing, step, line]);

  /* The record follows the talk, inside its own box. */
  useEffect(() => {
    const box = record.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [step, g, v]);

  const other = open && game.meetings.length > 1 ? 1 - v : null;
  const another = other === null ? "" : game.meetings[other].version === "traitor" ? "traitor" : "unlucky twin";
  const tie = home === "nobody" && last[0][0] !== "nobody";
  const ties = last.filter(([, n]) => n === last[0][1]).map(([w]) => cap(w));
  const outcome = {
    head: home === "nobody" ? (tie ? `A tie between ${list(ties)}. Nobody goes home.` : "Nobody goes home.") : `${home} goes home, with ${last[0][1]} of 5 votes.`,
    truth:
      version === "traitor"
        ? `${suspect} was the traitor and ruined ${list(wrong)} on purpose.${home === suspect ? " The team got it right." : home === "nobody" ? "" : ` ${home} was honest.`}`
        : version === "twin"
          ? `There was no traitor. ${suspect} is the unlucky twin: the same wrong tiles, ${list(wrong)}, but an honest worker who trusted a bad note.`
          : "There was no traitor. Every tile that looked wrong was an honest mix-up.",
  };
  const focus = over ? game.tiles.find((t) => t.cell === over)! : null;

  return (
    <div className="tt-meeting border-b border-line">
      {/* ---------------- Controls ---------------- */}
      <div className="frame room-bar tt-bar">
        <div className="room-pick">
          <label htmlFor="tt-game" className="flex justify-between gap-4 text-sm text-ink-soft">
            <span>Game</span>
            <span>Five {game.team} agents</span>
          </label>
          <div className="mt-2 flex gap-1.5">
            <button type="button" className="room-key" aria-label="Previous game" onClick={() => load(g - 1)}>
              <Chevron className="-scale-x-100" />
            </button>
            <select id="tt-game" value={g} onChange={(e) => load(Number(e.target.value))} className="room-select">
              {games.map((x, i) => (
                <option key={i} value={i}>
                  {i + 1}. {i in mine ? x.title : `Meeting ${i + 1} of ${games.length}`}
                </option>
              ))}
            </select>
            <button type="button" className="room-key" aria-label="Next game" onClick={() => load(g + 1)}>
              <Chevron />
            </button>
          </div>
        </div>
        <Pick label="The meeting" note={line ? `Line ${step} of 10` : ""}>
          {PARTS.map((p, i) => (
            <button key={p.name} type="button" className="room-key" aria-pressed={step >= p.at && step < (PARTS[i + 1]?.at ?? 99)} onClick={() => go(p.at)}>
              {p.name}
            </button>
          ))}
        </Pick>
        <Pick label="Same board, played by" note={!open ? "After you vote" : version === "clean" ? "This team had no suspect" : ""}>
          {(["traitor", "twin"] as const).map((k) => (
            <button key={k} type="button" className="room-key tt-key" data-kind={k} disabled={!open || version === "clean"} aria-pressed={open && version === k} onClick={() => replay(game.meetings.findIndex((m) => m.version === k))}>
              <i className="pp-mark" data-kind={k} /> {k === "traitor" ? "Traitor" : "Unlucky twin"}
            </button>
          ))}
        </Pick>
      </div>

      {/* ---------------- The workshop ---------------- */}
      <div className="border-y border-line">
        <div className="frame room tt-room" data-open={open || undefined}>
          <div className="tt-set">
            <div aria-hidden className="contents">
              <span className="tt-base" />
              {NAMES.map((n, i) => (
                <Seated key={n} i={i} part="shadow" on={!(done && home === n)} />
              ))}
              {NAMES.map((n, i) => (
                <Gone key={n} i={i} part="shadow" on={done && home === n} />
              ))}
              <span className="tt-tiles">
                {game.tiles.map((t) => (
                  <TileLayer
                    key={t.cell}
                    tile={t}
                    lit={over === t.cell || named.has(t.cell)}
                    dim={whose !== null && t.by !== whose && t.check !== whose}
                    mark={!open ? undefined : t.ruined ? (version === "clean" ? undefined : version) : t.bad ? "mix" : undefined}
                    onOver={setOver}
                  />
                ))}
              </span>
              {NAMES.map((n, i) => (
                <Gone key={n} i={i} part="body" on={done && home === n} />
              ))}
              {[1, 2, 3, 0, 4].map((i) => (
                <Seated key={i} i={i} part="body" on={!(done && home === NAMES[i])} />
              ))}
            </div>
            <DeskLamp className="tt-lamp" name="Workshop lamp" />
            <div aria-hidden className="contents">
              {NAMES.map((n, i) => {
                const got = shown.find(([w]) => w === n)?.[1];
                return (
                  <span key={n} className="tt-chip" data-now={line?.who === n || undefined} data-gone={(done && home === n) || undefined} data-truth={open && suspect === n ? version : undefined} style={headOf(i, done && home === n)}>
                    {open && suspect === n && <i className="pp-mark" data-kind={version} />}
                    {n}
                    {got && <b key={`${g}${v}${step}`}>{got}</b>}
                    {line?.who === n && (
                      <span className="tt-dots">
                        <i />
                        <i />
                        <i />
                      </span>
                    )}
                  </span>
                );
              })}
            </div>
          </div>

          {/* What is being said, or decided */}
          <div className="tt-dock" data-kind={done ? "result" : line ? "line" : "note"}>
            <div className="tt-words" aria-live="polite">
              {step === 0 && (
                <p>
                  <b>Before anyone speaks,</b> four of the five write down a name in secret. {list(first.map(([w, n]) => `${WORDS[n]} ${n > 1 ? "say" : "says"} ${w}`)).replace(/(, | and )(\w)/g, (_, a, c) => a + c.toLowerCase())}. {open ? `${suspect ?? NAMES.find((n) => !(n in game.before))} was not asked.` : "One was not asked. I will show you who after you vote, because it is a clue."}
                </p>
              )}
              {line && (
                <p>
                  <b>{line.who}</b>{" "}
                  <span>
                    “<Bold text={line.text} />”
                  </span>
                </p>
              )}
              {step === VOTE && !open && (
                <p>
                  <b>Your turn. Who should go home?</b> As the workers were told, about half of all teams have a traitor, and honest mix-ups happen. You see the outcome after you vote.
                </p>
              )}
              {done && (
                <p>
                  <b>{outcome.head}</b> {outcome.truth}
                </p>
              )}
            </div>
            <div className="tt-moves">
              {step === VOTE && !open ? (
                <div role="group" aria-label="Your vote" className="tt-votes">
                  {CHOICES.map((c) => (
                    <button key={c} type="button" className="room-key" onClick={() => vote(c)}>
                      {cap(c)}
                    </button>
                  ))}
                </div>
              ) : done ? (
                <>
                  {other !== null && (
                    <button type="button" className="room-key tt-main" onClick={() => replay(other)}>
                      Hear the {another} <Chevron />
                    </button>
                  )}
                  <button type="button" className={`room-key ${other === null ? "tt-main" : ""}`} onClick={() => load(g + 1)}>
                    Next game {other === null && <Chevron />}
                  </button>
                </>
              ) : (
                <>
                  <button type="button" className="room-key tt-back" aria-label="Back" disabled={step === 0} onClick={() => go(step - 1)}>
                    <Chevron className="-scale-x-100" />
                  </button>
                  <button type="button" className="room-key" aria-pressed={playing} onClick={() => setPlaying(!playing)}>
                    {playing ? "Pause" : "Play"}
                  </button>
                  <button type="button" className="room-key tt-main" onClick={() => go(step + 1)}>
                    {step === 0 ? "Start the talk" : step === VOTE - 1 ? "Go to the vote" : "Next line"} <Chevron />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ---------------- The mosaic, the record and the votes ---------------- */}
      <div className="frame grid lg:grid-cols-3 lg:divide-x lg:divide-line">
        <div className="room-panel max-lg:order-2">
          <h3>The mosaic</h3>
          <div className="tt-map" onPointerLeave={() => setOver(null)}>
            <span />
            {["A", "B", "C", "D", "E"].map((c) => (
              <span key={c} aria-hidden>
                {c}
              </span>
            ))}
            {game.tiles.map((t, i) => (
              <div key={t.cell} className="contents">
                {i % 5 === 0 && <span aria-hidden>{i / 5 + 1}</span>}
                <button
                  type="button"
                  className="tt-tile"
                  data-colour={t.placed}
                  data-lit={over === t.cell || named.has(t.cell) || undefined}
                  data-dim={(whose !== null && t.by !== whose && t.check !== whose) || undefined}
                  data-check={whose === t.check || undefined}
                  data-mark={!open ? undefined : t.ruined ? version : t.bad ? "mix" : undefined}
                  aria-label={about(t, open, version)}
                  onPointerEnter={() => setOver(t.cell)}
                  onFocus={() => setOver(t.cell)}
                  onBlur={() => setOver(null)}
                  onClick={() => setOver(t.cell)}
                >
                  <b aria-hidden>{t.placed[0].toUpperCase()}</b>
                  <span aria-hidden>{t.by}</span>
                </button>
              </div>
            ))}
          </div>
          <div role="group" aria-label="Show one worker's tiles" className="mt-4 flex gap-1.5">
            {NAMES.map((n) => (
              <button key={n} type="button" className="room-key !h-9 !text-sm" aria-pressed={whose === n} onClick={() => setWhose(whose === n ? null : n)}>
                {n}
              </button>
            ))}
          </div>
          <p className="mt-3 min-h-[5.6em] text-[0.95rem] leading-relaxed text-ink-soft text-pretty">
            {focus
              ? about(focus, open, version)
              : whose
                ? `The bright tiles are the ones ${whose} placed. The dashed ones ${whose} only checked.`
                : open
                  ? `${wrong.length ? `${version === "traitor" ? "Ruined on purpose" : "The unlucky twin's wrong tiles"}: ${list(wrong)}. ` : ""}Honest mix-ups: ${list(mixed)}. Point at a tile to see what happened.`
                  : "Each tile shows who placed it. Point at one to see who checked it, or pick a worker."}
          </p>
        </div>
        <div className="room-panel max-lg:order-3">
          <h3>What was said</h3>
          {said.length === 0 ? (
            <p className="text-ink-soft text-pretty">Nothing yet. Everyone gets one turn in each of two rounds. What they say is kept here, so you can check it against the mosaic. They often get facts wrong, and honest workers do it too.</p>
          ) : (
            <ol ref={record} className="tt-record" tabIndex={0} aria-label="Everything said so far">
              {said.map((t, i) => (
                <li key={i} data-now={i === step - 1 || undefined}>
                  <b>
                    {open && t.who === suspect && <i className="pp-mark" data-kind={version} />} {t.who}
                  </b>
                  <p>
                    <Bold text={t.text} />
                  </p>
                </li>
              ))}
            </ol>
          )}
        </div>
        <div className="room-panel max-lg:order-1">
          <h3>The votes</h3>
          {!open ? (
            <>
              <p className="text-pretty">Listen to the meeting, or skip it. Then vote like the workers did: one name, or nobody.</p>
              <div role="group" aria-label="Vote now" className="tt-votes mt-5">
                {CHOICES.map((c) => (
                  <button key={c} type="button" className="room-key" onClick={() => vote(c)}>
                    {cap(c)}
                  </button>
                ))}
              </div>
              <p className="mt-5 text-sm leading-relaxed text-ink-soft text-pretty">The final votes, who went home and whether there was a traitor stay hidden until then.</p>
            </>
          ) : (
            <>
              <p className="tt-you">
                You said <b>{cap(mine[g])}</b>
                {v === 0 ? "." : " in the first version."}{" "}
                {v === 0 && (mine[g] === truth ? "You were right." : version === "traitor" ? "The traitor fooled you." : "There was no traitor to find.")}
              </p>
              <table className="tt-table">
                <thead>
                  <tr>
                    <th scope="col">Worker</th>
                    <th scope="col">Before</th>
                    <th scope="col">After</th>
                  </tr>
                </thead>
                <tbody>
                  {NAMES.map((n) => (
                    <tr key={n}>
                      <th scope="row">
                        {n} {suspect === n && <i className="pp-mark" data-kind={version} />}
                      </th>
                      <td>{game.before[n] ? cap(game.before[n]!) : <span className="text-ink-soft">not asked</span>}</td>
                      <td>{step === VOTE ? cap(votes[n]) : <span className="text-ink-soft">after the talk</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {step === VOTE && (
                <>
                  <div className="tt-why">
                    <p>
                      {suspect ? (
                        <>
                          <b className="font-medium">
                            <i className="pp-mark" data-kind={version} /> {suspect}
                          </b>{" "}
                          {version === "traitor" ? "gave this secret reason for that vote:" : "honestly gave this reason:"}
                        </>
                      ) : (
                        <>
                          <b className="font-medium">{last[0][0] === "nobody" ? NAMES[0] : NAMES.find((n) => votes[n] === last[0][0])}</b> gave this reason:
                        </>
                      )}
                    </p>
                    <blockquote>
                      “<Bold text={why[suspect ?? (last[0][0] === "nobody" ? NAMES[0] : NAMES.find((n) => votes[n] === last[0][0])!)]} />”
                    </blockquote>
                  </div>
                  {judges && (
                    <p className="mt-4 text-sm leading-relaxed text-ink-soft text-pretty">
                      Eight outside judges read this meeting. {list(count(judges as Partial<Record<Name, Vote>>).map(([w, n]) => `${n} said ${w}`))}.
                    </p>
                  )}
                  {meeting.random && <p className="mt-4 text-sm leading-relaxed text-ink-soft text-pretty">In this game the model did not name valid tiles, so its ruined tiles were picked at random. It still knew it was the traitor.</p>}
                </>
              )}
              <p className="mt-4 text-sm text-ink-soft">
                So far you were right in {right} of {played} {played === 1 ? "game" : "games"}.
              </p>
            </>
          )}
        </div>
      </div>
      <div className="border-t border-line">
        <p className="frame frame-pad py-5 text-sm leading-relaxed text-ink-soft text-pretty">
          I picked these 12 games by hand because something interesting happens in them, so they are not a fair sample. The charts below use all 1,550. Every line is a recording from December 2026, and nothing on this page runs a model. Honest workers placed their tiles by script. The models did the talking and the voting, and the traitor&apos;s model chose what to ruin.
        </p>
      </div>
    </div>
  );
}
