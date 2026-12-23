import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/Cards";
import { PixelCover, Status, Tab } from "@/components/Bits";
import { ProjectRow } from "@/components/ProjectTile";
import { Arrow } from "@/components/PixelArt";
import { Markdown } from "@/components/Markdown";
import { getProject, getProjectDetail, getProjects } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getProjects().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProject((await params).slug);
  return { title: p?.title ?? "Project", description: p?.summary };
}

export default async function ProjectPage({ params }: Props) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  const related = getProjects()
    .filter((p) => p.slug !== project.slug && (p.category === project.category || p.tags.some((t) => project.tags.includes(t))))
    .slice(0, 4);
  const detail = getProjectDetail(project.slug);
  const links = [
    project.links.repository && { label: "Repository", href: project.links.repository },
    project.links.demo && { label: "Live demo", href: project.links.demo },
    project.links.paper && { label: "Paper", href: project.links.paper },
  ].filter(Boolean) as { label: string; href: string }[];
  const facts = [
    ["Area", project.category],
    ["Year", String(project.year)],
    ["Version", project.version ?? "-"],
    ["Stack", project.stack.join(", ") || "-"],
  ];

  return (
    <>
      <PageHeader tab="Projects" title={project.title} blurb={project.summary} dot="var(--cyan)">
        <p className="mt-5 flex flex-wrap items-center gap-2">
          <Status>{project.status}</Status>
          {project.tags.map((t) => (
            <span key={t} className="chip">
              {t}
            </span>
          ))}
        </p>
        {links.length > 0 && (
          <p className="mt-7 flex flex-wrap gap-3">
            {links.map((l, i) => (
              <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className={`btn ${i === 0 ? "btn-primary" : "bg-panel"}`}>
                {l.label} <Arrow />
              </a>
            ))}
          </p>
        )}
      </PageHeader>
      <PixelCover seed={project.slug} cols={64} rows={8} className="block w-full h-40 md:h-56" />
      {detail && (
        <section className="wrap pt-12">
          <Tab color="var(--orange)">Write-up</Tab>
          <div className="prose mt-4 max-w-3xl">
            <Markdown source={detail} skipTitle={project.title} />
          </div>
        </section>
      )}
      <div className="wrap pt-12 grid gap-12 lg:grid-cols-[1fr_1.4fr]">
        <section>
          <Tab>Facts</Tab>
          <dl className="mt-2">
            {facts.map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-6 py-3 border-b border-dashed border-line">
                <dt className="label text-ink-soft">{k}</dt>
                <dd className="font-medium text-right">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
        {related.length > 0 && (
          <section>
            <Tab color="var(--cyan)">Related</Tab>
            <div className="mt-5 grid grid-cols-1 gap-3">
              {related.map((p) => (
                <ProjectRow key={p.slug} project={p} />
              ))}
            </div>
          </section>
        )}
      </div>
      <div className="wrap pt-14">
        <Link href="/projects" className="link font-semibold">
          ← All projects
        </Link>
      </div>
    </>
  );
}
