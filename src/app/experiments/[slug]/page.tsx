import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ComponentType } from "react";
import { PageHeader } from "@/components/Cards";
import { Markdown } from "@/components/Markdown";
import { StatusTag, fmtMonth } from "@/components/ExperimentCard";
import { Arrow } from "@/components/PixelArt";
import { PeerPressurePage } from "@/components/peer/PeerPressurePage";
import { TraitorPage } from "@/components/traitor/TraitorPage";
import { getExperiment, getExperiments } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

/** Experiments with a page built just for them. The rest show their Markdown below. */
const OWN_PAGE: Record<string, ComponentType<{ repo?: string }>> = { "peer-pressure-test": PeerPressurePage, "traitor-in-the-team": TraitorPage };

export const dynamicParams = false;

export function generateStaticParams() {
  return getExperiments().map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const e = getExperiment((await params).slug);
  return { title: e?.title ?? "Experiment", description: e?.summary };
}

export default async function ExperimentPage({ params }: Props) {
  const exp = getExperiment((await params).slug);
  if (!exp) notFound();
  const Own = OWN_PAGE[exp.slug];
  if (Own) return <Own repo={exp.repo} />;
  const external = exp.demo && /^https?:/.test(exp.demo);
  return (
    <>
      <PageHeader tab="Experiments" title={exp.title} blurb={exp.summary} dot="var(--orange)">
        <p className="mt-6 flex flex-wrap items-center gap-2">
          <StatusTag status={exp.status} />
          <span className="chip">{exp.kind}</span>
          <span className="chip">{fmtMonth(exp.date)}</span>
          {exp.tags.map((t) => (
            <span key={t} className="chip">
              {t}
            </span>
          ))}
        </p>
        {(exp.demo || exp.repo) && (
          <p className="mt-7 flex flex-wrap gap-3">
            {exp.demo &&
              (external ? (
                <a href={exp.demo} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                  Try it <Arrow />
                </a>
              ) : (
                <Link href={exp.demo} className="btn btn-primary">
                  Try it <Arrow />
                </Link>
              ))}
            {exp.repo && (
              <a href={exp.repo} target="_blank" rel="noopener noreferrer" className="btn bg-panel">
                Code <Arrow />
              </a>
            )}
          </p>
        )}
      </PageHeader>
      <div className="wrap max-w-3xl pb-24 pt-12">
        <div className="prose">
          <Markdown source={exp.body || "A write-up is on the way."} />
        </div>
        <p className="mt-14">
          <Link href="/experiments" className="link font-semibold">
            ← All experiments
          </Link>
        </p>
      </div>
    </>
  );
}
