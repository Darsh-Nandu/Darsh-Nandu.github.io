import Link from "next/link";
import { DeskLamp } from "@/components/DeskLamp";
import { CALM, FAR, Layer, NEAR, PEOPLE, SWAY, spot, vars } from "@/components/peer/cast";
import { STATUS } from "@/components/ExperimentCard";
import type { Experiment } from "@/lib/schemas";

const SEATED = 8;

/** The peer pressure experiment on the Experiments page, across a whole row. The chairs are empty and the words are
 *  still there; hovering brings the people in, and the octopus gets its colour back and changes its answer. */
export function RoomCard({ exp }: { exp: Experiment }) {
  const people = (seats: number[], part: 0 | 1) => seats.filter((i) => i < SEATED).map((i) => <Layer key={i} cut={PEOPLE[i][part]} on={false} i={i} who="peer" />);
  return (
    <li data-kind={exp.kind} className="pp-marks room-card group">
      <article className="room-card-text">
        <span className="text-sm first-letter:uppercase">{exp.kind}</span>
        <h3 className="mt-4 text-[clamp(1.9rem,3.2vw,2.75rem)] font-medium leading-[1.05] tracking-[-0.03em]">
          <Link href={`/experiments/${exp.slug}`} className="after:absolute after:inset-0 after:z-10">
            {exp.title}
          </Link>
        </h3>
        <p className="mt-4 max-w-[26rem] leading-relaxed text-pretty">{exp.summary}</p>
        <p className="mt-auto flex items-center gap-2 pt-8 text-sm font-medium">
          <span aria-hidden className="size-2 bg-current" />
          {STATUS[exp.status].label}
        </p>
      </article>
      <div className="room room-still" data-who="text">
        <div className="room-set">
          <div aria-hidden className="contents">
            <span className="room-base" />
            {people([0, 1, 2, 3, 4, 5, 6, 7], 1)}
            <Layer cut={CALM[1]} on={false} who="peer" />
            <Layer cut={SWAY[1]} on who="nobody" />
            {people(FAR, 0)}
            <Layer cut={CALM[0]} on={false} who="peer" />
            <Layer cut={SWAY[0]} on who="nobody" />
            {people(NEAR, 0)}
          </div>
          <DeskLamp className="room-lamp" name="Ceiling lamp" />
          <div aria-hidden className="contents">
            {PEOPLE.slice(0, SEATED).map((_, i) => (
              <span key={i} className="room-say" data-on style={vars(spot(i))}>
                <b>B</b>
              </span>
            ))}
            <div className="room-answer" data-on data-who="nobody" data-result="gave_in">
              <b>B</b>
            </div>
            <div className="room-answer" data-who="peer" data-result="kept">
              <b>D</b>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}
