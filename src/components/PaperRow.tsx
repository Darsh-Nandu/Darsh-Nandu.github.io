import Link from "next/link";
import { PaperPanel } from "@/components/PaperArt";
import { CopyButton } from "@/components/Reveal";
import { Chevron } from "@/components/Sprite";
import { paperLinks, splitTitle } from "@/lib/papers";
import type { Publication } from "@/lib/schemas";

const ME = /nandu/i;

export function Authors({ authors }: { authors: string[] }) {
  return (
    <>
      {authors.map((a, i) => (
        <span key={a}>
          {ME.test(a) ? <span className="font-semibold text-ink underline decoration-orange decoration-2 underline-offset-4">{a}</span> : a}
          {i < authors.length - 1 ? ", " : ""}
        </span>
      ))}
    </>
  );
}

const quiet = "cursor-pointer underline decoration-1 decoration-[var(--ink-soft)] underline-offset-4 hover:text-accent-text";

/** A paper's key numbers in a ruled strip. */
export const KeyNumbers = ({ of: pub }: { of: Publication }) =>
  pub.highlights.length > 0 && (
    <div className="border-t border-line">
      <dl className="frame grid grid-cols-2 md:grid-cols-4">
        {pub.highlights.map((h) => (
          <div key={h.label} className="flex flex-col-reverse justify-end border-line px-5 py-6 max-md:[&:nth-child(even)]:border-l max-md:[&:nth-child(n+3)]:border-t md:px-9 md:[&:not(:first-child)]:border-l">
            <dt className="mt-2 text-sm leading-snug text-ink-soft text-pretty">{h.label}</dt>
            <dd className="whitespace-nowrap text-[1.75rem] font-medium leading-none tracking-[-0.03em] tabular-nums md:text-[2rem]">{h.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );

/** One paper across the whole page: the words on one side, a picture of its
 *  main point on the other, and its key numbers in a ruled strip underneath. */
export function PaperRow({ pub, summary, bibtex, flip }: { pub: Publication; summary: string; bibtex: string; flip: boolean }) {
  const [head, rest] = splitTitle(pub.title);
  const href = `/papers/${pub.key}`;
  return (
    <article id={pub.key} className="-scroll-mt-6 border-b border-line">
      <div className={`frame lg:grid ${flip ? "lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]" : "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]"}`}>
        <div className={`frame-pad flex flex-col items-start py-10 md:py-14 ${flip ? "lg:order-2" : ""}`}>
          <p className="text-[0.95rem] text-ink-soft">
            <span className="font-medium text-ink">{pub.status}</span>
            <span aria-hidden className="mx-2.5 inline-block size-1.5 bg-orange align-middle" />
            {pub.venue ?? pub.year}
          </p>
          <h2 className="mt-5 text-balance">
            <Link href={href} className="hover:text-accent-text">
              <span className="block text-[clamp(1.9rem,3.2vw,2.75rem)] font-medium leading-[1.08] tracking-[-0.03em]">
                {head}
                {pub.title.startsWith(`${head}:`) && <span className="sr-only">:</span>}
              </span>
              {rest && <span className="mt-3 block text-lg font-medium leading-snug tracking-[-0.01em] md:text-xl"> {rest}</span>}
            </Link>
          </h2>
          <p className="mt-5 text-pretty leading-relaxed text-ink-soft">{summary}</p>
          <p className="mt-5 text-sm text-ink-soft">
            <Authors authors={pub.authors} />
          </p>
          <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-4 pt-9">
            <Link href={href} className="home-btn !bg-ink !text-paper hover:!bg-orange hover:!text-on-accent" aria-label={`Read more: ${head}`}>
              Read more <Chevron />
            </Link>
            <span className="flex flex-wrap gap-x-5 gap-y-2 text-[0.95rem] font-medium">
              {paperLinks(pub).map((l) => (
                <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className={quiet}>
                  {l.label === "Read the paper" ? "Paper" : l.label}
                </a>
              ))}
              <CopyButton text={bibtex} label="Copy BibTeX" className={quiet} />
            </span>
          </div>
        </div>
        <PaperPanel id={pub.key} href={href} />
      </div>
      <KeyNumbers of={pub} />
    </article>
  );
}
