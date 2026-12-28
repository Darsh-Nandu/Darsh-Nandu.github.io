"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { App } from "@/lib/schemas";

const TYPE = 28;
/** How long each line of the run waits before it appears, in milliseconds. */
const wait = (line: string) => (line.startsWith("~") ? 420 : line.startsWith("epoch") ? 170 : 320);

/** Plays back a real terminal session once it is scrolled into view. Every line
 *  is in the page from the start, so nothing moves and it reads without scripts. */
export function Terminal({ run, active }: { run: NonNullable<App["terminal"]>; active: boolean }) {
  const { command, lines } = run;
  const total = command.length + lines.length;
  const [at, setAt] = useState(total);
  const box = useRef<HTMLDivElement>(null);
  const timer = useRef(0);

  const play = useCallback(() => {
    clearTimeout(timer.current);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setAt(total);
    let n = 0;
    const next = () => {
      setAt(n);
      if (n >= total) return;
      const line = lines[n - command.length];
      timer.current = window.setTimeout(next, n < command.length ? TYPE : wait(line));
      n++;
    };
    next();
  }, [command, lines, total]);

  useEffect(() => {
    const el = box.current;
    if (!el || !active) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        play();
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(timer.current);
      setAt(total);
    };
  }, [active, play, total]);

  const shown = at - command.length;
  // On small screens the window follows the newest line, like a real terminal.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const last = el.querySelectorAll<HTMLElement>("[data-line]")[Math.max(0, Math.min(shown, lines.length) - 1)];
    el.scrollTop = shown > 0 && last ? last.offsetTop + last.offsetHeight - el.clientHeight + parseFloat(getComputedStyle(el).paddingBottom) : 0;
  }, [shown, lines.length]);

  return (
    <>
      <div ref={box} className="term" tabIndex={active ? 0 : -1} role="group" aria-label={run.note}>
        <p>
          <span className="term-prompt">$ </span>
          <b>{command.slice(0, at)}</b>
          {at < command.length && <i className="term-caret" />}
          <span className="invisible">{command.slice(at)}</span>
        </p>
        {lines.map((l, i) => (
          <p key={i} data-line className={`${l.startsWith("~") ? "term-dim" : ""} ${i < shown ? "" : "invisible"}`}>
            {l.replace(/^~/, "")}
          </p>
        ))}
      </div>
      <button type="button" onClick={play} className="app-chip term-replay" tabIndex={active ? 0 : -1}>
        {at < total ? "Running" : "Replay"}
      </button>
    </>
  );
}
