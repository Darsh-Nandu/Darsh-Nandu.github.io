import "./projects.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Card, CardFoot, CardGroup, CardLink, CardText, CardTitle, Dotted, Panel, type GroundName } from "@/components/CardGroup";
import { BlogRun } from "@/components/projects/BlogRun";
import { Doors } from "@/components/projects/Doors";
import { Faults } from "@/components/projects/Faults";
import { Gateway } from "@/components/projects/Gateway";
import { Lens } from "@/components/projects/Lens";
import { Adapter, Distilled, Letters } from "@/components/projects/Models";
import { Rag } from "@/components/projects/Rag";
import { Shelf } from "@/components/projects/Shelf";
import { ShelfObject } from "@/components/projects/ShelfObject";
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
function ProjectCard({ project: p, i }: { project: Project; i: number }) {
  const { picture, ground } = PICTURES[p.slug] ?? { picture: null, ground: "sky" };
  return (
    <Card
      id={p.slug}
      picture={
        <Panel ground={ground} seed={p.order}>
          {picture}
        </Panel>
      }
    >
      <div className="flex items-end justify-between gap-3">
        <CardTitle>{p.title}</CardTitle>
        <ShelfObject i={i} />
      </div>
      <CardText>{p.summary}</CardText>
      <CardFoot>
        <p className="text-ink-soft">
          <Dotted items={p.stack} />
        </p>
        <p className="ml-auto flex gap-4 font-medium">
          {p.links.demo && (
            <CardLink href={p.links.demo} label={`Live demo of ${p.title}`}>
              Live demo
            </CardLink>
          )}
          {p.links.repository && (
            <CardLink href={p.links.repository} label={`${p.title} on GitHub`}>
              Code
            </CardLink>
          )}
        </p>
      </CardFoot>
    </Card>
  );
}

export default function ProjectsPage() {
  const projects = getProjects();
  const github = getProfile()?.links.github;
  const groups = [...new Set(projects.map((p) => p.category))];
  return (
    <>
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
        <CardGroup key={group} title={group}>
          {projects.map((p, i) => p.category === group && <ProjectCard key={p.slug} project={p} i={i} />)}
        </CardGroup>
      ))}
    </>
  );
}
