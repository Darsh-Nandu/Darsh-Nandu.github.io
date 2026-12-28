import type { Metadata } from "next";
import Link from "next/link";
import { clean } from "@/components/Cards";
import { Desk } from "@/components/Desk";
import { Card, CardGroup, CardLink, Panel, cardLink } from "@/components/CardGroup";
import { paperLook } from "@/components/PaperArt";
import { Authors } from "@/components/PaperParts";
import { CopyButton } from "@/components/Reveal";
import { Chevron, Sprite } from "@/components/Sprite";
import { formatCitation, getPaperNote, getProfile, getPublications } from "@/lib/content";
import { paperLinks, splitTitle } from "@/lib/papers";
import type { Publication } from "@/lib/schemas";

export const metadata: Metadata = { title: "Research", description: "Publications and preprints." };

const ORDER: Publication["status"][] = ["Published", "Accepted", "Preprint", "Under review"];

/** One paper in a row of its own: a picture of its main point, then the words. */
function PaperCard({ pub, i }: { pub: Publication; i: number }) {
  const [head, rest] = splitTitle(pub.title);
  const { ground, picture, icon } = paperLook(pub.key);
  const href = `/papers/${pub.key}`;
  return (
    <Card
      id={pub.key}
      row
      picture={
        <Panel ground={ground} seed={i + 21}>
          {picture ?? <Sprite name={icon} px={6} className="mx-auto" />}
        </Panel>
      }
    >
      <h3 className="text-balance">
        <Link href={href} className="hover:text-accent-text">
          <span className="block text-[clamp(1.75rem,2.9vw,2.375rem)] font-medium leading-[1.1] tracking-[-0.035em]">
            {head}
            {pub.title.startsWith(`${head}:`) && <span className="sr-only">:</span>}
          </span>
          {rest && <span className="mt-2.5 block text-lg leading-snug tracking-[-0.01em]"> {rest}</span>}
        </Link>
      </h3>
      <p className="mt-5 max-w-[43rem] text-pretty text-[1.0625rem] leading-relaxed text-ink-soft">{getPaperNote(pub.key)?.summary ?? clean(pub.abstract)}</p>
      <p className="mt-5 text-[0.9375rem] leading-relaxed text-ink-soft">
        <Authors authors={pub.authors} />
        <br />
        {pub.venue ?? pub.year}
      </p>
      <div className="mt-auto flex flex-wrap items-center gap-x-7 gap-y-3 pt-7">
        <Link href={href} className="home-btn !bg-ink !text-paper hover:!bg-orange hover:!text-on-accent" aria-label={`Read more: ${head}`}>
          Read more <Chevron />
        </Link>
        <span className="flex flex-wrap gap-x-5 text-[0.9375rem]">
          {paperLinks(pub).map((l) => (
            <CardLink key={l.label} href={l.href} plain>
              {l.label === "Read the paper" ? "Paper" : l.label}
            </CardLink>
          ))}
          <CopyButton text={formatCitation(pub)} label="Copy BibTeX" className={cardLink} />
        </span>
      </div>
    </Card>
  );
}

export default function PapersPage() {
  const papers = getPublications();
  const groups = ORDER.filter((s) => papers.some((p) => p.status === s));
  const review = getProfile()?.links.others?.find((l) => l.label === "OpenReview");

  return (
    <>
      {/* ---------------- Header ---------------- */}
      <header className="relative overflow-hidden border-b border-line">
        <Desk sheets={papers.map((p) => ({ name: splitTitle(p.title)[0], href: `#${p.key}` }))} />
        <div className="frame frame-pad pointer-events-none relative !border-transparent pt-14 max-lg:pb-[18.5rem] sm:max-lg:pb-[24.5rem] md:pt-20 lg:min-h-[31rem] xl:min-h-[34rem]">
          <div className="pointer-events-auto w-fit lg:max-w-[22rem] xl:max-w-[27rem]">
            <h1 className="text-[clamp(2.8rem,6.4vw,5.5rem)] font-medium leading-none tracking-[-0.045em]">Research</h1>
            <p className="mt-6 text-pretty text-lg leading-relaxed md:text-xl">Publications and preprints.</p>
            {review && (
              <a href={review.href} target="_blank" rel="noopener noreferrer" className="home-btn mt-8 !bg-ink !text-paper hover:!bg-orange hover:!text-on-accent">
                OpenReview profile <Chevron />
              </a>
            )}
          </div>
        </div>
      </header>

      {groups.map((status) => (
        <CardGroup key={status} title={status}>
          {papers.map((p, i) => p.status === status && <PaperCard key={p.key} pub={p} i={i} />)}
        </CardGroup>
      ))}
    </>
  );
}
