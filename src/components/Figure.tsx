import type { ReactNode } from "react";
import { Tips } from "@/components/peer/Tips";
import { InView, Roll } from "@/components/home/Motion";
import { Knots } from "@/components/home/TitleRow";

/* What the experiment and research pages share: ruled bands, and numbered figures whose charts are piles of small squares.
   The colours of the squares come from data-kind and are set by .pp in globals.css. */
export type Kind = "peer" | "anon" | "third" | "kept" | "traitor" | "twin" | "suspect" | "innocent" | "nobody";

/** Squares piled up from the bottom left, as one path. `from` skips the squares that are already there. */
export const pile = (n: number, wide: number, at: { x: number; y: number; step: number }, from = 0) =>
  Array.from({ length: Math.max(0, n - from) }, (_, k) => k + from)
    .map((k) => `M${(at.x + (k % wide) * at.step).toFixed(1)} ${(at.y - (Math.floor(k / wide) + 1) * at.step).toFixed(1)}h${(at.step * 0.84).toFixed(2)}v${(at.step * 0.84).toFixed(2)}h-${(at.step * 0.84).toFixed(2)}z`)
    .join("");

/** Only as tall as the tallest pile: the piles of all models still stand on one line. */
export const crop = (width: number, bottom: number, top: number) => `0 ${top.toFixed(1)} ${width} ${(bottom - top).toFixed(1)}`;

/** What the colours of a figure stand for. */
export const Legend = ({ items }: { items: { kind: Kind; name: string; pale?: boolean }[] }) => (
  <ul className="flex flex-wrap gap-x-6 gap-y-1.5 text-sm">
    {items.map(({ kind, name, pale }) => (
      <li key={name} className="flex items-center gap-2">
        <i className="pp-dot !mb-0" data-kind={kind} data-pale={pale || undefined} /> {name}
      </li>
    ))}
  </ul>
);

/** A figure with its number, a caption that can be read alone, and the same numbers as a table. */
export function Fig({ n, title, caption, legend, head, rows, children }: { n: number; title: string; caption: string; legend?: ReactNode; head: string[]; rows: string[][]; children: ReactNode }) {
  return (
    <figure className="pp-fig">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
        <p className="font-medium">
          <span className="mr-3 text-ink-soft">Figure {n}</span>
          {title}
        </p>
        {legend}
      </div>
      <Tips className="mt-7">{children}</Tips>
      <figcaption className="mt-6 max-w-[46rem] text-sm leading-relaxed text-ink-soft text-pretty">{caption}</figcaption>
      <details className="pp-numbers">
        <summary>See the numbers</summary>
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={`Numbers of figure ${n}`}>
          <table>
            <thead>
              <tr>
                {head.map((h) => (
                  <th key={h} scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([first, ...rest]) => (
                <tr key={first}>
                  <th scope="row">{first}</th>
                  {rest.map((c, i) => (
                    <td key={i}>{c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}

/** One ruled band: words on the left, something to look at on the right. */
export function Band({ id, title, text, children }: { id?: string; title: string; text: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-14 border-b border-line">
      <div className="frame xl:grid xl:grid-cols-[23rem_minmax(0,1fr)]">
        <InView className="frame-pad pb-2 pt-10 md:pt-12 xl:sticky xl:top-14 xl:self-start xl:pb-12">
          <h2 className="home-title text-balance">
            <Roll text={title} />
          </h2>
          <div className="mt-4 max-w-[42rem] space-y-4 leading-relaxed text-ink-soft text-pretty">{text}</div>
        </InView>
        <InView className="pp-cell">{children}</InView>
        <Knots />
      </div>
    </section>
  );
}

/** A band as wide as the page: the heading beside its text, and the figure under both. */
export function Wide({ id, title, text, children }: { id?: string; title: string; text: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-14 border-b border-line">
      <div className="frame">
        <InView className="frame-pad grid gap-x-14 gap-y-4 pt-10 md:pt-14 lg:grid-cols-[23rem_minmax(0,1fr)]">
          <h2 className="home-title text-balance">
            <Roll text={title} />
          </h2>
          <p className="max-w-[46rem] text-pretty text-lg leading-relaxed md:text-xl">{text}</p>
        </InView>
        <InView className="frame-pad py-10 md:pb-14">{children}</InView>
        <Knots />
      </div>
    </section>
  );
}
