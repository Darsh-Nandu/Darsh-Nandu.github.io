import type { Metadata } from "next";
import { Bench } from "@/components/Bench";
import { Card, CardGroup, Dotted, Ground, Panel } from "@/components/CardGroup";
import { CopyButton } from "@/components/Reveal";
import { Chevron } from "@/components/Sprite";
import { AppWindow } from "@/components/apps/AppWindow";
import { Blueprint } from "@/components/apps/Blueprint";
import { getApps, getProfile } from "@/lib/content";
import type { App } from "@/lib/schemas";

export const metadata: Metadata = { title: "Apps", description: "Apps I built that you can install and use yourself." };

/** One app: what it does on the left, and the app itself in a window on the right. */
function AppCard({ app }: { app: App }) {
  return (
    <article id={app.slug} className="app-card -scroll-mt-6">
      <div className="flex min-w-0 flex-col px-5 py-6 md:p-7">
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/apps/${app.slug}/icon.svg`} alt="" width={64} height={64} loading="lazy" className="size-12" />
          <div>
            <h3 className="text-[1.625rem] font-medium leading-none tracking-[-0.03em]">{app.name}</h3>
            <p className="mt-1.5 text-[0.9375rem] leading-snug">{app.tagline}</p>
          </div>
        </div>
        <p className="mt-5 text-pretty text-[0.9375rem] leading-relaxed text-ink-soft">{app.summary}</p>
        {app.facts.length > 0 && (
          <dl className="app-facts">
            {app.facts.map((f) => (
              <div key={f.name}>
                <dt>{f.name}</dt>
                <dd>{f.text}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="mt-auto pt-6">
          {app.install && (
            <div className="app-install">
              <code>{app.install}</code>
              <CopyButton text={app.install} />
            </div>
          )}
          <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-3">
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
          </div>
        </div>
      </div>
      <AppWindow app={app}>
        <Ground seed={app.order + 3} cols={13} rows={9} />
      </AppWindow>
    </article>
  );
}

/** An app that is not ready yet, or the place where the next one will be. */
function SoonCard({ app }: { app?: App }) {
  return (
    <Card
      id={app?.slug}
      row
      picture={
        <Panel ground={app?.ground ?? "lilac"} seed={app?.order ?? 12}>
          <Blueprint />
        </Panel>
      }
    >
      <div className="my-auto">
        <h3 className="text-[1.625rem] font-medium leading-tight tracking-[-0.03em]">{app?.name ?? "The next app"}</h3>
        {app && <p className="mt-1.5 text-[0.9375rem] leading-snug">{app.tagline}</p>}
        <p className="mt-3 max-w-[38rem] text-pretty text-[0.9375rem] leading-relaxed text-ink-soft">{app?.summary ?? "What I build next will show up here first, before it is ready to install."}</p>
      </div>
    </Card>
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
      <CardGroup title="Coming Soon">{soon.length ? soon.map((a) => <SoonCard key={a.slug} app={a} />) : <SoonCard />}</CardGroup>
    </>
  );
}
