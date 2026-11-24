import type { Metadata } from "next";
import { PageHeader } from "@/components/Cards";
import { Tab } from "@/components/Bits";
import { LabHeader } from "@/components/SectionBackdrops";
import { ExperimentCard } from "@/components/ExperimentCard";
import { HeroNet } from "@/components/HeroNet";
import { getExperiments } from "@/lib/content";

export const metadata: Metadata = { title: "Experiments", description: "Small experiments, toys and half-formed ideas with AI." };

export default function ExperimentsPage() {
  const all = getExperiments();
  const count = (k: string) => all.filter((e) => e.kind === k).length;
  const groups = [
    { kind: "toy", title: "Toys you can play with", color: "var(--cyan)" },
    { kind: "experiment", title: "Experiments", color: "var(--orange)" },
    { kind: "idea", title: "Ideas, not yet proven", color: "var(--indigo)" },
  ].filter((g) => count(g.kind) > 0);

  return (
    <>
      <PageHeader
        tab="Experiments"
        title="The lab bench"
        blurb="Small experiments, toys and half-formed ideas. Some work, some are still bubbling, and a few are just a question I wanted to write down."
        dot="var(--orange)"
        backdrop={<LabHeader />}
      >
        <p className="mt-6 flex flex-wrap gap-1.5">
          <span className="chip">{count("toy")} toys</span>
          <span className="chip">{count("experiment")} experiments</span>
          <span className="chip">{count("idea")} ideas</span>
        </p>
      </PageHeader>

      <section id="playground" className="wrap pt-12 grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-center">
        <div>
          <Tab color="var(--cyan)">Playground</Tab>
          <h2 className="dot mt-6 text-3xl md:text-4xl font-bold tracking-tight leading-[1.05]" style={{ ["--dot" as string]: "var(--cyan)" }}>
            Steer a tiny network
          </h2>
          <p className="mt-4 text-ink-soft max-w-md">
            Hover a hidden unit to push its activation, and watch which outputs move. Drag the slider to push harder. This is activation steering with all the
            maths left visible.
          </p>
        </div>
        <HeroNet />
      </section>

      <div className="wrap pt-16 space-y-14">
        {groups.map((g) => {
          const items = all.filter((e) => e.kind === g.kind);
          return (
            <section key={g.kind}>
              <Tab color={g.color}>{g.title}</Tab>
              <div className="mt-8 grid gap-x-7 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((e, i) => (
                  <ExperimentCard key={e.slug} exp={e} index={i + (g.kind === "experiment" ? 2 : 0)} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
