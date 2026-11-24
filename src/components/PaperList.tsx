"use client";

import Link from "next/link";
import { useState } from "react";
import { Status } from "@/components/Bits";
import { CopyButton } from "@/components/Reveal";
import type { Publication } from "@/lib/schemas";

export type PaperItem = Publication & { bibtex: string };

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

const STAMP: Record<string, string> = {
  Accepted: "#12905f",
  Published: "#12905f",
  Preprint: "var(--indigo-text)",
  "Under review": "var(--accent-text)",
};

/* A tiny manuscript page: folded corner, title block, two columns of text
   lines, and a rubber stamp with the paper's status. */
function Sheet({ index, status, seed }: { index: number; status: string; seed: string }) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  const widths = Array.from({ length: 14 }, (_, i) => 55 + ((h >> (i % 24)) % 9) * 5);
  const color = STAMP[status] ?? "var(--accent-text)";
  return (
    <div aria-hidden className="relative w-[6.5rem] h-[8.5rem] shrink-0 transition-transform duration-150 ease-[steps(3)] group-hover:-translate-y-1 group-hover:-rotate-2">
      <div className="absolute inset-0 translate-x-1.5 translate-y-1.5 bg-[color-mix(in_srgb,var(--ink)_14%,transparent)]" />
      <div
        className="absolute inset-0 bg-panel border border-ink p-2.5"
        style={{ clipPath: "polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 0 100%)" }}
      >
        <div className="h-1.5 w-4/5 bg-ink" />
        <div className="mt-1 h-1.5 w-3/5 bg-ink" />
        <div className="mt-1.5 h-1 w-2/5 bg-orange" />
        <div className="mt-2.5 grid grid-cols-2 gap-x-1.5 gap-y-1">
          {widths.map((w, i) => (
            <div key={i} className="h-[3px] bg-[color-mix(in_srgb,var(--ink)_22%,transparent)]" style={{ width: `${w}%` }} />
          ))}
        </div>
        <span className="absolute left-2.5 bottom-2 font-display text-xl leading-none text-ink-soft">{String(index).padStart(2, "0")}</span>
      </div>
      {/* Folded corner */}
      <div className="absolute right-0 top-0 w-[18px] h-[18px] border-l border-b border-ink bg-tint" />
      <span
        className="absolute -right-3 bottom-7 -rotate-12 px-1.5 py-0.5 border-2 font-pixel text-[9px] leading-none uppercase tracking-wider bg-panel/80"
        style={{ color, borderColor: color }}
      >
        {status}
      </span>
    </div>
  );
}

export function KeyNumbers({ items }: { items: { value: string; label: string }[] }) {
  if (!items.length) return null;
  return (
    <dl className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-line border border-line">
      {items.map((h) => (
        <div key={h.label} className="bg-panel px-3 py-2.5">
          <dd className="font-mono font-bold text-xl md:text-2xl leading-none tracking-tight text-accent-text whitespace-nowrap tabular-nums">{h.value}</dd>
          <dt className="mt-1.5 text-xs leading-snug text-ink-soft">{h.label}</dt>
        </div>
      ))}
    </dl>
  );
}

/* The papers live in a lab notebook: ruled page, red margin line, punched
   holes. Each entry is a manuscript sheet with its headline numbers; a row
   opens to show the summary, topics, links and BibTeX. */
export function PaperList({ papers }: { papers: PaperItem[] }) {
  const [open, setOpen] = useState<string | null>(papers[0]?.key ?? null);
  return (
    <div
      className="relative bg-panel border border-line shadow-[8px_8px_0_var(--tint-3)]"
      style={{
        backgroundImage: "repeating-linear-gradient(to bottom, transparent 0 31px, var(--grid) 31px 32px)",
      }}
    >
      {/* Margin line and punched holes */}
      <div aria-hidden className="hidden md:block absolute left-12 top-0 bottom-0 w-px bg-red/50" />
      <div aria-hidden className="hidden md:flex absolute left-4 top-0 bottom-0 flex-col justify-around py-10">
        {[0, 1, 2].map((i) => (
          <span key={i} className="w-3.5 h-3.5 bg-paper border border-line" />
        ))}
      </div>
      <div className="flex items-center justify-between gap-3 px-4 md:pl-16 md:pr-6 h-9 border-b border-line">
        <span className="font-pixel text-[10px] uppercase tracking-wider text-ink-soft">Lab notebook · research log</span>
        <span className="font-pixel text-[10px] uppercase tracking-wider text-ink-soft">
          {papers.length} {papers.length === 1 ? "entry" : "entries"}
        </span>
      </div>
      <ol>
        {papers.map((p, i) => {
          const isOpen = open === p.key;
          return (
            <li key={p.key} className="group border-b border-dashed border-line last:border-b-0 px-4 md:pl-16 md:pr-6 py-6">
              <div className="flex gap-5 md:gap-7">
                <div className="hidden sm:block pt-1">
                  <Sheet index={i + 1} status={p.status} seed={p.key} />
                </div>
                <div className="min-w-0 flex-1">
                  <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : p.key)} className="w-full text-left">
                    <span className="flex items-start justify-between gap-4">
                      <span className="text-lg md:text-xl font-semibold leading-snug tracking-tight group-hover:text-accent-text">{p.title}</span>
                      <span className="flex items-center gap-3 shrink-0 pt-1">
                        <Status>{p.status}</Status>
                        <span className="font-mono text-lg leading-none w-4 text-center" aria-hidden>
                          {isOpen ? "−" : "+"}
                        </span>
                      </span>
                    </span>
                    <span className="mt-1.5 block text-sm text-ink-soft">
                      <Authors authors={p.authors} />
                    </span>
                    <span className="mt-2.5 flex flex-wrap gap-1.5">
                      {p.venue && (
                        <span className="chip" style={{ whiteSpace: "normal" }}>
                          {p.venue}
                        </span>
                      )}
                      <span className="chip">{p.year}</span>
                    </span>
                  </button>

                  {p.highlights.length > 0 && (
                    <div className="mt-4">
                      <KeyNumbers items={p.highlights} />
                    </div>
                  )}

                  {isOpen && (
                    <div className="mt-5">
                      {p.abstract && <p className="max-w-3xl text-ink-soft">{p.abstract}</p>}
                      <p className="mt-3 flex flex-wrap gap-1.5">
                        {p.topics.map((t) => (
                          <span key={t} className="chip">
                            {t}
                          </span>
                        ))}
                      </p>
                      <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold">
                        <Link href={`/papers/${p.key}`} className="link">
                          Details
                        </Link>
                        {p.url && (
                          <a href={p.url} target="_blank" rel="noopener noreferrer" className="link">
                            Paper ↗
                          </a>
                        )}
                        {p.pdf && (
                          <a href={p.pdf} target="_blank" rel="noopener noreferrer" className="link">
                            PDF ↗
                          </a>
                        )}
                        {p.code && (
                          <a href={p.code} target="_blank" rel="noopener noreferrer" className="link">
                            Code ↗
                          </a>
                        )}
                        <CopyButton text={p.bibtex} label="Copy BibTeX" className="link cursor-pointer" />
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
