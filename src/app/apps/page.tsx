import type { Metadata } from "next";
import { AppShowcase } from "@/components/AppShowcase";
import { Bench } from "@/components/Bench";
import { CopyButton } from "@/components/Reveal";
import { Chevron } from "@/components/Sprite";
import { Mosaic } from "@/components/home/Art";
import { getApps, getProfile } from "@/lib/content";

export const metadata: Metadata = { title: "Apps", description: "Apps I built that you can install and use yourself." };

export default function AppsPage() {
  const github = getProfile()?.links.github;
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

      {/* ---------------- One row for each app ---------------- */}
      {getApps().map((app) => (
        <article key={app.slug} id={app.slug} className="-scroll-mt-6 border-b border-line">
          <div className="frame lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
            <div className="frame-pad flex flex-col items-start py-10 md:py-14">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/apps/${app.slug}/icon.svg`} alt="" width={64} height={64} className="size-14 md:size-16" />
              <h2 className="mt-6 text-balance">
                <span className="block text-[clamp(2.2rem,4vw,3.25rem)] font-medium leading-none tracking-[-0.035em]">{app.name}</span>
                <span className="mt-3 block text-lg font-medium leading-snug tracking-[-0.01em] md:text-xl">{app.tagline}</span>
              </h2>
              <p className="mt-5 text-pretty leading-relaxed text-ink-soft">{app.summary}</p>
              <p className="mt-5 text-sm text-ink-soft">
                {app.about.map((a, i) => (
                  <span key={a} className="whitespace-nowrap">
                    {i > 0 && <span aria-hidden className="mx-2.5 inline-block size-1.5 bg-orange align-middle" />}
                    {a}
                  </span>
                ))}
              </p>
              <div className="mt-auto w-full pt-9">
                {app.install && (
                  <div className="app-install">
                    <code>{app.install}</code>
                    <CopyButton text={app.install} />
                  </div>
                )}
                <p className="mt-4 flex flex-wrap gap-3">
                  <a href={app.code} target="_blank" rel="noopener noreferrer" className="home-btn !bg-ink !text-paper hover:!bg-orange hover:!text-on-accent">
                    See it on GitHub <Chevron />
                  </a>
                  {app.site && (
                    <a href={app.site} target="_blank" rel="noopener noreferrer" className="home-btn">
                      Try it <Chevron />
                    </a>
                  )}
                </p>
              </div>
            </div>
            <AppShowcase app={app}>
              <Mosaic tone={app.tone} seed={app.slug} cols={14} rows={10} />
            </AppShowcase>
          </div>
          {app.facts.length > 0 && (
            <div className="border-t border-line">
              <dl className="frame grid grid-cols-2 md:grid-cols-4">
                {app.facts.map((f) => (
                  <div key={f.label} className="flex flex-col-reverse justify-end border-line px-5 py-6 max-md:[&:nth-child(even)]:border-l max-md:[&:nth-child(n+3)]:border-t md:px-6 md:[&:not(:first-child)]:border-l lg:px-9">
                    <dt className="mt-2 text-sm leading-snug text-ink-soft text-pretty">{f.label}</dt>
                    <dd className="whitespace-nowrap text-[clamp(1.4rem,6.4vw,1.75rem)] font-medium leading-none tracking-[-0.03em] tabular-nums md:text-[1.6rem] xl:text-[2rem]">{f.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </article>
      ))}
    </>
  );
}
