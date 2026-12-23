import Link from "next/link";
import { HeroNet } from "@/components/HeroNet";
import { FocusGraph, type FocusNode } from "@/components/FocusGraph";
import { PaperList } from "@/components/PaperList";
import { ProjectTile } from "@/components/ProjectTile";
import { BlobField } from "@/components/BlobField";
import { PhotoFan } from "@/components/PhotoFan";
import { Reveal, CopyButton } from "@/components/Reveal";
import { SectionHead, StepEdge, Tab } from "@/components/Bits";
import { PostCard, Timeline, clean } from "@/components/Cards";
import { Arrow, Icon, PixelArt, ROBOT_A, iconByName } from "@/components/PixelArt";
import {
  formatCitation,
  getDomains,
  getExperiments,
  getFeaturedProjects,
  getGallery,
  getPost,
  getProfile,
  getProjects,
  getPublications,
  getPublishedPosts,
  getTimeline,
  getTools,
} from "@/lib/content";
import { SHOW, isHidden } from "@/lib/sections";
import { readingTimeMinutes } from "@/lib/utils";

const FOCUS_ROWS: FocusNode[][] = [
  [
    { id: "safety", label: "LLM safety", icon: "eye", core: true },
    { id: "multi", label: "Multilingual NLP", icon: "chat", core: true },
    { id: "steer", label: "Activation steering", icon: "steer", core: true },
  ],
  [
    { id: "lowres", label: "Low-resource languages" },
    { id: "eval", label: "LLM evaluation", icon: "flask", core: true },
    { id: "kg", label: "Knowledge graphs", icon: "graph", core: true },
    { id: "unlearn", label: "Machine unlearning" },
  ],
  [
    { id: "fed", label: "Federated learning" },
    { id: "agents", label: "Agentic AI", icon: "agent", core: true },
    { id: "mcp", label: "MCP tool servers" },
    { id: "rag", label: "Retrieval" },
  ],
];
const FOCUS_EDGES: [string, string][] = [
  ["safety", "multi"],
  ["safety", "eval"],
  ["safety", "steer"],
  ["multi", "lowres"],
  ["multi", "eval"],
  ["steer", "kg"],
  ["steer", "agents"],
  ["kg", "agents"],
  ["kg", "rag"],
  ["eval", "agents"],
  ["agents", "mcp"],
  ["agents", "rag"],
  ["unlearn", "fed"],
  ["unlearn", "safety"],
];

const TICKER = [
  "LLM safety",
  "multilingual NLP",
  "activation steering",
  "knowledge graphs",
  "agentic AI",
  "machine unlearning",
  "LLM evaluation",
  "MCP tool servers",
  "low-resource languages",
];

export default function HomePage() {
  const profile = getProfile();
  const papers = getPublications();
  const projects = getProjects();
  const featured = [...getFeaturedProjects(), ...projects.filter((p) => !p.featured)].slice(0, 6);
  const posts = getPublishedPosts();
  const timeline = getTimeline();
  const tools = getTools();
  const photos = getGallery();
  const domains = getDomains();
  const experiments = getExperiments();
  const firstName = profile?.name.split(" ")[0] ?? "Darsh";
  const lastName = profile?.name.split(" ").slice(1).join(" ") ?? "";

  const stats = [
    { n: papers.length, label: "papers & preprints", href: "/papers" },
    { n: projects.length, label: "projects shipped", href: "/projects" },
    { n: posts.length, label: "posts written", href: "/blog" },
  ].filter((s) => !isHidden(s.href));

  return (
    <>
      {/* ---------------- Hero ---------------- */}
      <section className="grid-paper relative overflow-hidden">
        <div aria-hidden className="hidden lg:block absolute left-0 bottom-20 w-10 h-16 bg-tint" />
        <div aria-hidden className="hidden lg:block absolute left-10 bottom-20 w-8 h-8 bg-tint" />
        <div aria-hidden className="hidden lg:block absolute right-0 top-24 w-8 h-20 bg-tint-2" />
        <div className="wrap pt-12 pb-28 md:pt-16 grid gap-12 lg:grid-cols-[1.05fr_1fr] lg:items-center">
          <div>
            <div className="inline-flex items-center gap-4 bg-tint-2 px-4 py-3 text-ink">
              <span className="bob">
                <PixelArt rows={ROBOT_A} size={36} />
              </span>
              <span className="flex items-center gap-2.5 text-cyan">
                <span className="w-3 h-3 bg-current" />
                <span className="w-3 h-3 bg-current rounded-full" />
                <span className="w-0 h-0 border-x-[7px] border-x-transparent border-b-[12px] border-b-current" />
              </span>
              <span className="label text-ink-soft">IIT Bhilai · Data Science & AI</span>
            </div>

            <h1 className="mt-3 font-display font-bold leading-[0.9] tracking-tight text-[clamp(3.4rem,11vw,7rem)]">
              <span className="inline-block bg-tint px-3 pt-1 pb-2">{firstName}</span>
              <br />
              <span className="inline-block bg-tint px-3 pt-1 pb-2 ml-6 md:ml-12">
                {lastName}
                <span className="caret ml-2" />
              </span>
            </h1>

            <p className="mt-8 text-2xl md:text-3xl font-semibold leading-snug tracking-tight max-w-xl">
              I study where language models break,{" "}
              <span className="bg-orange text-on-accent px-1.5 box-decoration-clone">and how to steer them.</span>
            </p>
            <p className="mt-4 text-ink-soft max-w-xl">{profile?.bio}</p>

            <div className="mt-8 flex flex-wrap gap-3">
              {SHOW.projects && (
                <Link href="/projects" className="btn btn-primary">
                  See projects <Arrow />
                </Link>
              )}
              <Link href="/papers" className={SHOW.projects ? "btn" : "btn btn-primary"}>
                Read papers <Arrow />
              </Link>
              {profile?.links.cv && (
                <a href={profile.links.cv} target="_blank" rel="noopener noreferrer" className="btn btn-dark">
                  CV <Arrow />
                </a>
              )}
            </div>
          </div>

          <Reveal delay={120}>
            <HeroNet />
          </Reveal>
        </div>
      </section>

      {/* ---------------- Statement band ---------------- */}
      <StepEdge variant="a" />
      <section className="night relative">
        <div className="wrap py-16 md:py-20 grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <h2 className="text-4xl md:text-6xl font-bold tracking-tight leading-[1.05]">
            Evaluate. Steer. Build.
            <br />
            Making models trustworthy,
            <br />
            <span className="dot" style={{ ["--dot" as string]: "var(--cyan)" }}>
              then useful
            </span>
          </h2>
          <dl className={`grid gap-px bg-[var(--line)] ${stats.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
            {stats.map((s) => (
              <Link key={s.label} href={s.href} className="group bg-night p-4 hover:bg-night-panel transition-colors duration-100">
                <dd className="font-display font-bold text-5xl md:text-6xl leading-none text-cyan group-hover:text-orange tabular-nums">
                  {String(s.n).padStart(2, "0")}
                </dd>
                <dt className="mt-3 label text-ink-soft">{s.label}</dt>
              </Link>
            ))}
          </dl>
        </div>
        <div className="border-t border-[var(--line)] overflow-hidden py-3" aria-hidden>
          <div className="marquee label text-ink-soft">
            {[...TICKER, ...TICKER, ...TICKER, ...TICKER].map((t, i) => (
              <span key={i} className="flex items-center gap-6 pr-6">
                {t}
                <span className={`w-1.5 h-1.5 ${["bg-orange", "bg-cyan", "bg-pink"][i % 3]}`} />
              </span>
            ))}
          </div>
        </div>
      </section>
      <StepEdge variant="b" hang />

      {/* ---------------- Focus ---------------- */}
      <section id="about" className="wrap pt-28 pb-8">
        <SectionHead
          tab="Focus"
          title="When can a model be trusted?"
          blurb="I look at that from three sides: whether safety holds outside English, whether facts survive when you steer a model, and whether a model can be made to forget."
        />
        <Reveal>
          <FocusGraph rows={FOCUS_ROWS} edges={FOCUS_EDGES} />
        </Reveal>
      </section>

      {/* ---------------- Papers ---------------- */}
      <section id="papers" className="wrap pt-24">
        <SectionHead tab="Papers" title="Research" href="/papers" linkLabel="All papers" dot="var(--indigo)" tabColor="var(--amber)" />
        <Reveal>
          <PaperList papers={papers.slice(0, 3).map((p) => ({ ...p, abstract: clean(p.abstract) || null, bibtex: formatCitation(p) }))} />
        </Reveal>
      </section>

      {/* ---------------- Projects ---------------- */}
      {SHOW.projects && (
        <>
          <div className="mt-28">
            <StepEdge variant="c" />
          </div>
          <section
            id="projects"
            className="night"
            style={{ backgroundImage: "repeating-linear-gradient(to bottom, transparent 0 3px, rgba(255,255,255,0.025) 3px 4px)" }}
          >
            <div className="wrap pt-16 pb-24">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
                <div>
                  <p className="label text-cyan mb-4">Projects</p>
                  <h2 className="dot text-3xl md:text-[2.75rem] font-bold tracking-tight leading-[1.05]" style={{ ["--dot" as string]: "var(--cyan)" }}>
                    Things I have built
                  </h2>
                </div>
                <Link href="/projects" className="btn btn-cyan">
                  All {projects.length} projects <Arrow />
                </Link>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {featured.map((p, i) => (
                  <Reveal key={p.slug} delay={(i % 3) * 70}>
                    <ProjectTile project={p} index={i} />
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
          <StepEdge variant="a" hang />
        </>
      )}

      {/* ---------------- Writing ---------------- */}
      <section id="blog" className="wrap pt-32">
        <SectionHead
          tab="Blog"
          title="Notes from the lab"
          blurb="Write-ups of what I am learning: half lab notebook, half tutorial."
          href="/blog"
          linkLabel="All posts"
          dot="var(--pink)"
          tabColor="var(--pink)"
        />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.slice(0, 3).map((p, i) => (
            <Reveal key={p.slug} delay={i * 70}>
              <PostCard post={p} index={i} minutes={readingTimeMinutes(getPost(p.slug)?.body ?? "")} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------------- AI notes + experiments ---------------- */}
      <section id="explore" className="wrap pt-28">
        <SectionHead tab="Explore" title={SHOW.ai ? "Notes and experiments" : "Experiments"} blurb={SHOW.ai ? "Two corners of the site that are less formal than papers and projects." : "A corner of the site that is less formal than the papers."} dot="var(--indigo)" tabColor="var(--indigo)" />
        <div className={`grid gap-6 ${SHOW.ai ? "md:grid-cols-2" : ""}`}>
          {SHOW.ai && (
            <Reveal>
              <Link href="/ai" className="group relative block h-full p-7 md:p-9 bg-tint overflow-hidden transition-transform duration-150 ease-[steps(3)] hover:-translate-y-1">
                <div aria-hidden className="absolute right-0 top-0 w-20 h-8 bg-paper" />
                <div aria-hidden className="absolute right-0 top-8 w-10 h-6 bg-paper" />
                <p className="label text-indigo-text">AI notes</p>
                <h3 className="mt-3 font-display font-bold text-4xl md:text-5xl leading-[0.95]">A field guide to AI</h3>
                <p className="mt-4 text-ink-soft max-w-md">What each area is, what I have done in it, and what I still do not understand.</p>
                <p className="mt-6 flex flex-wrap gap-2">
                  {domains.slice(0, 7).map((d) => (
                    <span key={d.slug} className="flex items-center gap-1.5 px-2 py-1 bg-panel text-sm font-medium">
                      <Icon name={iconByName(d.icon)} size={14} />
                      {d.title}
                    </span>
                  ))}
                </p>
                <p className="mt-7 inline-flex items-center gap-2 font-semibold group-hover:text-accent-text">
                  Open the guide <Arrow size={11} />
                </p>
              </Link>
            </Reveal>
          )}
          <Reveal delay={80}>
            <Link href="/experiments" className="group relative block h-full p-7 md:p-9 bg-tint-3 overflow-hidden transition-transform duration-150 ease-[steps(3)] hover:-translate-y-1">
              <div aria-hidden className="absolute right-0 bottom-0 w-24 h-8 bg-paper" />
              <div aria-hidden className="absolute right-0 bottom-8 w-12 h-6 bg-paper" />
              <p className="label text-accent-text">Experiments</p>
              <h3 className="mt-3 font-display font-bold text-4xl md:text-5xl leading-[0.95]">The lab bench</h3>
              <p className="mt-4 text-ink-soft max-w-md">Toys, small experiments and ideas I wanted to try. Some work. Some are still bubbling.</p>
              <ul className="mt-6 space-y-1.5 text-sm font-medium">
                {experiments.slice(0, 4).map((e) => (
                  <li key={e.slug} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-orange shrink-0" />
                    {e.title}
                  </li>
                ))}
              </ul>
              <p className="mt-7 inline-flex items-center gap-2 font-semibold group-hover:text-accent-text">
                Visit the lab <Arrow size={11} />
              </p>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ---------------- Journey + toolbox ---------------- */}
      <section id="journey" className="wrap pt-28 grid gap-14 lg:grid-cols-[1fr_1.15fr]">
        <div>
          <Tab color="var(--cyan)">Journey</Tab>
          <h2 className="dot mt-6 mb-8 text-3xl md:text-[2.75rem] font-bold tracking-tight leading-[1.05]" style={{ ["--dot" as string]: "var(--cyan)" }}>
            Changelog
          </h2>
          <Timeline items={timeline} />
        </div>
        <div>
          <Tab color="var(--indigo)">
            <span className="text-white">Toolbox</span>
          </Tab>
          <h2 className="dot mt-6 mb-8 text-3xl md:text-[2.75rem] font-bold tracking-tight leading-[1.05]" style={{ ["--dot" as string]: "var(--indigo)" }}>
            What I reach for
          </h2>
          <BlobField blobs={tools.map((t) => ({ name: t.name, group: t.group, level: t.level }))} />
          <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 label text-ink-soft">
            {[
              ["#ffffff", "language"],
              ["#f9a8e8", "framework"],
              ["#6fdcdd", "ML & data"],
              ["#2c2580", "tooling"],
            ].map(([c, l]) => (
              <span key={l} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 border border-line" style={{ background: c }} />
                {l}
              </span>
            ))}
            <span>bigger = used more</span>
          </p>
        </div>
      </section>

      {/* ---------------- Off the clock ---------------- */}
      {photos.length > 0 && (
        <section id="life" className="wrap pt-28">
          <SectionHead
            tab="Off the clock"
            title="Away from the keyboard"
            blurb="I travel when I can. A few frames from places I have been, and things I ate there."
            dot="var(--amber)"
            tabColor="var(--cyan)"
          />
          <PhotoFan photos={photos} />
        </section>
      )}

      {/* ---------------- Contact ---------------- */}
      <section id="contact" className="wrap pt-28">
        <div className="relative bg-tint p-8 md:p-14 overflow-hidden">
          <div aria-hidden className="absolute right-0 top-0 w-24 h-10 bg-paper" />
          <div aria-hidden className="absolute right-0 top-10 w-12 h-8 bg-paper" />
          <div aria-hidden className="absolute left-0 bottom-0 w-16 h-6 bg-paper" />
          <p className="label text-indigo-text flex items-center gap-2">
            <Icon name="chat" size={16} /> Contact
          </p>
          <h2 className="mt-4 font-display font-bold text-5xl md:text-7xl leading-[0.95] max-w-3xl">Say hello, or send a hard question.</h2>
          <p className="mt-5 text-ink-soft max-w-xl">
            I am happy to talk about research collaborations, internships, or anything on this site that made you curious.
          </p>
          {profile && (
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={`mailto:${profile.email}`} className="btn btn-indigo">
                {profile.email} <Arrow />
              </a>
              <CopyButton text={profile.email} label="Copy address" className="btn bg-panel" />
              <a href={profile.links.github} target="_blank" rel="noopener noreferrer" className="btn bg-panel">
                GitHub <Arrow />
              </a>
              {profile.links.linkedin && (
                <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" className="btn bg-panel">
                  LinkedIn <Arrow />
                </a>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
