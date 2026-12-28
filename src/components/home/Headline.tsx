"use client";

import { useEffect, useRef, useState } from "react";
import { Letters } from "@/components/home/Motion";
import { Sprite } from "@/components/Sprite";
import type { SpriteName } from "@/lib/sprites";

/* The statements the headline moves through. `first` is the top line. On the
   second line the picture sits between `before` and `after`. Keep every line
   under about 22 letters so each statement fits on two lines (three on a
   phone). */
const STATEMENTS: { first: string; before?: string; art: SpriteName; after: string }[] = [
  { first: "I study where language", before: "models", art: "bubble", after: "break." },
  { first: "I study how to design", before: "complex", art: "build", after: "systems." },
  { first: "I am into open source", before: "and", art: "laptop", after: "local AI." },
  { first: "I work in AI safety", art: "guard", after: "for Indian languages." },
  { first: "I study how a model", before: "can", art: "forget", after: "forget." },
];
const HOLD = 5400;
const PLAY = 5900; // a little longer, so a picture never restarts while it leaves

export function Headline({ name }: { name: string }) {
  const [{ now, last }, setTurn] = useState({ now: 0, last: -1 });
  const paused = useRef(false);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (document.hidden || paused.current || scrollY > innerHeight) return;
      setTurn(({ now }) => ({ now: (now + 1) % STATEMENTS.length, last: now }));
    }, HOLD);
    return () => clearInterval(id);
  }, []);

  return (
    <h1
      className="mt-8 w-full max-w-[56rem] font-medium text-[clamp(min(2.5rem,10.4vw),5.6vw,4.9rem)] leading-[1.06] tracking-[-0.035em]"
      onPointerEnter={() => (paused.current = true)}
      onPointerLeave={() => (paused.current = false)}
    >
      <span className="sr-only">
        I&rsquo;m {name}. {STATEMENTS.map((s) => [s.first, s.before, s.after].filter(Boolean).join(" ")).join(" ")}
      </span>
      <span aria-hidden className="block">
        <Letters text={`I\u2019m ${name}.`} />
      </span>
      {/* Every statement sits in the same grid cell, so the tallest one sets the
          height and nothing below moves when they change. */}
      <span aria-hidden className="grid grid-cols-[minmax(0,1fr)] max-md:text-balance" style={{ ["--lag" as string]: last < 0 ? "0ms" : "280ms" }}>
        {STATEMENTS.map((s, i) => (
          <span key={s.first} className="say" data-state={i === now ? "on" : i === last ? "off" : undefined}>
            <span className="md:block">
              <Letters text={s.first} start={220} />
            </span>{" "}
            <span className="md:whitespace-nowrap">
              {s.before && (
                <>
                  <Letters text={s.before} start={520} />{" "}
                </>
              )}
              {/* The picture stays with the word it belongs to */}
              <span className={s.after.length > 12 ? undefined : "whitespace-nowrap"}>
                <span className="say-art">
                  <Sprite
                    name={s.art}
                    px="var(--hp)"
                    {...(s.art === "bubble" ? { frames: "bub" } : { ms: PLAY })}
                    className="[--hp:2px] md:[--hp:3px] xl:[--hp:4px]"
                  />
                </span>
                <Letters text={s.after} start={640} />
              </span>
            </span>
          </span>
        ))}
      </span>
    </h1>
  );
}
