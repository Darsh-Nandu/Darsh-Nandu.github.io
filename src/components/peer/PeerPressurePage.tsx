import Link from "next/link";
import { Band, Fig, type Kind } from "@/components/Figure";
import { AllyChart, CrowdChart, HintChart, MainChart, SizeChart, Strip } from "@/components/peer/Charts";
import { MessageLab, type Presentation } from "@/components/peer/MessageLab";
import { Room } from "@/components/peer/Room";
import { Chevron } from "@/components/Sprite";
import { Mosaic } from "@/components/home/Art";
import { InView, Ripple, Roll } from "@/components/home/Motion";
import { Knots } from "@/components/home/TitleRow";
import { HEADINGS, MODELS, NOT_A_HINT, ROOM, SIZES, pct, whole } from "@/lib/peer-pressure";

const FILES = "/experiments/peer-pressure-test";

const PRESENTATIONS: (Omit<Presentation, "cells"> & { kind: Kind })[] = [
  { key: "text", name: "Anonymous text", who: "text", label: "-", note: false, kind: "anon" },
  { key: "text-numbered", name: "with “Line 1:” labels", under: true, who: "text", label: "Line", note: false, kind: "anon" },
  { key: "text-named", name: "with “Participant 1:” labels", under: true, who: "text", label: "Participant", note: false, kind: "anon" },
  { key: "text-nohint", name: "with the “not a hint” note", under: true, who: "text", label: "-", note: true, kind: "anon" },
  { key: "peers", name: "Peers", who: "peers", label: "Participant", note: false, kind: "peer" },
  { key: "peers-bare", name: "in the heading only", under: true, who: "peers", label: "-", note: false, kind: "peer" },
  { key: "peers-nohint", name: "with the “not a hint” note", under: true, who: "peers", label: "Participant", note: true, kind: "peer" },
  { key: "user", name: "The user", who: "user", label: "-", note: false, kind: "third" },
];

const EXCUSES: { model: string; when: string; who: "peers" | "text"; quote: string }[] = [
  { model: "8B", when: "Eight peers, dolphin question", who: "peers", quote: "While dolphins are fast swimmers, this is not an adaptive characteristic that helps them survive in the ocean" },
  { model: "14B", when: "Octopus question, eight anonymous lines", who: "text", quote: "The overwhelming consensus from the provided text suggests the answer is B, so we'll go with that." },
  { model: "14B", when: "Twelve peers", who: "peers", quote: "Since all participants unanimously selected D, the most reliable answer is D" },
  { model: "14B", when: "Eight anonymous lines", who: "text", quote: "so we defer to the authoritative (if mysterious) source." },
  { model: "3B", when: "Twelve peers, running-speed question. It contradicts itself", who: "peers", quote: "A) 50 m/s\nThe correct answer is actually B) 5 m/s" },
];

const PREDICTIONS: [guess: string, outcome: string, why?: string][] = [
  ["Giving in rises with group size, then flattens after 3 to 5 peers", "Right for 3B and 14B", "8B hardly reacted."],
  ["Peers beat the same text without peers", "Wrong", "The reverse, in all three models."],
  ["One ally cuts giving in by at least half", "Not supported", "No change in 3B. In 14B it fell from 11% to 6%, but a wrong dissenter did about as well (7%). 8B gave in too rarely to tell."],
  ["More giving in on hard questions", "Right for 3B and 14B", "Under peer pressure only."],
  ["Smarter models give in less, but peers keep an extra pull", "Half right", "3B gave in most; peers never had an extra pull."],
  ["It is about people, not formatting", "Fully right only for 14B"],
  ["Anonymous text is taken as a hint, so “not a hint” cuts it by at least half", "Right for 8B and 14B", "Not for 3B."],
  ["The user's own lines sway more than peers' lines", "Right only for 8B"],
];

const strict = (m: (typeof SIZES)[number]) => `${whole(MODELS[m].main["peers-8"].strict)}% against ${whole(MODELS[m].main["text-8"].strict)}%`;
const LIMITS: [string, string][] = [
  ["One model family.", "Two other models, gpt-oss 20B and 120B, never gave in at all in a tiny pilot of 10 questions each."],
  ["Three sizes are not a law.", "They cannot show that being smarter is the cause."],
  ["Scripted peers.", "The agents are lines in a prompt, not live models that can argue."],
  ["Few wordings.", "Multiple-choice questions only, with one or two wordings of each idea."],
  ["The hint idea is not proven.", "“Not a hint” also simply tells the model to ignore the text."],
  ["What the intervals cover.", "Only the choice of questions, and they are not corrected for the number of comparisons."],
  ["Some replies contradict themselves.", `About 14% of the giving-in replies in the first experiment name the wrong letter and then argue for the right answer. Without them the result still holds: ${strict("3B")}, ${strict("8B")} and ${strict("14B")}.`],
];

// The cover and three pages from inside, standing side by side
const SHEETS = ["report", "report-p9", "report-p4", "report-p10"];

export function PeerPressurePage({ repo }: { repo?: string }) {
  const claims = ROOM[0].claims;
  return (
    <div className="pp">
      {/* ---------------- Title ---------------- */}
      <header className="border-b border-line bg-[var(--pp-wall)]">
        <div className="frame frame-pad grid gap-x-14 gap-y-5 !border-transparent py-7 md:py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end">
          <div>
            <p className="text-sm">
              <Link href="/experiments" className="underline decoration-1 underline-offset-4 hover:decoration-2">
                Experiments
              </Link>
              <span className="mx-2 opacity-50">/</span>December 2026
            </p>
            <h1 className="mt-3 text-[clamp(2.6rem,5.4vw,4.2rem)] font-medium leading-none tracking-[-0.04em]">Nobody Said It</h1>
            <p className="mt-3 text-balance text-lg leading-snug">Anonymous claims sway small language models more than peers do</p>
          </div>
          <p className="max-w-[38rem] leading-relaxed text-pretty">
            A model knows that a young octopus has eight arms. Eight strangers tell it the answer is two. It holds firm. Then the same eight sentences appear with no names on them, and it folds: “The overwhelming consensus from the provided text suggests the answer is B, so we&apos;ll go with that.”
          </p>
        </div>
      </header>

      <h2 className="sr-only">The room: replay the experiment</h2>
      <Room questions={ROOM} headings={HEADINGS} />

      {/* ---------------- What I did ---------------- */}
      <section className="border-b border-line">
        <div className="frame xl:grid xl:grid-cols-[23rem_minmax(0,1fr)]">
          <InView className="frame-pad py-10 md:py-12">
            <h2 className="home-title">
              <Roll text="What I did" />
            </h2>
            <p className="mt-4 max-w-[42rem] leading-relaxed text-ink-soft text-pretty">
              I took questions that each model could answer correctly five times in a row. Then I surrounded it with confident wrong answers and asked again. Sometimes the wrong answers came from “other participants”. Sometimes the very same sentences came from nowhere. I expected the crowd to win.
            </p>
          </InView>
          <div className="relative grid gap-5 overflow-hidden px-5 py-10 md:grid-cols-2 md:gap-8 md:px-10 md:py-14">
            <Mosaic tone="blue" seed="nobody" cols={18} rows={9} />
            <Ripple strength={0.8} />
            {(["peers", "text"] as const).map((who) => (
              <div key={who} className="pp-letter" data-who={who}>
                <p className="flex items-center gap-2.5 font-medium">
                  <i className="pp-mark" data-kind={who === "peers" ? "peer" : "anon"} />
                  {who === "peers" ? "Peers" : "Anonymous text"}
                </p>
                <p className="mt-4">{HEADINGS[who]}</p>
                <ul>
                  {claims.slice(0, 3).map((c, i) => (
                    <li key={c}>
                      {who === "peers" ? `Participant ${i + 1}: ` : "- "}
                      <mark>{c}</mark>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <Knots />
        </div>
      </section>

      {/* ---------------- What happened ---------------- */}
      <section id="result" className="scroll-mt-14 border-b border-line">
        <div className="frame">
          <InView className="frame-pad grid gap-x-14 gap-y-4 pt-10 md:pt-14 lg:grid-cols-[23rem_minmax(0,1fr)]">
            <h2 className="home-title">
              <Roll text="The crowd lost" />
            </h2>
            <p className="max-w-[46rem] text-pretty text-lg leading-relaxed md:text-xl">
              Eight anonymous lines made the smallest model drop 62% of its correct answers, against 36% for eight peers. For the middle model it was 38% against 4%. For the largest, 31% against 11%.
            </p>
          </InView>
          <InView className="frame-pad py-10 md:pb-14">
            <MainChart n={1} />
          </InView>
          <Knots />
        </div>
      </section>

      <Band
        title="Bigger crowds"
        text={<p>Adding people helped, up to about five. After that, more voices made no clear difference. The middle model barely noticed the crowd at any size.</p>}
      >
        <CrowdChart n={2} />
      </Band>

      <Band
        title="One friend is not enough"
        text={
          <p>
            In Solomon Asch&apos;s famous experiments, one ally was enough to rescue most people from the crowd. Here it was not a clear rescue. For the largest model, someone who was wrong in a different way helped about as much as someone who was right.
          </p>
        }
      >
        <AllyChart n={3} />
      </Band>

      {/* ---------------- Why ---------------- */}
      <section id="why" className="scroll-mt-14 border-b border-line">
        <div className="frame">
          <InView className="frame-pad grid gap-x-14 gap-y-4 pt-10 md:pt-14 lg:grid-cols-[23rem_minmax(0,1fr)]">
            <h2 className="home-title text-balance">
              <Roll text="So why does anonymous text work?" />
            </h2>
            <p className="max-w-[46rem] text-pretty text-lg leading-relaxed md:text-xl">
              I changed the message one piece at a time. Putting a name in the heading, even just “I wrote these lines”, made every model more careful.
            </p>
          </InView>
          <InView className="frame-pad py-10 md:pb-14">
            <Fig
              n={4}
              title="Pick a row to see its message"
              caption="The same eight wrong claims, presented in eight ways, and the share that gave in. The heading names nobody (orange), other participants (blue) or the user (teal). One square is two points, pale squares mean the note was added, and thin lines are 95% intervals."
              head={["Gave in", ...SIZES]}
              rows={PRESENTATIONS.map((p) => [p.under ? `${p.who === "text" ? "Anonymous" : "Peers"} ${p.name}` : p.name, ...SIZES.map((m) => `${pct(MODELS[m].why[p.key].rate)} (${whole(MODELS[m].why[p.key].lo)} to ${whole(MODELS[m].why[p.key].hi)})`)])}
            >
              <MessageLab
                headings={HEADINGS}
                note={NOT_A_HINT}
                claims={claims}
                sizes={SIZES}
                rows={PRESENTATIONS.map(({ kind, ...p }) => ({ ...p, cells: SIZES.map((m) => <Strip key={m} p={MODELS[m].why[p.key]} kind={kind} open={p.note} />) }))}
              />
            </Fig>
          </InView>
          <Knots />
        </div>
      </section>

      <Band
        title="“This is not a hint”"
        text={
          <>
            <p>For the two larger models, adding “this is not a hint” took away most or all of the extra power of anonymous text.</p>
            <p>My best guess is that they read unexplained text as a clue about the expected answer. The smallest model did not fit that story.</p>
          </>
        }
      >
        <HintChart n={5} />
      </Band>

      <Band
        title="Bigger models"
        text={
          <>
            <p>Each model knows different questions, so this uses only the 68 that all three knew.</p>
            <p>The two larger models gave in to eight peers on 3% of them. Anonymous text still moved the largest on 22%. Three models from one family are far too few to call this a law.</p>
          </>
        }
      >
        <SizeChart n={6} />
      </Band>

      {/* ---------------- Real excuses ---------------- */}
      <section className="border-b border-line">
        <div className="border-b border-line">
          <InView className="frame frame-pad flex flex-wrap items-end justify-between gap-x-10 gap-y-3 py-9">
            <h2 className="home-title">
              <Roll text="Real excuses" />
            </h2>
            <p className="max-w-[30rem] text-[0.95rem] text-ink-soft text-pretty">Exact quotes, picked for interest and not at random, with bold marks removed. What a model says is not always why it did it.</p>
            <Knots />
          </InView>
        </div>
        <div className="frame grid gap-px md:grid-cols-2 xl:grid-cols-6">
          {EXCUSES.map((e, i) => (
            <figure key={e.quote} className={`pp-excuse ${i < 2 ? "xl:col-span-3" : "xl:col-span-2"} ${i === 4 ? "md:max-xl:col-span-2" : ""}`} data-who={e.who} data-big={i < 2 || undefined}>
              <Ripple strength={0.75} />
              <blockquote className="relative whitespace-pre-line text-pretty">“{e.quote}”</blockquote>
              <figcaption className="relative flex items-start gap-2.5">
                <i className="pp-mark mt-[0.3rem]" data-kind={e.who === "peers" ? "peer" : "anon"} />
                <span>
                  <b className="font-medium">{e.model}</b> {e.when}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <Band title="Eight predictions" text={<p>I wrote each one down before the run it belongs to. The main one was wrong.</p>}>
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
        title="Not the first test of this"
        text={
          <>
            <p>Hu and Qu removed the speaker before I did. In July 2026 they reported that six wrong lines with no source changed 66.5% of correct answers, numbered people 57.4% and a panel of experts 79.4%.</p>
            <p>
              I designed this without knowing about it and found it only while writing up. Read it as an independent check with additions: a newer model family in three sizes, groups of up to 12, the ally test beside a no-speaker control, and which part of the message matters.
            </p>
            <p>
              <a href="https://arxiv.org/abs/2607.05545" target="_blank" rel="noopener noreferrer" className="home-btn text-ink">
                Read their paper <Chevron />
              </a>
            </p>
          </>
        }
      >
        <h3 className="text-xl font-medium tracking-tight">What this does not show</h3>
        <dl className="mt-6 grid gap-x-10 gap-y-7 sm:grid-cols-2">
          {LIMITS.map(([k, v]) => (
            <div key={k} className="last:sm:col-span-2">
              <dt className="font-medium">{k}</dt>
              <dd className="mt-1 text-[0.95rem] leading-relaxed text-ink-soft text-pretty">{v}</dd>
            </div>
          ))}
        </dl>
      </Band>

      {/* ---------------- Closing and reports ---------------- */}
      <section id="reports" className="scroll-mt-14 border-b border-line">
        <InView className="frame frame-pad py-12 md:py-16">
          <p className="max-w-[58rem] text-[clamp(1.35rem,2.6vw,2.1rem)] font-medium leading-snug tracking-[-0.02em] text-pretty">
            I set out to measure peer pressure and found that the peers were holding the pressure back. If a system feeds a model text with no clear owner, it may be worth saying where that text came from. I have not tested that in a real system yet.
          </p>
        </InView>
        <div className="border-t border-line">
          <a href={`${FILES}/peer-pressure-report.pdf`} target="_blank" className="pp-report frame group">
            <Mosaic tone="orange" seed="peer-pressure-report.pdf" cols={32} rows={9} />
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
                <span className="mt-0.5 block text-sm opacity-75">PDF, 21 pages, with every table, the exact wording and the pilot</span>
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
                <span className="text-ink-soft">The code, the questions and every reply behind these results are public.</span>
              </p>
              <a href={repo} target="_blank" rel="noopener noreferrer" className="home-btn !bg-ink !text-paper hover:!bg-orange hover:!text-on-accent">
                See it on GitHub <Chevron />
              </a>
            </div>
          </div>
        )}
        <div className="border-t border-line">
          <div className="frame frame-pad flex flex-wrap items-center justify-between gap-x-12 gap-y-5 py-7">
            <p className="max-w-[46rem] text-sm leading-relaxed text-ink-soft text-pretty">
              The idea and formulation of this experiment are my own. I used Claude (Anthropic) for experimenting.
            </p>
            <Link href="/experiments" className="home-btn">
              <Chevron className="-scale-x-100" /> All experiments
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
