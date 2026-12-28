import type { Metadata } from "next";
import Link from "next/link";
import { ExperimentCard } from "@/components/ExperimentCard";
import { KindFilter } from "@/components/KindFilter";
import { LabScene } from "@/components/LabScene";
import { SkyScene } from "@/components/SkyScene";
import { Chevron } from "@/components/Sprite";
import { RoomCard } from "@/components/peer/RoomCard";
import { getExperiments } from "@/lib/content";

export const metadata: Metadata = { title: "Experiments", description: "Questions about AI that I test for myself, with the results to look through." };

const KINDS = [
  { kind: "toy", label: "Toys" },
  { kind: "experiment", label: "Experiments" },
  { kind: "idea", label: "Ideas" },
];

export default function ExperimentsPage() {
  const all = getExperiments();
  const kinds = KINDS.map((k) => ({ ...k, count: all.filter((e) => e.kind === k.kind).length })).filter((k) => k.count > 0);

  const cards = (
    // auto-fit: when a filter leaves fewer cards, they share the whole row
    <ul className="frame grid sm:grid-cols-2 xl:[grid-template-columns:repeat(auto-fit,minmax(22rem,1fr))]">
      {all.map((e) => (e.slug === "peer-pressure-test" ? <RoomCard key={e.slug} exp={e} /> : <ExperimentCard key={e.slug} exp={e} />))}
    </ul>
  );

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

      {/* ---------------- Everything ---------------- */}
      {all.length > 1 ? (
        <KindFilter title="On the bench" total={all.length} kinds={kinds}>
          {cards}
        </KindFilter>
      ) : (
        <section id="bench" className="scroll-mt-14 border-b border-line">
          {cards}
        </section>
      )}
    </>
  );
}
