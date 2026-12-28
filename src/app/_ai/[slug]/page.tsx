import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/Cards";
import { Tab } from "@/components/Bits";
import { Markdown } from "@/components/Markdown";
import { ProjectRow } from "@/components/ProjectTile";
import { TILE_COLORS } from "@/lib/colors";
import { Icon, iconByName } from "@/components/PixelArt";
import { getDomain, getDomains, getProjects, getPublications } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getDomains().map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = getDomain((await params).slug);
  return { title: d ? `${d.title} · AI notes` : "AI notes", description: d?.summary };
}

const STATUS_LABEL = { written: "Notes", drafting: "Drafting", planned: "Planned" } as const;

export default async function DomainPage({ params }: Props) {
  const { slug } = await params;
  const domain = getDomain(slug);
  if (!domain) notFound();
  const all = getDomains();
  const idx = all.findIndex((d) => d.slug === slug);
  const prev = all[idx - 1];
  const next = all[idx + 1];
  const papers = getPublications().filter((p) => domain.papers.includes(p.key));
  const projects = getProjects().filter((p) => domain.projects.includes(p.slug));
  const color = TILE_COLORS[(domain.tile - 1) % TILE_COLORS.length];

  return (
    <>
      <PageHeader tab="AI notes" title={domain.title} blurb={domain.summary} dot="var(--indigo)">
        <p className="mt-6 flex flex-wrap items-center gap-2">
          <span className="w-10 h-10 grid place-items-center text-[#11102b]" style={{ background: color, ["--px-accent" as string]: "#ffffff" }}>
            <Icon name={iconByName(domain.icon)} size={24} />
          </span>
          <span className="chip">Area {String(idx + 1).padStart(2, "0")}</span>
          <span className="chip">{STATUS_LABEL[domain.status]}</span>
        </p>
      </PageHeader>

      <div className="wrap pt-12 grid gap-12 lg:grid-cols-[1.5fr_1fr]">
        <article className="prose min-w-0">
          <Markdown source={domain.body} />
        </article>

        <aside className="space-y-10 min-w-0">
          {papers.length > 0 && (
            <section>
              <Tab color="var(--amber)">My papers here</Tab>
              <ul className="mt-4 space-y-3">
                {papers.map((p) => (
                  <li key={p.key}>
                    <Link href={`/papers/${p.key}`} className="group block p-3 bg-panel border border-line hover:border-ink">
                      <span className="block font-semibold leading-snug group-hover:text-accent-text">{p.title}</span>
                      <span className="mt-1.5 flex flex-wrap gap-1.5">
                        <span className="chip">{p.status}</span>
                        <span className="chip">{p.year}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {projects.length > 0 && (
            <section>
              <Tab color="var(--cyan)">What I built here</Tab>
              <div className="mt-4 grid grid-cols-1 gap-3">
                {projects.map((p) => (
                  <ProjectRow key={p.slug} project={p} />
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>

      <nav className="wrap mt-14 pt-6 pb-24 border-t border-line grid gap-4 sm:grid-cols-3" aria-label="More areas">
        {prev ? (
          <Link href={`/ai/${prev.slug}`} className="group block">
            <span className="label text-ink-soft">← Previous area</span>
            <span className="block font-semibold group-hover:text-accent-text">{prev.title}</span>
          </Link>
        ) : (
          <span />
        )}
        <Link href="/ai" className="link font-semibold sm:text-center self-end">
          All areas
        </Link>
        {next && (
          <Link href={`/ai/${next.slug}`} className="group block sm:text-right">
            <span className="label text-ink-soft">Next area →</span>
            <span className="block font-semibold group-hover:text-accent-text">{next.title}</span>
          </Link>
        )}
      </nav>
    </>
  );
}
