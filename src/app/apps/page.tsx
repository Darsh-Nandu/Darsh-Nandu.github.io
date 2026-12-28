import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Bench } from "@/components/Bench";
import { CardGroup, Dotted, Ground } from "@/components/CardGroup";
import { CopyButton } from "@/components/Reveal";
import { Chevron } from "@/components/Sprite";
import { AppWindow } from "@/components/apps/AppWindow";
import { Blueprint, SoonIcon } from "@/components/apps/Blueprint";
import { getApps, getProfile } from "@/lib/content";
import type { App } from "@/lib/schemas";

export const metadata: Metadata = { title: "Apps", description: "Apps I built that you can install and use yourself." };

/** The left half of a card: the name, what it is, a few facts, the install line and its links. */
function Words({ icon, name, tagline, summary, facts, install, children }: { icon: ReactNode; name: string; tagline: string; summary: string; facts: { name: string; text: ReactNode }[]; install?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col px-5 py-6 md:p-7">
      <div className="flex items-center gap-4">
        {icon}
        <div>
          <h3 className="text-[1.625rem] font-medium leading-none tracking-[-0.03em]">{name}</h3>
          <p className="mt-1.5 text-[0.9375rem] leading-snug">{tagline}</p>
        </div>
      </div>
      <p className="mt-5 text-pretty text-[0.9375rem] leading-relaxed text-ink-soft">{summary}</p>
      {facts.length > 0 && (
        <dl className="app-facts">
          {facts.map((f) => (
            <div key={f.name}>
              <dt>{f.name}</dt>
              <dd>{f.text}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="mt-auto pt-6">
        {install && <div className="app-install">{install}</div>}
        <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-3">{children}</div>
      </div>
    </div>
  );
}

/** One app: what it does on the left, and the app itself in a window on the right. */
function AppCard({ app }: { app: App }) {
  return (
    <article id={app.slug} className="app-card -scroll-mt-6">
      <Words
        // eslint-disable-next-line @next/next/no-img-element
        icon={<img src={`/apps/${app.slug}/icon.svg`} alt="" width={64} height={64} loading="lazy" className="size-12" />}
        name={app.name}
        tagline={app.tagline}
        summary={app.summary}
        facts={app.facts}
        install={
          app.install && (
            <>
              <code>{app.install}</code>
              <CopyButton text={app.install} />
            </>
          )
        }
      >
        {app.code && (
          <a href={app.code} target="_blank" rel="noopener noreferrer" className="home-btn !bg-ink !py-3 !text-paper hover:!bg-orange hover:!text-on-accent">
            See it on GitHub <Chevron />
          </a>
        )}
        {app.site && (
          <a href={app.site} target="_blank" rel="noopener noreferrer" className="home-btn !py-3">
            Try it <Chevron />
          </a>
        )}
        <p className="text-sm text-ink-soft">
          <Dotted items={app.about} />
        </p>
      </Words>
      <AppWindow app={app}>
        <Ground seed={app.order + 3} cols={13} rows={9} />
      </AppWindow>
    </article>
  );
}

/** What is not known about an app yet: a row of empty squares, with one that goes along it. */
const blank = (squares: number) => <span role="img" aria-label="Not known yet" className="app-blank" style={{ ["--w" as string]: squares }} />;
const BLANKS = [
  { name: "Works with", text: blank(19) },
  { name: "Runs on", text: blank(12) },
  { name: "Use it from", text: blank(16) },
];

/** An app that is not ready yet, or the place where the next one will be. The same card, not filled in yet. */
function SoonCard({ app, github }: { app?: App; github?: string }) {
  return (
    <article id={app?.slug} className="app-card -scroll-mt-6">
      <Words
        icon={<SoonIcon />}
        name={app?.name ?? "The next app"}
        tagline={app?.tagline ?? "Not ready yet"}
        summary={app?.summary ?? "What I build next will show up here first, before it is ready to install."}
        facts={app?.facts.length ? app.facts : BLANKS}
        install={<code className="text-ink-soft">Nothing to install yet</code>}
      >
        {(app?.code ?? github) && (
          <a href={app?.code ?? github} target="_blank" rel="noopener noreferrer" className="home-btn !py-3">
            {app?.code ? "See it on GitHub" : "Follow along on GitHub"} <Chevron />
          </a>
        )}
      </Words>
      <div className="app-show">
        <div className="app-stage pj-panel" data-ground={app?.ground ?? "lilac"}>
          <Ground seed={(app?.order ?? 9) + 3} cols={13} rows={9} />
          <div className="app-window" data-screen>
            <div className="app-bar">
              <i />
              <i />
              <i />
              <span>Untitled</span>
            </div>
            <div className="app-view">
              <Blueprint />
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function AppsPage() {
  const github = getProfile()?.links.github;
  const apps = getApps();
  const [ready, soon] = [apps.filter((a) => !a.soon), apps.filter((a) => a.soon)];
  return (
    <>
      {/* ---------------- Header ---------------- */}
      <header className="relative overflow-hidden border-b border-line">
        <Bench />
        <div className="frame frame-pad pointer-events-none relative !border-transparent pt-14 max-lg:pb-[18.5rem] sm:max-lg:pb-[24.5rem] md:pt-20 lg:min-h-[31rem] xl:min-h-[34rem]">
          <div className="pointer-events-auto w-fit lg:max-w-[22rem] xl:max-w-[27rem]">
            <h1 className="text-[clamp(2.8rem,6.4vw,5.5rem)] font-medium leading-none tracking-[-0.045em]">Apps</h1>
            <p className="mt-6 text-pretty text-lg leading-relaxed md:text-xl">Things I built that you can install and use yourself.</p>
            {github && (
              <a href={github} target="_blank" rel="noopener noreferrer" className="home-btn mt-8 !bg-ink !text-paper hover:!bg-orange hover:!text-on-accent">
                GitHub profile <Chevron />
              </a>
            )}
          </div>
        </div>
      </header>

      <CardGroup title="Available Now">
        {ready.map((a) => (
          <AppCard key={a.slug} app={a} />
        ))}
      </CardGroup>
      <CardGroup title="Coming Soon">{soon.length ? soon.map((a) => <SoonCard key={a.slug} app={a} github={github} />) : <SoonCard github={github} />}</CardGroup>
    </>
  );
}
