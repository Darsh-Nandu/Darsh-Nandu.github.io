import "./card-group.css";
import Link from "next/link";
import type { ReactNode } from "react";
import { InView, Roll } from "@/components/home/Motion";
import { Knots } from "@/components/home/TitleRow";
import { Tips } from "@/components/peer/Tips";
import { Chevron } from "@/components/Sprite";

/** A heading on a row of its own, then its cards in a ruled grid. */
export function CardGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="pj">
      <div className="border-b border-line">
        <InView className="frame frame-pad py-10 md:py-14">
          <h2 className="home-title">
            <Roll text={title} />
          </h2>
          <Knots />
        </InView>
      </div>
      <div className="border-b border-line">
        <div className="frame pj-cards">
          {children}
          <Knots />
        </div>
      </div>
    </section>
  );
}

/** One card. With an `aside` it is two places wide, with two cells of words under its picture. A `row` card has the whole
 *  row: its picture on the left, and the words in the space of two cards. */
export function Card({ id, picture, aside, row, children }: { id?: string; picture: ReactNode; aside?: ReactNode; row?: boolean; children: ReactNode }) {
  const words = "flex min-w-0 flex-col px-5 pb-5 pt-4";
  return (
    <article id={id} className="pj-card -scroll-mt-6" data-wide={!!aside || undefined} data-row={row || undefined}>
      {picture}
      {aside ? (
        <div className="grid min-w-0 md:grid-cols-2">
          <div className={words}>{children}</div>
          <div className={`${words} border-line max-md:border-t md:border-l`}>{aside}</div>
        </div>
      ) : (
        <div className={row ? "flex min-w-0 flex-col items-start px-5 py-7 md:p-8 xl:col-span-2 xl:px-12 xl:py-10" : words}>{children}</div>
      )}
    </article>
  );
}

export const CardTitle = ({ href, children }: { href?: string; children: ReactNode }) => (
  <h3 className="text-balance pb-1 text-[1.375rem] font-medium leading-tight tracking-[-0.025em]">
    {href ? (
      <Link href={href} className="hover:text-accent-text">
        {children}
      </Link>
    ) : (
      children
    )}
  </h3>
);

export const CardText = ({ children }: { children: ReactNode }) => <p className="mt-2 text-pretty text-[0.9375rem] leading-normal text-ink-soft">{children}</p>;

/** The last line of a card, at its bottom edge. */
export const CardFoot = ({ children }: { children: ReactNode }) => <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-4 text-sm">{children}</div>;

/** Short facts with a square between them. */
export const Dotted = ({ items }: { items: string[] }) =>
  items.map((s, k) => (
    <span key={s} className="whitespace-nowrap">
      {k > 0 && <span aria-hidden className="mx-2 inline-block size-[5px] bg-orange align-middle" />}
      {s}
    </span>
  ));

export const cardLink = "flex cursor-pointer items-center gap-1.5 py-1 underline decoration-transparent decoration-2 underline-offset-4 transition-colors hover:decoration-orange";

/** A link at the bottom of a card. Links to other sites open in a new tab. */
export function CardLink({ href, label, plain, children }: { href: string; label?: string; plain?: boolean; children: ReactNode }) {
  const inside = (
    <>
      {children} {!plain && <Chevron size={8} />}
    </>
  );
  return href.startsWith("/") ? (
    <Link href={href} aria-label={label} className={cardLink}>
      {inside}
    </Link>
  ) : (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className={cardLink}>
      {inside}
    </a>
  );
}

export type GroundName = "coral" | "sky" | "lilac" | "peach" | "pink" | "mint" | "gold";

/** A coloured field with a few large squares in it, behind each picture. Same seed, same pattern. */
export function Ground({ seed, cols = 9, rows = 7 }: { seed: number; cols?: number; rows?: number }) {
  let h = seed * 7919 + 17;
  const next = () => (h = (h * 48271) % 2147483647) / 2147483647;
  const cells: ReactNode[] = [];
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const edge = Math.max(Math.abs((x + 0.5) / cols - 0.5), Math.abs((y + 0.5) / rows - 0.5)) * 2;
      const [show, tone, move, wait] = [next(), next(), next(), next()];
      if (show > edge * edge * 0.6) continue;
      cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1.01" height="1.01" className={`pj-g${tone < 0.55 ? 1 : 2}${move < 0.3 ? " tile" : ""}`} style={move < 0.3 ? { animationDelay: `${(-wait * 5).toFixed(2)}s` } : undefined} />);
    }
  return (
    <svg aria-hidden viewBox={`0 0 ${cols} ${rows}`} preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges" className="absolute inset-0 h-full w-full">
      {cells}
    </svg>
  );
}

/** The top half of a card: a picture on a coloured ground. */
export function Panel({ ground, seed, children }: { ground: GroundName; seed: number; children: ReactNode }) {
  return (
    <div className="pj-panel" data-ground={ground}>
      <Ground seed={seed} />
      <div className="pj-stage">
        <InView className="w-full">
          <Tips>{children}</Tips>
        </InView>
      </div>
    </div>
  );
}
