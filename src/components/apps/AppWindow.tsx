"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Terminal } from "@/components/apps/Terminal";
import { usePhoto } from "@/components/PhotoRow";
import type { App } from "@/lib/schemas";

type Shot = App["shots"][number];

/** A screenshot in the window. A click opens it large, in the theme that is on. */
function Screen({ app, shot }: { app: App; shot: Shot }) {
  const src = (theme: "light" | "dark") => `/apps/${app.slug}/${shot[theme]}`;
  const alt = `${app.name}: ${shot.note}`;
  const { show, viewer } = usePhoto({ src: src("light"), alt });
  return (
    <>
      <button
        type="button"
        className="app-screen"
        aria-label={`Enlarge: ${alt}`}
        onClick={(e) => show({ src: src(document.documentElement.dataset.theme === "dark" ? "dark" : "light"), alt }, e.currentTarget)}
      >
        {(["light", "dark"] as const).map((theme) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={theme} src={src(theme)} width={shot.width} height={shot.height} alt="" loading="lazy" decoding="async" className={theme === "dark" ? "hidden [[data-theme=dark]_&]:block" : "[[data-theme=dark]_&]:hidden"} />
        ))}
        <span aria-hidden className="app-chip">
          Enlarge
        </span>
      </button>
      {viewer}
    </>
  );
}

/** One app in its own window, with tabs for the terminal and each screenshot. */
export function AppWindow({ app, children }: { app: App; children: ReactNode }) {
  const views = [...(app.terminal ? [app.terminal] : []), ...app.shots];
  const [at, setAt] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const first = app.terminal ? 1 : 0;
  const id = (kind: string, i: number) => `${app.slug}-${kind}-${i}`;
  const pane = (i: number) => ({ id: id("panel", i), role: "tabpanel", "aria-labelledby": id("tab", i), "data-on": at === i || undefined });

  const move = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const to = (at + step + views.length) % views.length;
    setAt(to);
    list.current?.querySelectorAll<HTMLElement>("[role=tab]")[to]?.focus();
  };

  return (
    <div className="app-show">
      <div className="app-stage pj-panel" data-ground={app.ground}>
        {children}
        <div className="app-window" data-screen={at >= first || undefined}>
          <div className="app-bar">
            <i />
            <i />
            <i />
            <span key={at}>{views[at].note}</span>
          </div>
          <div className="app-view">
            {app.terminal && (
              <div {...pane(0)} className="app-pane app-pane-term">
                <Terminal run={app.terminal} active={at === 0} />
              </div>
            )}
            {app.shots.map((s, i) => (
              <div key={s.label} {...pane(i + first)} className="app-pane">
                <Screen app={app} shot={s} />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div ref={list} role="tablist" aria-label={`${app.name} in pictures`} className="app-tabs" onKeyDown={move} style={{ ["--n" as string]: views.length, ["--at" as string]: at }}>
        {views.map((v, i) => (
          <button key={v.label} type="button" role="tab" id={id("tab", i)} aria-controls={id("panel", i)} aria-selected={at === i} tabIndex={at === i ? 0 : -1} onClick={() => setAt(i)}>
            {v.label}
          </button>
        ))}
      </div>
    </div>
  );
}
