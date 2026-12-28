import type { Metadata } from "next";
import { clean } from "@/components/Cards";
import { Desk } from "@/components/Desk";
import { PaperRow } from "@/components/PaperRow";
import { Chevron, Sprite } from "@/components/Sprite";
import { Mosaic } from "@/components/home/Art";
import { Ripple } from "@/components/home/Motion";
import { formatCitation, getPaperNote, getProfile, getPublications } from "@/lib/content";
import { splitTitle } from "@/lib/papers";

export const metadata: Metadata = { title: "Research", description: "Publications, preprints and work under review." };

export default function PapersPage() {
  const papers = getPublications();
  const review = getProfile()?.links.others?.find((l) => l.label === "OpenReview");

  return (
    <>
      {/* ---------------- Header ---------------- */}
      <header className="relative overflow-hidden border-b border-line">
        <Desk sheets={[...papers.slice(0, 2).map((p) => ({ name: splitTitle(p.title)[0], href: `#${p.key}` })), { name: "Under review", href: "#under-review" }]} />
        <div className="frame frame-pad pointer-events-none relative !border-transparent pt-14 max-lg:pb-[18.5rem] sm:max-lg:pb-[24.5rem] md:pt-20 lg:min-h-[31rem] xl:min-h-[34rem]">
          <div className="pointer-events-auto w-fit lg:max-w-[22rem] xl:max-w-[27rem]">
            <h1 className="text-[clamp(2.8rem,6.4vw,5.5rem)] font-medium leading-none tracking-[-0.045em]">Research</h1>
            <p className="mt-6 text-pretty text-lg leading-relaxed md:text-xl">Publications and preprints, with one more manuscript under review.</p>
            {review && (
              <a href={review.href} target="_blank" rel="noopener noreferrer" className="home-btn mt-8 !bg-ink !text-paper hover:!bg-orange hover:!text-on-accent">
                OpenReview profile <Chevron />
              </a>
            )}
          </div>
        </div>
      </header>

      {/* ---------------- Papers ---------------- */}
      {papers.map((p, i) => {
        const note = getPaperNote(p.key);
        return <PaperRow key={p.key} pub={p} flip={i % 2 === 1} summary={note?.summary ?? clean(p.abstract)} bibtex={formatCitation(p)} />;
      })}

      {/* ---------------- Under review ---------------- */}
      <section id="under-review" className="-scroll-mt-6 border-b border-line" aria-label="Under review">
        <div className="frame grid sm:grid-cols-[14rem_minmax(0,1fr)]">
          <div className="relative grid min-h-52 place-items-center overflow-hidden">
            <Mosaic tone="indigo" seed="under-review" cols={9} rows={8} />
            <Ripple strength={0.8} />
            <span className="relative grid size-32 place-items-center bg-tile">
              <Sprite name="hourglass" px={4} ms={6000} />
            </span>
          </div>
          <div className="frame-pad flex flex-col justify-center py-10">
            <h2 className="text-[1.5rem] font-medium leading-snug tracking-[-0.02em] md:text-[1.75rem]">One more is on its way</h2>
            <p className="mt-2.5 max-w-xl text-pretty leading-relaxed text-ink-soft">Another manuscript is under review. It will get its own row here once it is out.</p>
          </div>
        </div>
      </section>
    </>
  );
}
