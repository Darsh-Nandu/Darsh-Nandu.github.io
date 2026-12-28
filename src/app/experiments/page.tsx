import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardFoot, CardGroup, CardLink, CardText, CardTitle, Panel } from "@/components/CardGroup";
import { ExperimentCard, fmtMonth } from "@/components/ExperimentCard";
import { LabScene } from "@/components/LabScene";
import { SkyScene } from "@/components/SkyScene";
import { Chevron } from "@/components/Sprite";
import { RoomCard } from "@/components/peer/RoomCard";
import { Piles } from "@/components/research/Charts";
import { getExperiments } from "@/lib/content";
import { MODELS, SIZES, whole } from "@/lib/peer-pressure";
import type { Experiment } from "@/lib/schemas";

export const metadata: Metadata = { title: "Experiments", description: "Questions about AI that I test for myself, with the results to look through." };

/** What the main chart of the peer pressure page shows for eight messages, without the intervals. */
const EIGHT = SIZES.map((m) => ({
  name: m,
  items: [
    { name: "Eight peers", n: whole(MODELS[m].main["peers-8"].all.rate), kind: "peer" as const },
    { name: "Nobody named", n: whole(MODELS[m].main["text-8"].all.rate), kind: "anon" as const },
  ],
}));

function PeerPressure({ exp }: { exp: Experiment }) {
  return (
    <>
      <RoomCard exp={exp} facts={["Experiment", fmtMonth(exp.date)]} />
      <Card
        picture={
          <Panel ground="lilac" seed={5}>
            <div className="pp-marks">
              <div className="grid grid-cols-3 items-end gap-x-5">
                {EIGHT.map((m) => (
                  <div key={m.name} className="flex flex-col">
                    <Piles label={`Ministral ${m.name}`} wide={4} step={11} gap={14} items={m.items} />
                    <p className="mt-2 text-center text-[0.8125rem] font-medium">Ministral {m.name}</p>
                  </div>
                ))}
              </div>
              <p className="pj-say mt-5">Correct answers dropped, out of 100</p>
              <p className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-[0.8125rem]">
                {EIGHT[0].items.map((i) => (
                  <span key={i.name} className="flex items-center gap-2">
                    <i className="pp-dot !mb-0" data-kind={i.kind} /> {i.name}
                  </span>
                ))}
              </p>
            </div>
          </Panel>
        }
      >
        <p className="mb-2 text-sm text-ink-soft">With eight wrong answers</p>
        <CardTitle href={`/experiments/${exp.slug}#result`}>What happened</CardTitle>
        <CardText>
          Eight peers made the models drop 36%, 4% and 11% of their correct answers, from the smallest model to the largest. The same wrong answers with no name on them did it for 62%, 38% and 31%.
        </CardText>
        <CardFoot>
          <p className="font-medium">
            <CardLink href={`/experiments/${exp.slug}#result`}>See the charts</CardLink>
          </p>
        </CardFoot>
      </Card>
    </>
  );
}

export default function ExperimentsPage() {
  const all = getExperiments();
  return (
    <>
      {/* ---------------- Header ---------------- */}
      <header className="sky-hero side-hero relative border-b border-line" data-sky="mint">
        <SkyScene loose={false}>
          <LabScene />
        </SkyScene>
        <div className="frame frame-pad relative !border-transparent pt-12 md:pt-20">
          <div className="lg:max-w-[23rem] xl:max-w-[33rem]">
            <h1 className="lg:whitespace-nowrap text-[clamp(2.4rem,5.4vw,4.6rem)] font-medium leading-[1.04] tracking-[-0.035em]">The lab bench</h1>
            <p className="mt-5 text-pretty text-lg leading-relaxed md:text-xl">
              Questions about AI that I test for myself. On the bench now: do language models give in to peer pressure?
            </p>
            <p className="mt-8 flex flex-wrap gap-3">
              <Link href="/experiments/peer-pressure-test" className="home-btn !bg-ink !text-paper hover:!bg-orange hover:!text-on-accent">
                Open the experiment <Chevron />
              </Link>
            </p>
          </div>
        </div>
      </header>

      <CardGroup title="Experiments">{all.map((e) => (e.slug === "peer-pressure-test" ? <PeerPressure key={e.slug} exp={e} /> : <ExperimentCard key={e.slug} exp={e} />))}</CardGroup>
    </>
  );
}
