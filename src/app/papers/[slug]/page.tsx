import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader, clean } from "@/components/Cards";
import { Authors, KeyNumbers } from "@/components/PaperList";
import { Status, Tab } from "@/components/Bits";
import { CopyButton } from "@/components/Reveal";
import { Arrow } from "@/components/PixelArt";
import { formatCitation, getPublication, getPublications } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getPublications().map((p) => ({ slug: p.key }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const pub = getPublication((await params).slug);
  return { title: pub?.title ?? "Paper", description: clean(pub?.abstract) || undefined };
}

export default async function PaperPage({ params }: Props) {
  const pub = getPublication((await params).slug);
  if (!pub) notFound();
  const bibtex = formatCitation(pub);
  const abstract = clean(pub.abstract);
  const links = [
    pub.url && { label: "Paper", href: pub.url },
    pub.pdf && { label: "PDF", href: pub.pdf },
    pub.code && { label: "Code", href: pub.code },
    pub.doi && { label: "DOI", href: `https://doi.org/${pub.doi}` },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <>
      <PageHeader tab="Papers" title={pub.title} dot="var(--indigo)">
        <p className="mt-5 text-lg text-ink-soft">
          <Authors authors={pub.authors} />
        </p>
        <p className="mt-5 flex flex-wrap items-center gap-2">
          <Status>{pub.status}</Status>
          <span className="chip">{pub.type}</span>
          {pub.venue && <span className="chip">{pub.venue}</span>}
          <span className="chip">{pub.year}</span>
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
      {pub.highlights.length > 0 && (
        <div className="wrap pt-12">
          <Tab color="var(--amber)">Key numbers</Tab>
          <div className="mt-5">
            <KeyNumbers items={pub.highlights} />
          </div>
        </div>
      )}
      <div className="wrap pt-12 grid gap-12 lg:grid-cols-[1.4fr_1fr]">
        <section>
          <Tab>Summary</Tab>
          <p className="mt-5 text-lg leading-relaxed">{abstract || "A summary will be added soon."}</p>
          <p className="mt-6 flex flex-wrap gap-1.5">
            {pub.topics.map((t) => (
              <span key={t} className="chip">
                {t}
              </span>
            ))}
          </p>
        </section>
        <section>
          <Tab color="var(--cyan)">Cite</Tab>
          <pre className="mt-5 bg-[#11102b] text-[#f6f3ea] p-4 text-xs leading-relaxed overflow-x-auto font-mono">{bibtex}</pre>
          <CopyButton text={bibtex} label="Copy BibTeX" className="btn mt-3" />
        </section>
      </div>
      <div className="wrap pt-14">
        <Link href="/papers" className="link font-semibold">
          ← All papers
        </Link>
      </div>
    </>
  );
}
