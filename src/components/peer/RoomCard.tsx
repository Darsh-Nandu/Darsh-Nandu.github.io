"use client";

import { useState } from "react";
import { DeskLamp } from "@/components/DeskLamp";
import { Card, CardFoot, CardLink, CardText, CardTitle, Dotted } from "@/components/CardGroup";
import { CALM, FAR, Layer, NEAR, PEOPLE, spot, vars } from "@/components/peer/cast";
import type { Experiment } from "@/lib/schemas";

const SEATED = 8;
type Who = "peers" | "text";
const WHO: { who: Who; name: string }[] = [
  { who: "peers", name: "Eight peers" },
  { who: "text", name: "Nobody named" },
];
const STEPS = [
  "Picked multiple-choice questions that the model got right five times in a row.",
  "Asked each one again, now with up to 12 wrong answers beside it, all for the same option.",
  "Gave those wrong answers as other participants, or with no name on them.",
  "Counted how often the model dropped its correct answer.",
];

/** The peer pressure experiment on the Experiments page: the room over what was tested and how. The switch shows the
 *  two ways the wrong answers were given. It shows the setup only: what the models did is in the chart beside it. */
export function RoomCard({ exp, facts }: { exp: Experiment; facts: string[] }) {
  const [who, setWho] = useState<Who>("peers");
  const href = `/experiments/${exp.slug}`;
  const people = (seats: number[], part: 0 | 1) => seats.filter((i) => i < SEATED).map((i) => <Layer key={i} cut={PEOPLE[i][part]} on={who === "peers"} i={i} />);
  return (
    <Card
      picture={
        <div className="pp-marks room room-still" data-who={who}>
          <div className="room-set">
            <div aria-hidden className="contents">
              <span className="room-base" />
              {people([0, 1, 2, 3, 4, 5, 6, 7], 1)}
              <Layer cut={CALM[1]} on />
              {people(FAR, 0)}
              <Layer cut={CALM[0]} on />
              {people(NEAR, 0)}
            </div>
            <DeskLamp className="room-lamp" name="Ceiling lamp" />
            <div aria-hidden className="contents">
              {PEOPLE.slice(0, SEATED).map((_, i) => (
                <span key={i} className="room-say" data-on style={vars(spot(i))}>
                  <b>B</b>
                </span>
              ))}
              <div className="room-answer" data-on>
                <b>?</b>
              </div>
            </div>
          </div>
        </div>
      }
      aside={
        <>
          <p className="mb-2 text-sm text-ink-soft">100 questions for each model</p>
          <CardTitle>What I did</CardTitle>
          <ol className="card-steps">
            {STEPS.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          <CardFoot>
            <div role="group" aria-label="Show in the picture who gives the wrong answers" className="room-keys pp-marks flex flex-wrap gap-1.5">
              {WHO.map((w) => (
                <button key={w.who} type="button" className="pj-key flex items-center gap-2" aria-pressed={w.who === who} onClick={() => setWho(w.who)}>
                  <i aria-hidden className="pp-mark" data-kind={w.who === "peers" ? "peer" : "anon"} />
                  {w.name}
                </button>
              ))}
            </div>
          </CardFoot>
        </>
      }
    >
      <p className="mb-2 text-sm text-ink-soft">
        <Dotted items={facts} />
      </p>
      <CardTitle href={href}>{exp.title}</CardTitle>
      <CardText>
        A test of peer pressure on three small language models: Ministral 3B, 8B and 14B. Do they drop a correct answer when others give a wrong one, and does it matter whether anyone is named as saying it?
      </CardText>
      <CardFoot>
        <p className="flex gap-4 font-medium">
          <CardLink href={href} label={`Open the experiment: ${exp.title}`}>
            Open the experiment
          </CardLink>
          {exp.repo && (
            <CardLink href={exp.repo} label={`${exp.title} on GitHub`}>
              Code
            </CardLink>
          )}
        </p>
      </CardFoot>
    </Card>
  );
}
