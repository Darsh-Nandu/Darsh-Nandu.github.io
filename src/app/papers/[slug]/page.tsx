import { Fragment, type ComponentType } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { clean } from "@/components/Cards";
import { Band } from "@/components/Figure";
import { Markdown } from "@/components/Markdown";
import { Clouds, paperLook } from "@/components/PaperArt";
import { Authors, KeyNumbers } from "@/components/PaperParts";
import { CopyButton } from "@/components/Reveal";
import { SkyBlocks } from "@/components/SkyScene";
import { Chevron } from "@/components/Sprite";
import { Mosaic, Tile } from "@/components/home/Art";
import { Ripple } from "@/components/home/Motion";
import { RefusalHero, RefusalPaper } from "@/components/research/RefusalPaper";
import { SteerHero, SteerPaper } from "@/components/research/SteerPaper";
import { formatCitation, getPaperNote, getPublication, getPublications } from "@/lib/content";
import { paperLinks, splitTitle } from "@/lib/papers";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

/** Papers with their own figures. Any other paper shows the text of its note in content/research. */
const PAGES: Record<string, { Hero: ComponentType; Body: ComponentType }> = {
  baruah2026refusal: { Hero: RefusalHero, Body: RefusalPaper },
  shrivastava2026kggated: { Hero: SteerHero, Body: SteerPaper },
};

/* Clear of the title */
const CLOUDS: [number, number, number, number][] = [
  [68, 5, 4, 26],
  [89, 17, 3, 34],
  [76, 56, 4, 30],
];

export function generateStaticParams() {
  return getPublications().map((p) => ({ slug: p.key }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const pub = getPublication((await params).slug);
  return { title: pub?.title ?? "Paper", description: (pub && getPaperNote(pub.key)?.summary) || clean(pub?.abstract) || undefined };
}

export default async function PaperPage({ params }: Props) {
  const pub = getPublication((await params).slug);
  if (!pub) notFound();
  const note = getPaperNote(pub.key);
  const page = PAGES[pub.key];
  const [head, rest] = splitTitle(pub.title);
  const abstract = clean(pub.abstract);
  const bibtex = formatCitation(pub);
  const all = getPublications();
  const next = all[(all.findIndex((p) => p.key === pub.key) + 1) % all.length];

  // "ACM IKDD CODS 2026 (Main Track, Poster)" -> where, and how it was presented
  const [, venue, track] = /^(.*?)\s*(?:\((.*)\))?$/.exec(pub.venue ?? "") ?? [];
  const facts = [
    ["Status", pub.status],
    ["Venue", venue],
    track ? ["Track", track] : ["Year", String(pub.year)],
    ["Topics", pub.topics.join(", ")],
  ].filter(([, v]) => v);

  return (
    <article className="pp">
      {/* ---------------- Title, and the main point as a picture ---------------- */}
      <header className="sky-hero relative overflow-hidden border-b border-line" data-sky={paperLook(pub.key).sky}>
        <div aria-hidden className="absolute inset-0">
          <SkyBlocks />
          <Clouds at={CLOUDS} />
        </div>
        <div className="frame frame-pad relative grid gap-x-14 gap-y-7 !border-transparent pb-10 pt-7 md:pt-9 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] xl:items-end">
          <div>
            <p className="text-sm">
              <Link href="/papers" className="underline decoration-1 underline-offset-4 hover:decoration-2">
                Research
              </Link>
              <span className="mx-2 opacity-50">/</span>
              {pub.status}, {pub.year}
            </p>
            <h1 className="mt-4 text-balance">
              <span className="block text-[clamp(2.3rem,4.4vw,3.9rem)] font-medium leading-[1.04] tracking-[-0.04em]">
                {/* Hyphenated words stay whole where there is room for them */}
                {head.split(" ").map((word, i) => (
                  <Fragment key={i}>
                    {i > 0 && " "}
                    <span className="sm:whitespace-nowrap">{word}</span>
                  </Fragment>
                ))}
                {pub.title.startsWith(`${head}:`) && <span className="sr-only">:</span>}
              </span>
              {rest && <span className="mt-3 block text-[clamp(1.15rem,1.8vw,1.5rem)] font-medium leading-snug tracking-[-0.015em]"> {rest}</span>}
            </h1>
          </div>
          <div>
            <p className="leading-relaxed">
              <Authors authors={pub.authors} />
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              {paperLinks(pub).map((l, i) => (
                <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className={`home-btn hover:!bg-orange hover:!text-on-accent ${i ? "!bg-paper" : "!bg-ink !text-paper"}`}>
                  {l.label} <Chevron />
                </a>
              ))}
              <a href="#cite" className="home-btn !bg-paper hover:!bg-orange hover:!text-on-accent">
                Cite <Chevron />
              </a>
            </div>
          </div>
        </div>
        {page && <page.Hero />}
      </header>

      <div className="border-b border-line">
        <dl className="rp-facts frame">
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* ---------------- In short ---------------- */}
      <section className="border-b border-line" aria-label="In short">
        {note?.summary && (
          <p className="frame frame-pad py-12 text-[clamp(1.35rem,2.6vw,2.1rem)] font-medium leading-snug tracking-[-0.02em] text-pretty md:py-14">
            <span className="block max-w-[60rem]">{note.summary}</span>
          </p>
        )}
        <KeyNumbers of={pub} />
      </section>

      {page && <page.Body />}
      {!page && note?.body && (
        <div className="border-b border-line">
          <div className="frame frame-pad prose article py-10">
            <Markdown source={note.body} />
          </div>
        </div>
      )}

      {/* ---------------- Abstract and citation ---------------- */}
      {abstract && (
        <Band title="Abstract" text={<p>The whole paper in one paragraph, in its own terms.</p>}>
          <p className="max-w-[46rem] leading-relaxed text-pretty">{abstract}</p>
        </Band>
      )}
      <Band id="cite" title="Cite this work" text={<CopyButton text={bibtex} label="Copy BibTeX" className="home-btn cursor-pointer !text-ink" />}>
        <pre className="rp-cite">{bibtex}</pre>
      </Band>

      {/* ---------------- Next paper ---------------- */}
      {next.key !== pub.key && (
        <Link href={`/papers/${next.key}`} className="group block border-b border-line">
          <span className="frame grid md:grid-cols-[minmax(0,1fr)_22rem]">
            <span className="frame-pad flex flex-col justify-between gap-10 py-10">
              <span className="text-ink-soft">More research</span>
              <span className="flex items-end justify-between gap-6">
                <span className="max-w-[40rem] text-[clamp(1.5rem,2.8vw,2.25rem)] font-medium leading-[1.15] tracking-[-0.025em] text-balance">{next.title}</span>
                <Chevron size={15} className="mb-2 transition-transform duration-200 group-hover:translate-x-1.5" />
              </span>
            </span>
            <span className="relative grid min-h-56 place-items-center overflow-hidden">
              <Mosaic tone={paperLook(next.key).tone} seed={next.key} cols={11} rows={7} />
              <Ripple />
              <Tile name={paperLook(next.key).icon} px={4} className="size-32" />
            </span>
          </span>
        </Link>
      )}
    </article>
  );
}
