import { PALETTE, SPRITES, type SpriteName } from "@/lib/sprites";

/** One path per colour keeps the markup small. */
function paths(rows: string[]) {
  const d: Record<string, string> = {};
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; ) {
      const c = row[x];
      let n = 1;
      while (row[x + n] === c) n++;
      if (c !== ".") d[c] = `${d[c] ?? ""}M${x} ${y}h${n}v1h-${n}z`;
      x += n;
    }
  });
  return Object.entries(d).map(([c, p]) => <path key={c} fill={PALETTE[c]} d={p} />);
}

/** Pixel art from src/lib/sprites.ts. `px` is the size of one pixel. With `ms`,
 *  the frames play in a loop of that length; otherwise the first one shows. */
export function Sprite({
  name,
  px = 3,
  ms,
  frames: frameClass,
  className = "",
}: {
  name: SpriteName;
  px?: number | string;
  ms?: number;
  /** Class prefix for a hand-timed loop, one keyframe set per frame. */
  frames?: string;
  className?: string;
}) {
  const all: string[][] = SPRITES[name];
  const moving = Boolean(ms || frameClass);
  const frames = moving ? all : all.slice(0, 1);
  const w = all[0][0].length;
  const h = all[0].length;
  const unit = typeof px === "number" ? `${px}px` : px;
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${w} ${h}`}
      shapeRendering="crispEdges"
      className={`block shrink-0 ${className}`}
      style={{ width: `calc(${w} * ${unit})`, height: `calc(${h} * ${unit})` }}
    >
      {frames.map((rows, i) => (
        <g
          key={i}
          className={!moving ? undefined : frameClass ? `${frameClass}-${i}` : `frame-of-${frames.length}`}
          style={ms ? { animationDuration: `${ms}ms`, animationDelay: `${(i * ms) / frames.length - ms}ms`, opacity: i ? 0 : 1 } : frameClass && i ? { opacity: 0 } : undefined}
        >
          {paths(rows)}
        </g>
      ))}
    </svg>
  );
}

const CHEVRON = ["##...", ".##..", "..##.", ".##..", "##..."];
export function Chevron({ size = 10, className = "" }: { size?: number; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 4 5" width={(size * 4) / 5} height={size} shapeRendering="crispEdges" className={`shrink-0 ${className}`}>
      {CHEVRON.map((r, y) => (
        <rect key={y} x={r.indexOf("#")} y={y} width="2" height="1" fill="currentColor" />
      ))}
    </svg>
  );
}
