import type { Metadata } from "next";
import { PageHeader } from "@/components/Cards";
import { Tab } from "@/components/Bits";
import { ProjectRow, ProjectTile } from "@/components/ProjectTile";
import { CircuitHeader, GutterTraces } from "@/components/ProjectsBackdrop";
import { Icon, iconForCategory } from "@/components/PixelArt";
import { getProjects } from "@/lib/content";
import { slugify } from "@/lib/utils";

export const metadata: Metadata = { title: "Projects", description: "Research tools, agents and infrastructure." };

export default function ProjectsPage() {
  const projects = getProjects();
  const featured = projects.filter((p) => p.featured);
  const categories = [...new Set(projects.map((p) => p.category))];

  return (
    <>
      <PageHeader
        tab="Projects"
        title="Project zoo"
        blurb="Research tools, agents and infrastructure. Featured work first, then everything grouped by area."
        dot="var(--cyan)"
        backdrop={<CircuitHeader />}
      />
      <div className="relative">
        <GutterTraces />
        <div className="wrap pt-12 pb-24 grid gap-10 lg:grid-cols-[13rem_1fr] relative">
          <aside className="hidden lg:block">
            <nav className="sticky top-24" aria-label="Project areas">
              <p className="label text-ink-soft mb-3">Areas</p>
              <ul className="border-l border-line">
                {["Featured", ...categories].map((c) => (
                  <li key={c}>
                    <a
                      href={`#${slugify(c)}`}
                      className="group flex items-center justify-between -ml-px pl-3 pr-1 py-1.5 border-l border-transparent text-sm text-ink-soft hover:text-ink hover:border-orange"
                    >
                      {c}
                      <span className="w-1.5 h-1.5 bg-orange opacity-0 group-hover:opacity-100" />
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-6 font-display font-bold text-5xl leading-none">{String(projects.length).padStart(2, "0")}</p>
              <p className="label text-ink-soft mt-1">projects</p>
            </nav>
          </aside>

          <div className="min-w-0 space-y-14">
            <section id="featured">
              <Tab>Featured</Tab>
              <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {featured.map((p, i) => (
                  <ProjectTile key={p.slug} project={p} index={i} />
                ))}
              </div>
            </section>

            {categories.map((c) => (
              <section key={c} id={slugify(c)}>
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-ink">
                    <Icon name={iconForCategory(c)} size={16} />
                  </span>
                  <h2 className="chip">{c}</h2>
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {projects
                    .filter((p) => p.category === c)
                    .map((p) => (
                      <ProjectRow key={p.slug} project={p} />
                    ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
