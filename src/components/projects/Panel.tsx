import type { CSSProperties, ReactNode } from "react";

export type GroundName = "coral" | "sky" | "lilac" | "peach" | "pink" | "mint" | "gold";

/** A coloured field with a few large squares in it, behind each project's picture. Same seed, same pattern. */
function Ground({ seed, cols = 9, rows = 7 }: { seed: number; cols?: number; rows?: number }) {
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

export function Panel({ ground, seed, children }: { ground: GroundName; seed: number; children: ReactNode }) {
  return (
    <div className="pj-panel" data-ground={ground}>
      <Ground seed={seed} />
      <div className="pj-stage">{children}</div>
    </div>
  );
}

/** The object from the shelf that stands for a project. `i` is its place, from the top left. */
export function ShelfObject({ i, className = "" }: { i: number; className?: string }) {
  return (
    <span aria-hidden className={`shelf-object ${className}`} data-bulbs={i === 1 || undefined} style={{ "--i": i } as CSSProperties}>
      <span className="desk-day" />
      <span className="desk-night" />
    </span>
  );
}
