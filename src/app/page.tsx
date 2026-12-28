import Link from "next/link";
import { HeroNet } from "@/components/HeroNet";
import { Knots, TitleRow } from "@/components/home/TitleRow";
import { ProjectTile } from "@/components/ProjectTile";
import { CopyButton } from "@/components/Reveal";
import { Chevron, Sprite } from "@/components/Sprite";
import { Mosaic, Pastel, UnlearningClients, type Tone } from "@/components/home/Art";
import { Carousel } from "@/components/home/Carousel";
import { Headline } from "@/components/home/Headline";
import { InView, Ripple, Roll, ScrollText } from "@/components/home/Motion";
import { Postcard } from "@/components/home/Postcard";
import { ShineCard } from "@/components/home/ShineCard";
import { SocialIcon, hasSocialIcon } from "@/components/home/SocialIcon";
import { SideNav } from "@/components/home/SideNav";
import { Towers } from "@/components/home/Towers";
import { RefusalSummary } from "@/components/RefusalFigures";
import { clean, fmtMonth } from "@/components/Cards";
import {
  getFeaturedProjects,
  getProfile,
  getProjects,
  getPublications,
  getTimeline,
  getTools,
} from "@/lib/content";
import { SHOW } from "@/lib/sections";
import type { SpriteName } from "@/lib/sprites";

const TICKER: [SpriteName, string][] = [
  ["cap", "IIT Bhilai"],
  ["badge", "CODS 2026"],
  ["languages", "15 Indian languages"],
  ["shield", "LLM safety"],
  ["wheel", "Activation steering"],
  ["eraser", "Machine unlearning"],
  ["network", "Knowledge graphs"],
  ["page", "arXiv preprint"],
  ["medal", "Bronze, IIMOC 2025"],
];

const RESEARCH: { id: string; label: string; title: string; text: string; icon: SpriteName; tone: Tone; art: React.ReactNode; links: { label: string; href: string }[] }[] = [
  {
    id: "languages",
    label: "Safety by language",
    title: "Does safety hold outside English?",
    text: "In English, the four models we tested refused 89 to 98% of plain harmful requests. Across 15 Indian languages, their averages were 6\u00a0to\u00a050%.",
    icon: "languages",
    tone: "orange",
    art: <RefusalSummary />,
    links: [{ label: "See the research", href: "/papers/baruah2026refusal" }],
  },
  {
    id: "steering",
    label: "Steering and facts",
    title: "Do facts survive steering?",
    text: "Steering changes how a model writes by nudging its hidden units, and that can bend the facts too. We keep the facts in a knowledge graph and put them back afterwards. Hover or tap a unit in this toy network to steer it.",
    icon: "wheel",
    tone: "blue",
    art: <HeroNet />,
    links: [{ label: "See the research", href: "/papers/shrivastava2026kggated" }],
  },
  {
    id: "unlearning",
    label: "Machine unlearning",
    title: "Can a model be made to forget?",
    text: "In federated learning, every client holds a different mix of data. I am studying how a shared model can forget some of it, the red squares here, when no two clients look alike. This work is in progress.",
    icon: "eraser",
    tone: "amber",
    art: <UnlearningClients />,
    links: SHOW.ai ? [{ label: "Read my notes", href: "/ai/machine-unlearning" }] : [],
  },
];

const STEP_ART: [RegExp, SpriteName][] = [
  [/unlearning/i, "eraser"],
  [/multilingual/i, "languages"],
  [/robotics/i, "seedling"],
  [/fintech/i, "rupee"],
  [/award/i, "medal"],
  [/b\.tech/i, "cap"],
  [/intern/i, "page"],
];
const stepArt = (title: string) => STEP_ART.find(([re]) => re.test(title))?.[1] ?? "flask";

const TOOL_GROUPS = [
  ["language", "Languages", "laptop"],
  ["framework", "Frameworks", "bricks"],
  ["model", "Data and ML", "network"],
  ["infrastructure", "Tooling", "chip"],
] as const;

export default function HomePage() {
  const profile = getProfile();
  const [newest] = getPublications();
  const projects = getProjects();
  const featured = [...getFeaturedProjects(), ...projects.filter((p) => !p.featured)].slice(0, 6);
  const timeline = getTimeline();
  const tools = getTools();

  const contacts = profile
    ? [
        { name: "GitHub", href: profile.links.github },
        { name: "LinkedIn", href: profile.links.linkedin },
        ...(profile.links.others ?? []).map((o) => ({ name: o.label, href: o.href })),
      ].filter((c): c is { name: string; href: string } => Boolean(c.href))
    : [];

  return (
    <>
      {/* ---------------- Hero ---------------- */}
      <section className="hero border-b border-line">
        <div className="frame overflow-hidden min-h-[40rem] lg:min-h-[min(50rem,max(41rem,calc(100svh-9.5rem)))]">
          <div aria-hidden className="hidden lg:block absolute left-0 top-0 size-64 rounded-br-full border-b border-r border-line" />
          <span aria-hidden className="knot hidden lg:block left-0 top-64 -ml-0.5 -mt-0.5" />
          <span aria-hidden className="knot hidden lg:block left-64 top-0 -ml-0.5" />

          {/* A kite whose string is tied behind the right-hand blocks */}
          <div aria-hidden className="kite absolute hidden md:block">
            <Sprite name="kite" px={4} ms={900} />
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" stroke="var(--ink)" strokeOpacity=".4">
              <path d="M0 0C30 30 0 60 100 100" vectorEffect="non-scaling-stroke" />
            </svg>
          </div>

          <div aria-hidden className="hidden md:block absolute bottom-0 left-[31%]">
            <Sprite name="palm" px={3} />
          </div>
          <div aria-hidden className="hidden xl:block absolute bottom-0 left-[37%]">
            <Sprite name="palm" px={2} />
          </div>
          <div aria-hidden className="drive absolute bottom-0">
            <Sprite name="auto" px={2} ms={260} />
          </div>
          <Towers mascot={<Sprite name="elephantIdle" px="calc(var(--u) / 28)" ms={3200} className="absolute bottom-0 left-0" />} />

          <div className="relative flex flex-col items-center px-5 pt-20 pb-56 text-center lg:pt-24 lg:pb-52">
            {newest && (
              <Link href={`/papers/${newest.key}`} className="group flex items-center gap-3 rounded-[4px] border border-line bg-panel p-1.5 pr-4 text-sm font-medium transition-colors hover:bg-[var(--shade)]">
                <span className="grid size-8 shrink-0 place-items-center rounded-[2px] bg-amber">
                  <Sprite name={/refusal/i.test(newest.title) ? "shield" : "page"} px={1} />
                </span>
                <span className="text-left leading-snug">New paper: {newest.title.split(":")[0]}</span>
                <Chevron size={8} className="transition-transform group-hover:translate-x-1" />
              </Link>
            )}
            <Headline name={profile?.name ?? "Darsh Nandu"} />
            <p className="mt-7 max-w-[36rem] text-pretty text-lg leading-relaxed text-ink-soft">{profile?.bio}</p>
            {profile?.links.cv && (
              <a href={profile.links.cv} target="_blank" rel="noopener noreferrer" className="home-btn mt-8">
                CV <Chevron />
              </a>
            )}
          </div>
        </div>
      </section>

      <section aria-label="At a glance" className="border-b border-line overflow-hidden">
        <div className="marquee">
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy === 1} className="flex">
              {TICKER.map(([icon, text]) => (
                <li key={text} className="flex h-24 items-center gap-4 whitespace-nowrap border-r border-line px-8 text-lg font-medium tracking-tight">
                  <Sprite name={icon} px={2} /> {text}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </section>

      {/* ---------------- Research questions ---------------- */}
      <section id="about">
        <div className="border-b border-line">
          <InView className="frame frame-pad py-24 md:py-36">
            <h2 className="max-w-5xl font-medium text-[clamp(2.1rem,5vw,4.25rem)] leading-[1.08] tracking-[-0.035em]">
              <Roll text="When can a model be trusted?" />
            </h2>
            <ScrollText
              className="mt-5 max-w-5xl text-pretty font-medium text-[clamp(1.6rem,3.6vw,3rem)] leading-[1.15] tracking-[-0.03em]"
              text="I look at that from three sides: the language you ask in, the style you steer it towards, and the data it has been told to forget."
            />
            <Knots />
          </InView>
        </div>
        <div className="border-b border-line">
          <div className="frame lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
            <div className="hidden lg:block p-9 pr-6 border-r border-line">
              <SideNav items={RESEARCH.map(({ id, label }) => ({ id, label }))} />
            </div>
            <div className="divide-y divide-line">
              {RESEARCH.map((r, i) => (
                <article key={r.id} id={r.id} className={`frame-pad py-9 grid gap-8 md:gap-9 ${i % 2 ? "md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]" : "md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]"}`}>
                  <div className={`flex flex-col items-start ${i % 2 ? "md:order-2" : ""}`}>
                    <h3 className="text-[1.75rem] md:text-[2rem] font-medium leading-[1.15] tracking-[-0.025em] text-balance">{r.title}</h3>
                    <p className="mt-4 text-pretty leading-relaxed text-ink-soft">{r.text}</p>
                    {r.links.map((l) => (
                      <Link key={l.href} href={l.href} className="home-btn mt-7">
                        {l.label} <Chevron />
                      </Link>
                    ))}
                    <Sprite name={r.icon} px={4} className="mt-auto max-md:hidden" />
                  </div>
                  <div className={`home-panel ${i % 2 ? "" : "md:order-2"}`}>
                    <Mosaic tone={r.tone} seed={r.id} cols={r.id === "unlearning" ? 12 : 10} rows={r.id === "unlearning" ? 9 : 10} />
                    <Ripple strength={0.8} />
                    <div className="[&_figure]:border-0 [&_figure]:shadow-none">{r.art}</div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Projects ---------------- */}
      {SHOW.projects && (
        <section id="projects" className="border-b border-line">
          <TitleRow title="Things I have built">
            <Link href="/projects" className="home-btn">
              {`All ${projects.length} projects`} <Chevron />
            </Link>
          </TitleRow>
          <div className="frame frame-pad py-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p, i) => (
              <ProjectTile key={p.slug} project={p} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* ---------------- Journey and toolbox ---------------- */}
      <section id="journey" className="border-b border-line">
        <TitleRow title="Journey" />
        <Carousel label="Journey">
          {timeline.map((t, i) => (
            <ShineCard key={t.version + t.title} className="group flex h-full flex-col border border-line bg-panel">
              <i aria-hidden className="glare" />
              <div className="relative p-6">
                <p className="label inline-block bg-ink px-2 py-1 text-paper">
                  {fmtMonth(t.start)}
                  {t.end && t.end !== t.start ? ` to ${t.end === "present" ? "now" : fmtMonth(t.end)}` : ""}
                </p>
                <h3 className="mt-5 border-t border-line pt-5 text-2xl font-medium leading-snug tracking-tight text-balance">{t.title}</h3>
                <p className="mt-2 text-[0.95rem] font-medium text-accent-text">{t.organisation}</p>
                {clean(t.summary) && <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-soft text-pretty">{clean(t.summary)}</p>}
              </div>
              <Pastel index={i} name={stepArt(t.title)} />
            </ShineCard>
          ))}
        </Carousel>
        <div className="border-t border-line">
          <dl className="frame grid grid-cols-2 gap-px bg-line lg:grid-cols-4">
            {TOOL_GROUPS.map(([group, label, icon]) => (
              <div key={group} className="group bg-paper frame-pad py-9">
                <dt className="text-[0.95rem] text-ink-soft">
                  <span aria-hidden className="mb-5 grid h-14 items-end justify-start transition-transform duration-300 ease-out group-hover:-translate-y-1.5">
                    <Sprite name={icon} px={2} />
                  </span>
                  {label}
                </dt>
                <dd>
                  <ul className="mt-2.5 text-[1.05rem] font-medium leading-[1.6] md:text-xl md:leading-[1.55] tracking-[-0.015em]">
                    {tools
                      .filter((t) => t.group === group)
                      .map((t) => (
                        <li key={t.name}>{t.name}</li>
                      ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ---------------- Contact ---------------- */}
      {profile && (
        <section id="contact" className="border-b border-line">
          <div className="frame grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)]">
            <InView className="frame-pad flex flex-col items-start py-14 md:py-20">
              <h2 className="font-medium text-[clamp(2.1rem,4.4vw,3.6rem)] leading-[1.06] tracking-[-0.035em]">
                <Roll text="Say hello, or send a hard question." />
              </h2>
              <p className="mt-5 max-w-md text-lg leading-relaxed text-ink-soft text-pretty">
                I am happy to talk about research collaborations, internships, or anything on this site that made you curious.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
                <a href={`mailto:${profile.email}`} className="home-btn !bg-orange text-on-accent hover:!bg-amber">
                  {profile.email} <Chevron />
                </a>
                <CopyButton text={profile.email} label="Copy address" className="link cursor-pointer font-medium" />
              </div>
              <ul className="-ml-2.5 mt-auto flex flex-wrap pt-12">
                {contacts.map((c) => (
                  <li key={c.name}>
                    <a href={c.href} target="_blank" rel="noopener noreferrer" className="social" data-plain={!hasSocialIcon(c.name) || undefined}>
                      {hasSocialIcon(c.name) && <SocialIcon name={c.name} />}
                      <span className="social-name">
                        <span>{c.name}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </InView>
            <div className="relative grid place-items-center overflow-hidden px-5 py-14 md:px-9 md:py-20">
              {/* Two patterns, so the squares stay square on the taller phone panel */}
              <span className="absolute inset-0 md:hidden">
                <Mosaic tone="orange" seed="hello" cols={8} rows={10} />
              </span>
              <span className="absolute inset-0 max-md:hidden">
                <Mosaic tone="orange" seed="hello there" cols={12} rows={9} />
              </span>
              <Ripple />
              <Postcard />
            </div>
          </div>
        </section>
      )}
    </>
  );
}
