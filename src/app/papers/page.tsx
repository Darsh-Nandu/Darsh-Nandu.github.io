import type { Metadata } from "next";
import { PageHeader, clean } from "@/components/Cards";
import { PaperList } from "@/components/PaperList";
import { Tab } from "@/components/Bits";
import { CardFan } from "@/components/CardFan";
import { formatCitation, getPublications } from "@/lib/content";

export const metadata: Metadata = { title: "Papers", description: "Publications, preprints and work under review." };

export default function PapersPage() {
  const papers = getPublications().map((p) => ({ ...p, abstract: clean(p.abstract) || null, bibtex: formatCitation(p) }));
  const years = [...new Set(papers.map((p) => p.year))].sort((a, b) => b - a);
  const topics = [...new Set(papers.flatMap((p) => p.topics))];
  return (
    <>
      <PageHeader
        tab="Papers"
        title="Research"
        blurb="Publications and preprints, with one more manuscript under review. Open a row for the summary, links and BibTeX."
        dot="var(--indigo)"
        backdrop={
          <CardFan
            cards={[
              { icon: "doc", color: "#fa4d1e", label: "Paper" },
              { icon: "flask", color: "#5b45ff", label: "Method" },
              { icon: "eye", color: "#8a87a8", label: "Eval" },
              { icon: "graph", color: "#2a2850", label: "Result" },
            ]}
          />
        }
      >
        <p className="mt-6 flex flex-wrap gap-1.5 lg:max-w-xl">
          {topics.map((t) => (
            <span key={t} className="chip">
              {t}
            </span>
          ))}
        </p>
      </PageHeader>
      <div className="wrap pt-14 space-y-14">
        {years.map((y) => (
          <section key={y}>
            <Tab color="var(--amber)">{y}</Tab>
            <div className="mt-2">
              <PaperList papers={papers.filter((p) => p.year === y)} />
            </div>
          </section>
        ))}
        {papers.length === 0 && <p className="text-ink-soft">Nothing published yet. Check back soon.</p>}
      </div>
    </>
  );
}
