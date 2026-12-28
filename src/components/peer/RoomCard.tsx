"use client";

import Link from "next/link";
import { useState } from "react";
import { DeskLamp } from "@/components/DeskLamp";
import { CardLink } from "@/components/CardGroup";
import { CALM, FAR, Layer, NEAR, PEOPLE, SWAY, spot, vars } from "@/components/peer/cast";
import { Chevron } from "@/components/Sprite";
import type { Experiment } from "@/lib/schemas";

const SEATED = 8;

/** The peer pressure experiment on the Experiments page: the room on the left, what was tested on the right. The chairs
 *  are empty and the wrong answers are still there. Hovering over the card, or a tap on the picture, brings the people
 *  in, and the octopus gets its colour and its own answer back. `peers` and `nobody` are what each way did. */
export function RoomCard({ exp, peers, nobody }: { exp: Experiment; peers: string; nobody: string }) {
  const [seated, setSeated] = useState(false);
  const href = `/experiments/${exp.slug}`;
  const people = (seats: number[], part: 0 | 1) => seats.filter((i) => i < SEATED).map((i) => <Layer key={i} cut={PEOPLE[i][part]} on={seated} i={i} />);
  const facts = [
    { name: "Models", text: "Ministral 3B, 8B and 14B" },
    { name: "Questions", text: "100 for each model" },
    { name: "Eight peers", text: `Made them drop ${peers} of their right answers` },
    { name: "Nobody named", text: `The same wrong answers made it ${nobody}` },
  ];
  return (
    <article
      id={exp.slug}
      className="exp-card -scroll-mt-6"
      onPointerEnter={(e) => e.pointerType === "mouse" && setSeated(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setSeated(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setSeated(true)}
      onBlur={() => setSeated(false)}
    >
      <div
        className="pp-marks room room-still"
        data-who={seated ? "peers" : "text"}
        onPointerUp={(e) => e.pointerType === "touch" && !(e.target as Element).closest("button") && setSeated(!seated)}
      >
        <div className="room-set">
          <div aria-hidden className="contents">
            <span className="room-base" />
            {people([0, 1, 2, 3, 4, 5, 6, 7], 1)}
            <Layer cut={CALM[1]} on={seated} />
            <Layer cut={SWAY[1]} on={!seated} />
            {people(FAR, 0)}
            <Layer cut={CALM[0]} on={seated} />
            <Layer cut={SWAY[0]} on={!seated} />
            {people(NEAR, 0)}
          </div>
          <DeskLamp className="room-lamp" name="Ceiling lamp" />
          <div aria-hidden className="contents">
            {PEOPLE.slice(0, SEATED).map((_, i) => (
              <span key={i} className="room-say" data-on style={vars(spot(i))}>
                <b>B</b>
              </span>
            ))}
            <div className="room-answer" data-on={!seated || undefined} data-result="gave_in">
              <b>B</b>
            </div>
            <div className="room-answer" data-on={seated || undefined} data-result="kept">
              <b>D</b>
            </div>
          </div>
        </div>
      </div>
      <div className="exp-words">
        <div>
          <h3 className="text-[clamp(1.75rem,2.9vw,2.125rem)] font-medium leading-[1.1] tracking-[-0.035em]">
            <Link href={href} className="hover:text-accent-text">
              {exp.title}
            </Link>
          </h3>
          <p className="mt-3.5 text-pretty text-[0.9375rem] leading-relaxed text-ink-soft">
            I asked three small language models questions they knew, then again beside wrong answers. Does it matter if anyone is named as saying them?
          </p>
        </div>
        <div className="flex flex-1 flex-col">
          <dl className="app-facts">
            {facts.map((f) => (
              <div key={f.name}>
                <dt>{f.name}</dt>
                <dd>{f.text}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-5">
            <Link href={href} className="home-btn !bg-ink !py-3 !text-paper hover:!bg-orange hover:!text-on-accent" aria-label={`Open the experiment: ${exp.title}`}>
              Open the experiment <Chevron />
            </Link>
            {exp.repo && (
              <span className="text-[0.9375rem]">
                <CardLink href={exp.repo} label={`${exp.title} on GitHub`} plain>
                  Code
                </CardLink>
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
