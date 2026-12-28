"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import type { App } from "@/lib/schemas";

const TYPE = 28;
/** How long each line of the run waits before it appears, in milliseconds. */
const wait = (line: string) => (line.startsWith("~") ? 420 : line.startsWith("epoch") ? 170 : 320);

/** Plays back a real terminal session once it is scrolled into view. Every line
 *  is in the page from the start, so nothing moves and it reads without scripts. */
function Terminal({ run, active }: { run: NonNullable<App["terminal"]>; active: boolean }) {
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
      <button type="button" onClick={play} className="term-replay" tabIndex={active ? 0 : -1}>
        {at < total ? "Running" : "Replay"}
      </button>
    </>
  );
}

/** One app in its own window, with tabs for the terminal and each screenshot. */
export function AppShowcase({ app, children }: { app: App; children: ReactNode }) {
  const tabs = [...(app.terminal ? [{ label: app.terminal.label, note: app.terminal.note }] : []), ...app.shots.map(({ label, note }) => ({ label, note }))];
  const [tab, setTab] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const first = app.terminal ? 1 : 0;
  const id = (kind: string, i: number) => `${app.slug}-${kind}-${i}`;

  const move = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const to = (tab + step + tabs.length) % tabs.length;
    setTab(to);
    list.current?.querySelectorAll<HTMLElement>("[role=tab]")[to]?.focus();
  };

  return (
    <div className="app-show">
      <div className="app-stage">
        {children}
        <div className="app-window">
          <div className="app-bar">
            <i />
            <i />
            <i />
            <span key={tab}>{tabs[tab].note}</span>
          </div>
          <div className="app-view">
            {app.terminal && (
              <div id={id("panel", 0)} role="tabpanel" aria-labelledby={id("tab", 0)} data-on={tab === 0 || undefined} className="app-pane app-pane-term">
                <Terminal run={app.terminal} active={tab === 0} />
              </div>
            )}
            {app.shots.map((s, i) => (
              <div key={s.label} id={id("panel", i + first)} role="tabpanel" aria-labelledby={id("tab", i + first)} data-on={tab === i + first || undefined} className="app-pane">
                {(["light", "dark"] as const).map((theme) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={theme} src={`/apps/${app.slug}/${s[theme]}`} width={s.width} height={s.height} alt={`${app.name}: ${s.note}`} loading="lazy" decoding="async" className={theme === "dark" ? "hidden [[data-theme=dark]_&]:block" : "[[data-theme=dark]_&]:hidden"} />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div ref={list} role="tablist" aria-label={`${app.name} in pictures`} className="app-tabs" onKeyDown={move} style={{ ["--n" as string]: tabs.length, ["--at" as string]: tab }}>
        {tabs.map((t, i) => (
          <button key={t.label} type="button" role="tab" id={id("tab", i)} aria-controls={id("panel", i)} aria-selected={tab === i} tabIndex={tab === i ? 0 : -1} onClick={() => setTab(i)}>
            {t.label}
          </button>
        ))}
      </div>
    </div>
  );
}
