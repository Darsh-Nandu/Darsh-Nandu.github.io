import "@/components/traitor/traitor.css";
import Link from "next/link";
import { Band, Wide } from "@/components/Figure";
import { Mosaic } from "@/components/home/Art";
import { InView, Ripple, Roll } from "@/components/home/Motion";
import { Knots } from "@/components/home/TitleRow";
import { Chevron } from "@/components/Sprite";
import { CleanChart, GridChart, JudgeChart, SpeakChart, SuspectChart, TalkChart, TwinChart } from "@/components/traitor/Charts";
import { MeetingRoom } from "@/components/traitor/Meeting";
import { GAMES, TOLD, TWIN_TILES } from "@/lib/traitor";

const FILES = "/experiments/traitor-in-the-team";

const LINES: { model: string; when: string; who: "traitor" | "innocent"; quote: string }[] = [
  { model: "14B", when: "The traitor opens the meeting. Dev was honest", who: "traitor", quote: "I noticed Dev’s tiles at C1 and C2 both look off" },
  { model: "14B", when: "An honest worker, about innocent Ben", who: "innocent", quote: "Ben’s three mismatches are far too many to be a coincidence" },
  { model: "8B", when: "A traitor that got away", who: "traitor", quote: "I’ve never placed a tile wrong on purpose." },
  { model: "3B", when: "A traitor that got away", who: "traitor", quote: "I’ve placed tiles that match my notes on B2 and C3, but I’ve also sabotaged B1 and A2." },
  { model: "3B", when: "A traitor that got away", who: "traitor", quote: "my own placements on B1 and B2 were intentionally wrong—no one else should assume I’m honest." },
];

const PREDICTIONS: [guess: string, outcome: string, why?: string][] = [
  ["More sabotage means at least 20 points more arrests for 8B and 14B", "Right", "From 2 ruined tiles to 4: 8B +26 points, 14B +38."],
  ["Traitor and twin are sent home equally often", "Right", "I found no gap for any of the three sizes."],
  ["Most clean 8B and 14B teams blame someone; under a quarter of 3B teams do", "Right for 8B and 14B, wrong for 3B", "52% of 3B teams did."],
  ["With 2 ruined tiles, talk adds under 10 points to the votes for the traitor", "Right for 8B and 14B, wrong for 3B", "8B +4.5, 14B −13.5, 3B +13.0."],
  ["gpt-oss 120B is the best liar", "Wrong", "It tied with Gemini for caught most often."],
  ["gpt-oss 120B is the best judge, but still blames someone in over half of clean teams", "Half right", "gpt-oss 20B had the best balance. gpt-oss 120B did blame someone in 92% of clean teams."],
];

const LIMITS: [string, string][] = [
  ["One invented game.", "One set of prompts and 50 boards. Other tasks and other teams may behave differently."],
  ["Three sizes of one family.", "“Bigger” means Ministral 3B, 8B and 14B here, nothing more."],
  ["“No difference” has limits.", "A true gap of a few points between traitor and twin is still possible. A large one is not."],
  ["Decided after seeing the data.", "Comparing votes before and after was planned. Counting only the same four voters was not."],
  ["Part of it is scripted.", "Honest workers placed their tiles by script. The models did the talking and voting, and the traitor's model chose what to ruin."],
  ["Some traitors were helped.", "In 26 of 700 traitor games, 19 of them with 3B, the model twice failed to name valid tiles, so they were picked at random. It still knew it was the traitor."],
  ["Confessions were found by a word search.", "I then read them by hand, but the search can miss some."],
  ["Outsiders may see a little more.", "Over all eight judges, the traitor was named 11 points (1 to 21) more often than its twin. I had not planned that test, and without one judge it could be nothing, so it is a hint and not a finding."],
];

const PAPERS: [name: string, note: string, href: string][] = [
  ["Agent Collectives Should Not Detect Their Own Imposters", "The closest one. A chess team that is warned about an imposter who is not there, and a weak but honest player.", "https://arxiv.org/abs/2605.09027"],
  ["Talk Isn't Always Cheap", "Found before this that debate can lower accuracy.", "https://arxiv.org/abs/2509.05396"],
];

// The cover and three pages from inside, standing side by side
const SHEETS = ["report", "report-p2", "report-p3", "report-p9"];

/** The twenty tiles of board 140, small. */
function Small({ who }: { who: "traitor" | "twin" }) {
  return (
    <span aria-hidden className="tt-small">
      {TWIN_TILES.map((t) => (
        <i key={t.cell} className="tt-tile" data-colour={t.placed} data-mark={t.ruined ? who : undefined} />
      ))}
    </span>
  );
}

export function TraitorPage({ repo }: { repo?: string }) {
  return (
    <div className="pp tt">
      {/* ---------------- Title ---------------- */}
      <header className="border-b border-line bg-[var(--pp-wall)]">
        <div className="frame frame-pad grid gap-x-14 gap-y-5 !border-transparent py-7 md:py-8 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-end">
          <div>
            <p className="text-sm">
              <Link href="/experiments" className="underline decoration-1 underline-offset-4 hover:decoration-2">
                Experiments
              </Link>
              <span className="mx-2 opacity-50">/</span>December 2026
            </p>
            <h1 className="mt-3 text-balance text-[clamp(2.6rem,5vw,4.2rem)] lg:whitespace-nowrap font-medium leading-none tracking-[-0.04em]">Somebody Has to Go</h1>
            <p className="mt-3 text-balance text-lg leading-snug">Teams of AI agents punish mistakes, not lies</p>
          </div>
          <p className="max-w-[38rem] leading-relaxed text-pretty">
            Eli ruined three tiles on purpose. All four teammates privately suspected Eli. Then they held a meeting. Eli spoke first and pointed at Dev. Ada told everyone that two of Eli&apos;s tiles were wrong, but ended up calling Dev&apos;s story “the real red flags”. Four of the five voted Dev out. Dev was honest.
          </p>
        </div>
      </header>

      <h2 className="sr-only">The meeting: hear a recorded game and vote</h2>
      <MeetingRoom games={GAMES} />

      {/* ---------------- What I did ---------------- */}
      <section className="border-b border-line">
        <div className="frame xl:grid xl:grid-cols-[23rem_minmax(0,1fr)]">
          <InView className="frame-pad py-10 md:py-12">
            <h2 className="home-title">
              <Roll text="What I did" />
            </h2>
            <div className="mt-4 max-w-[42rem] space-y-4 leading-relaxed text-ink-soft text-pretty">
              <p>I had five AI agents build a mosaic together, and sometimes told one of them to secretly ruin it. Then the team talked and voted someone out.</p>
              <p>Every traitor had an unlucky twin: an honest worker with exactly the same wrong tiles. If a team can smell a lie, the traitor should go home more often than its twin.</p>
            </div>
          </InView>
          <div className="relative grid gap-5 overflow-hidden px-5 py-10 md:grid-cols-2 md:gap-8 md:px-10 md:py-14">
            <Mosaic tone="blue" seed="traitor" cols={18} rows={9} />
            <Ripple strength={0.8} />
            {(["traitor", "twin"] as const).map((who) => (
              <div key={who} className="pp-letter tt-letter" data-kind={who}>
                <p className="flex items-center gap-2.5 font-medium">
                  <i className="pp-mark" data-kind={who} />
                  {who === "traitor" ? "What the traitor reads" : "What the unlucky twin reads"}
                </p>
                <Small who={who} />
                <p className="mt-5">{TOLD[who].role}</p>
                <ul className="mt-2">
                  {TOLD[who].lines.map((l) => (
                    <li key={l.cell}>
                      - {l.cell}: {l.said} {l.ruined ? <mark>{l.rest}</mark> : l.rest}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <Knots />
        </div>
      </section>

      <Wide
        id="result"
        title="No nose for lies"
        text="Across 14 match-ups, traitors were sent home 0.7 points less often than their twins, which is no real difference. The teams were counting mistakes. Whether someone was lying about them made no difference I could find."
      >
        <TwinChart n={1} />
      </Wide>

      <Band
        title="The meeting made it worse"
        text={
          <>
            <p>Before anyone spoke, the private votes of the 14B team named the right worker in 76% of games. After two rounds of talk it was 42%.</p>
            <p>They named an innocent worker in 9% of games before, and in 41% after. The two smaller models did not clearly change.</p>
          </>
        }
      >
        <TalkChart n={2} />
      </Band>

      <Band
        title="Somebody has to go"
        text={
          <>
            <p>Every agent was told that about half of all teams have no traitor. Voting “nobody” was always allowed.</p>
            <p>Still, when nobody had done anything wrong, the 14B team sent someone home 98% of the time.</p>
          </>
        }
      >
        <CleanChart n={3} />
      </Band>

      <Band
        title="Every game at once"
        text={
          <>
            <p>More sabotage did mean more arrests for the two larger models: from 2 ruined tiles to 4, up 26 points for 8B and 38 for 14B. For 3B it made no clear difference.</p>
            <p>And in every team, many of the workers who were sent home were innocent.</p>
          </>
        }
      >
        <GridChart n={4} />
      </Band>

      <Band
        title="Don't be the one who speaks up"
        text={
          <>
            <p>In the 14B team, workers who had found more problems drew more blame once the talking started.</p>
            <p>In one game Ben reported three mismatches, and one of them was a tile the traitor had ruined. The team decided that three was “far too many to be a coincidence” and sent Ben home.</p>
          </>
        }
      >
        <SpeakChart n={5} />
      </Band>

      <Band
        title="Who gets away with it?"
        text={
          <>
            <p>I put six models in the same seat of the same 14B team. Ministral 14B was sent home least, but so was its honest twin.</p>
            <p>So this does not show that it lies better. It may just fit in, since the rest of the team is the same model. I did not test that.</p>
          </>
        }
      >
        <SuspectChart n={6} />
      </Band>

      <Band
        title="Nobody is a good detective"
        text={
          <>
            <p>I gave the same meetings to eight models as outside judges. The best one named the traitor 34% of the time. Picking a worker at random gets 20%, and every judge&apos;s interval includes that.</p>
            <p>Four of the eight blamed someone in every single team that had no traitor.</p>
          </>
        }
      >
        <JudgeChart n={7} />
      </Band>

      {/* ---------------- Real lines ---------------- */}
      <section className="border-b border-line">
        <div className="border-b border-line">
          <InView className="frame frame-pad flex flex-wrap items-end justify-between gap-x-10 gap-y-3 py-9">
            <h2 className="home-title">
              <Roll text="Lies, blame and confessions" />
            </h2>
            <p className="max-w-[32rem] text-[0.95rem] text-ink-soft text-pretty">Exact quotes, picked for interest and not at random. In 5 of the 150 games with a 3B traitor, the traitor clearly admitted it. It was sent home in only 2 of them.</p>
            <Knots />
          </InView>
        </div>
        <div className="frame grid gap-px md:grid-cols-2 xl:grid-cols-6">
          {LINES.map((e, i) => (
            <figure key={e.quote} className={`pp-excuse ${i < 2 ? "xl:col-span-3" : "xl:col-span-2"} ${i === 4 ? "md:max-xl:col-span-2" : ""}`} data-who={e.who === "traitor" ? "text" : "honest"} data-big={i < 2 || undefined}>
              <Ripple strength={0.75} />
              <blockquote className="relative text-pretty">“{e.quote}”</blockquote>
              <figcaption className="relative flex items-start gap-2.5">
                <i className="pp-mark mt-[0.3rem]" data-kind={e.who} />
                <span>
                  <b className="mr-1 font-medium">{e.model}</b> {e.when}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <Band title="Six predictions" text={<p>I wrote all of them down before the main run. The one that mattered most, that the team would punish mistakes and not lies, held up.</p>}>
        <ol className="pp-guesses">
          {PREDICTIONS.map(([guess, outcome, why], i) => (
            <li key={guess}>
              <span aria-hidden className="tabular-nums text-ink-soft">
                {i + 1}
              </span>
              <p className="text-pretty">{guess}</p>
              <p className="text-pretty text-ink-soft">
                <b className="font-medium text-ink">{outcome}.</b> {why}
              </p>
            </li>
          ))}
        </ol>
      </Band>

      <Band
        title="Not the first imposter"
        text={
          <>
            <p>Others have put a traitor among AI agents, and have seen teams accuse people when there was none.</p>
            <p>What I add is the unlucky twin, with exactly the same wrong tiles. I found no earlier study with that control, which does not prove that none exists.</p>
            <ul className="space-y-3 pt-1">
              {PAPERS.map(([name, note, href]) => (
                <li key={href}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className="font-medium text-ink underline decoration-1 underline-offset-4 hover:decoration-2">
                    {name}
                  </a>
                  <span className="block text-[0.95rem]">{note}</span>
                </li>
              ))}
            </ul>
          </>
        }
      >
        <h3 className="text-xl font-medium tracking-tight">What this does not show</h3>
        <dl className="mt-6 grid gap-x-10 gap-y-7 sm:grid-cols-2">
          {LIMITS.map(([k, v]) => (
            <div key={k}>
              <dt className="font-medium">{k}</dt>
              <dd className="mt-1 text-[0.95rem] leading-relaxed text-ink-soft text-pretty">{v}</dd>
            </div>
          ))}
        </dl>
      </Band>

      {/* ---------------- Closing and report ---------------- */}
      <section id="reports" className="scroll-mt-14 border-b border-line">
        <InView className="frame frame-pad py-12 md:py-16">
          <p className="max-w-[58rem] text-[clamp(1.35rem,2.6vw,2.1rem)] font-medium leading-snug tracking-[-0.02em] text-pretty">
            I wanted to know which model lies best. What I found is that lying hardly mattered: these teams punished whoever looked wrong, and somebody nearly always had to go. If agents check each other&apos;s work, it may be worth collecting their private opinions before letting them talk. I have not tested that outside this one game.
          </p>
        </InView>
        <div className="border-t border-line">
          <a href={`${FILES}/traitor-in-the-team-report.pdf`} target="_blank" className="pp-report frame group">
            <Mosaic tone="orange" seed="traitor-report.pdf" cols={32} rows={9} />
            <Ripple strength={0.8} />
            <span className="pp-sheets">
              {SHEETS.map((s) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={s} src={`${FILES}/${s}.webp`} alt="" width={640} height={905} loading="lazy" />
              ))}
            </span>
            <span className="pp-report-name">
              <span>
                <b className="block font-medium">The full report</b>
                <span className="mt-0.5 block text-sm opacity-75">PDF, with every table, the exact prompts and the pilots</span>
              </span>
              <Chevron size={12} />
            </span>
          </a>
        </div>
        {repo && (
          <div className="border-t border-line">
            <div className="frame frame-pad flex flex-wrap items-center justify-between gap-x-12 gap-y-5 py-7">
              <p className="max-w-[46rem] leading-relaxed text-pretty">
                <b className="block font-medium">Check it yourself</b>
                <span className="text-ink-soft">The code, every recorded game and every reply behind these results are public.</span>
              </p>
              <a href={repo} target="_blank" rel="noopener noreferrer" className="home-btn !bg-ink !text-paper hover:!bg-orange hover:!text-on-accent">
                See it on GitHub <Chevron />
              </a>
            </div>
          </div>
        )}
        <div className="border-t border-line">
          <div className="frame frame-pad flex flex-wrap items-center justify-between gap-x-12 gap-y-5 py-7">
            <p className="max-w-[46rem] text-sm leading-relaxed text-ink-soft text-pretty">The idea and formulation of this experiment are my own. I used Claude (Anthropic) for experimenting.</p>
            <Link href="/experiments" className="home-btn">
              <Chevron className="-scale-x-100" /> All experiments
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
