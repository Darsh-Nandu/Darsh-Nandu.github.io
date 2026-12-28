import "./projects.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { InView, Roll } from "@/components/home/Motion";
import { Knots } from "@/components/home/TitleRow";
import { Tips } from "@/components/peer/Tips";
import { BlogRun } from "@/components/projects/BlogRun";
import { Doors } from "@/components/projects/Doors";
import { Faults } from "@/components/projects/Faults";
import { Gateway } from "@/components/projects/Gateway";
import { Lens } from "@/components/projects/Lens";
import { Adapter, Distilled, Letters } from "@/components/projects/Models";
import { Panel, ShelfObject, type GroundName } from "@/components/projects/Panel";
import { Rag } from "@/components/projects/Rag";
import { Shelf } from "@/components/projects/Shelf";
import { Chevron } from "@/components/Sprite";
import { getProfile, getProjects } from "@/lib/content";
import type { Project } from "@/lib/schemas";

export const metadata: Metadata = { title: "Projects", description: "AI agents, models from scratch, retrieval, interpretability and tools, each with a picture you can play with." };

/** The picture of each project. */
const PICTURES: Record<string, { picture: ReactNode; ground: GroundName }> = {
  "blog-writing-agent": { picture: <BlogRun />, ground: "coral" },
  "ai-failover": { picture: <Gateway />, ground: "sky" },
  minigpt: { picture: <Letters />, ground: "lilac" },
  "lora-from-scratch": { picture: <Adapter />, ground: "peach" },
  "knowledge-distillation": { picture: <Distilled />, ground: "pink" },
  "corrective-rag": { picture: <Rag />, ground: "mint" },
  "neural-network-debugger": { picture: <Lens />, ground: "lilac" },
  "data-quality-kit": { picture: <Faults />, ground: "gold" },
  "ts-auth-jwt": { picture: <Doors />, ground: "coral" },
};

/** One project: its picture on top, the words below. */
function Card({ project: p, i }: { project: Project; i: number }) {
  const { picture, ground } = PICTURES[p.slug] ?? { picture: null, ground: "sky" };
  const links = [
    { href: p.links.demo, text: "Live demo", label: `Live demo of ${p.title}` },
    { href: p.links.repository, text: "Code", label: `${p.title} on GitHub` },
  ];
  return (
    <article id={p.slug} className="pj-card -scroll-mt-6">
      <Panel ground={ground} seed={p.order}>
        <InView className="w-full">
          <Tips>{picture}</Tips>
        </InView>
      </Panel>
      <div className="flex flex-col px-5 pb-5 pt-4">
        <div className="flex items-end justify-between gap-3">
          <h3 className="pb-1 text-[1.375rem] font-medium leading-tight tracking-[-0.025em]">{p.title}</h3>
          <ShelfObject i={i} />
        </div>
        <p className="mt-2 text-[0.9375rem] leading-normal text-ink-soft text-pretty">{p.summary}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-4 text-sm">
          <p className="text-ink-soft">
            {p.stack.map((s, k) => (
              <span key={s} className="whitespace-nowrap">
                {k > 0 && <span aria-hidden className="mx-2 inline-block size-[5px] bg-orange align-middle" />}
                {s}
              </span>
            ))}
          </p>
          <p className="ml-auto flex gap-4 font-medium">
            {links.map(
              (l) =>
                l.href && (
                  <a key={l.text} href={l.href} target="_blank" rel="noopener noreferrer" aria-label={l.label} className="flex items-center gap-1.5 py-1 underline decoration-transparent decoration-2 underline-offset-4 transition-colors hover:decoration-orange">
                    {l.text} <Chevron size={8} />
                  </a>
                ),
            )}
          </p>
        </div>
      </div>
    </article>
  );
}

export default function ProjectsPage() {
  const projects = getProjects();
  const github = getProfile()?.links.github;
  const groups = [...new Set(projects.map((p) => p.category))];
  return (
    <div className="pj">
      <header className="relative overflow-hidden border-b border-line">
        <Shelf projects={projects} />
        <div className="frame frame-pad pointer-events-none relative !border-transparent pt-14 max-lg:pb-[19.5rem] sm:max-lg:pb-[26rem] md:pt-20 lg:min-h-[29rem] xl:min-h-[37.5rem]">
          <div className="pointer-events-auto w-fit lg:max-w-[20rem] xl:max-w-[25rem]">
            <h1 className="text-[clamp(2.8rem,6.4vw,5.5rem)] font-medium leading-none tracking-[-0.045em]">Projects</h1>
            <p className="mt-6 text-pretty text-lg leading-relaxed md:text-xl">Agents, small models from scratch, and tools. Pick one from the shelf.</p>
            {github && (
              <a href={github} target="_blank" rel="noopener noreferrer" className="home-btn mt-8 !bg-ink !text-paper hover:!bg-orange hover:!text-on-accent">
                GitHub profile <Chevron />
              </a>
            )}
          </div>
        </div>
      </header>

      {groups.map((group) => (
        <section key={group} aria-label={group}>
          <div className="border-b border-line">
            <InView className="frame frame-pad py-10 md:py-14">
              <h2 className="home-title">
                <Roll text={group} />
              </h2>
              <Knots />
            </InView>
          </div>
          <div className="border-b border-line">
            <div className="frame pj-cards">
              {projects.map((p, i) => p.category === group && <Card key={p.slug} project={p} i={i} />)}
              <Knots />
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}
