import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";
import { CardGroup } from "@/components/CardGroup";
import { ExperimentCard } from "@/components/ExperimentCard";
import { DropButton, MarbleMachine } from "@/components/marbles/MarbleMachine";
import { Chevron } from "@/components/Sprite";
import { RoomCard } from "@/components/peer/RoomCard";
import { TeamCard } from "@/components/traitor/TeamCard";
import { getExperiments } from "@/lib/content";
import { MODELS, SIZES, whole } from "@/lib/peer-pressure";
import { COUNTS, GAMES, TEAMS } from "@/lib/traitor";

export const metadata: Metadata = { title: "Experiments", description: "Fun and curious experiments that I come up with or recreate, with the results to look through." };

/** Right answers dropped with eight wrong answers beside the question, from the smallest model to the largest. */
const dropped = (key: "peers-8" | "text-8") => three(SIZES.map((m) => MODELS[m].main[key].all.rate));
const three = (rates: number[]) => rates.map((r) => `${whole(r)}%`).join(", ").replace(/, (?=[^,]*$)/, " and ");

export default function ExperimentsPage() {
  const all = getExperiments();
  return (
    <>
      {/* ---------------- Header ---------------- */}
      <header className="relative overflow-hidden border-b border-line">
        <MarbleMachine />
        <div className="frame frame-pad pointer-events-none relative !border-transparent pt-14 max-lg:pb-[18.5rem] sm:max-lg:pb-[24.5rem] md:pt-20 lg:min-h-[31rem] xl:min-h-[34rem]">
          <div className="pointer-events-auto w-fit lg:max-w-[22rem] xl:max-w-[27rem]">
            <h1 className="text-[clamp(2.8rem,6.4vw,5.5rem)] font-medium leading-none tracking-[-0.045em]">Experiments</h1>
            <p className="mt-6 text-pretty text-lg leading-relaxed md:text-xl">A place for fun and curious experiments, the ones I come up with and the ones I recreate.</p>
            <p className="mt-8 flex flex-wrap gap-3">
              <Link href={`/experiments/${all[0].slug}`} className="home-btn !bg-ink !text-paper hover:!bg-orange hover:!text-on-accent">
                See the latest <Chevron />
              </Link>
              <DropButton />
            </p>
          </div>
        </div>
      </header>

      <CardGroup title="Tried so far">
        {all.map((e, i) => (
          <Fragment key={e.slug}>
            {i > 0 && (
              <div aria-hidden className="exp-gap">
                <span className="knot -left-[3px] -top-[3px]" />
                <span className="knot -right-[3px] -top-[3px]" />
                <span className="knot -bottom-[3px] -left-[3px]" />
                <span className="knot -bottom-[3px] -right-[3px]" />
              </div>
            )}
            {e.slug === "traitor-in-the-team" ? (
              <TeamCard exp={e} tiles={GAMES[0].tiles} games={COUNTS.games.toLocaleString("en-US")} clean={three(SIZES.map((m) => TEAMS[m].clean_someone_home.rate))} />
            ) : e.slug === "peer-pressure-test" ? (
              <RoomCard exp={e} peers={dropped("peers-8")} nobody={dropped("text-8")} />
            ) : (
              <ExperimentCard exp={e} />
            )}
          </Fragment>
        ))}
      </CardGroup>
    </>
  );
}
