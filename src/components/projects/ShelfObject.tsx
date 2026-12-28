import type { CSSProperties } from "react";

/** The object from the shelf that stands for a project. `i` is its place, from the top left. */
export function ShelfObject({ i, className = "" }: { i: number; className?: string }) {
  return (
    <span aria-hidden className={`shelf-object ${className}`} data-bulbs={i === 1 || undefined} style={{ "--i": i } as CSSProperties}>
      <span className="desk-day" />
      <span className="desk-night" />
    </span>
  );
}
