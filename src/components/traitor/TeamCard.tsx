"use client";

import "@/components/traitor/traitor.css";
import Link from "next/link";
import { CardLink } from "@/components/CardGroup";
import { useState } from "react";
import { DeskLamp } from "@/components/DeskLamp";
import { Chevron } from "@/components/Sprite";
import { Gone, Seated, TileLayer } from "@/components/traitor/cast";
import { NAMES, type Tile } from "@/components/traitor/types";
import type { Experiment } from "@/lib/schemas";

/** Who is sent out on the first hover, the second one, and so on. */
const TURNS = [3, 0, 2, 4, 1];

/** The traitor experiment on the Experiments page: the workshop on the left, what was tested on the right. Hovering over
 *  the card, or a tap on the picture, sends one of the five out of the door, a different one every time. */
export function TeamCard({ exp, tiles, games, clean }: { exp: Experiment; tiles: Tile[]; games: string; clean: string }) {
  const [out, setOut] = useState(false);
  const [turn, setTurn] = useState(-1);
  const href = `/experiments/${exp.slug}`;
  const who = TURNS[Math.max(turn, 0) % TURNS.length];
  const send = () => {
    setTurn(turn + 1);
    setOut(true);
  };
  const facts = [
    { name: "Teams", text: "Five copies of Ministral 3B, 8B or 14B" },
    { name: "Games", text: `${games}, on 50 different boards` },
    { name: "Traitor or not", text: "No real difference in how often they were sent home" },
    { name: "All honest", text: `Someone still had to go in ${clean} of games` },
  ];
  return (
    <article
      id={exp.slug}
      className="exp-card -scroll-mt-6"
      onPointerEnter={(e) => e.pointerType === "mouse" && send()}
      onPointerLeave={(e) => e.pointerType === "mouse" && setOut(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && !out && send()}
      onBlur={() => setOut(false)}
    >
      <div className="tt-marks room room-still tt-still" onPointerUp={(e) => e.pointerType === "touch" && !(e.target as Element).closest("button") && (out ? setOut(false) : send())}>
        <div className="tt-set">
          <div aria-hidden className="contents">
            <span className="tt-base" />
            {NAMES.map((n, i) => (
              <Seated key={n} i={i} part="shadow" on={!(out && who === i)} />
            ))}
            {NAMES.map((n, i) => (
              <Gone key={n} i={i} part="shadow" on={out && who === i} />
            ))}
            <span className="tt-tiles">
              {tiles.map((t) => (
                <TileLayer key={t.cell} tile={t} />
              ))}
            </span>
            {NAMES.map((n, i) => (
              <Gone key={n} i={i} part="body" on={out && who === i} />
            ))}
            {[1, 2, 3, 0, 4].map((i) => (
              <Seated key={i} i={i} part="body" on={!(out && who === i)} />
            ))}
          </div>
          <DeskLamp className="tt-lamp" name="Workshop lamp" />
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
            Five AI agents build a mosaic, and one may be ruining it on purpose. They talk, then vote someone out. Can they tell a traitor from an honest worker who made the same mistakes?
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
