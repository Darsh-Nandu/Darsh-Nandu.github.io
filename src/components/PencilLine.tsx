import { Sprite } from "@/components/Sprite";

/* The blog header: a pencil draws one unbroken line along the bottom of it.
   Handwriting turns into a flask, a shield, a steering wheel and a light bulb,
   then back into handwriting. One unit is one pixel of the art (--n on screen), y grows
   downwards, and the header's rule is the bottom row. The motion is in
   globals.css; with reduced motion the finished drawing just stands there. */
type Point = [number, number];
type Piece = { width: number; draw: (x: number) => Point[] };
const H = 46;
const BASE = H - 1;

const arc = (cx: number, cy: number, r: number, from: number, to: number): Point[] =>
  Array.from({ length: 49 }, (_, i) => {
    const a = ((from + ((to - from) * i) / 48) * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });

/** Joined-up loops, one for each height. */
const writing = (...heights: number[]): Piece => ({
  width: heights.length * 10,
  draw: (x) =>
    heights.flatMap((h, n) =>
      Array.from({ length: 41 }, (_, i): Point => {
        const t = (i / 40) * 2 * Math.PI;
        return [x + n * 10 + (10 * i) / 40 + 4.5 * Math.sin(t), BASE - (h * (1 - Math.cos(t))) / 2];
      }),
    ),
});
const flat = (width: number): Piece => ({ width, draw: (x) => [[x, BASE], [x + width, BASE]] });
const flask: Piece = {
  width: 28,
  draw: (x) => {
    const p = (...at: Point[]) => at.map(([dx, y]): Point => [x + dx, y]);
    // Up the right side, with three measuring marks on the way.
    return p([0, BASE], [28, BASE], [26, 40], [20, 40], [26, 40], [23, 34], [19, 34], [23, 34], [20, 28], [16, 28], [20, 28], [18, 24], [18, 13], [21, 13], [21, 10], [7, 10], [7, 13], [10, 13], [10, 24], [0, BASE], [28, BASE]);
  },
};
const shield: Piece = {
  width: 24,
  draw: (x) => {
    const p = (...at: Point[]) => at.map(([dx, y]): Point => [x + dx, y]);
    return p([0, BASE], [12, BASE], [4, 37], [0, 28], [0, 14], [6, 13], [12, 9], [12, 14], [8, 19], [15, 24], [10, 33], [15, 24], [8, 19], [12, 14], [12, 9], [18, 13], [24, 14], [24, 28], [20, 37], [12, BASE], [24, BASE]);
  },
};
const wheel: Piece = {
  width: 32,
  draw: (x) => {
    const [cx, cy] = [x + 16, BASE - 16];
    return [[x, BASE], ...arc(cx, cy, 16, 90, 450), [cx, cy + 4], ...arc(cx, cy, 4, 90, 180), [cx - 16, cy], [cx - 4, cy], ...arc(cx, cy, 4, 180, 360), [cx + 16, cy], [cx + 4, cy], ...arc(cx, cy, 4, 0, 90), [cx, BASE], [x + 32, BASE]];
  },
};
const bulb: Piece = {
  width: 26,
  draw: (x) => [[x, BASE], [x + 9, BASE], [x + 9, 40], [x + 17, 40], [x + 9, 40], [x + 9, 35], ...arc(x + 13, 22, 12, 110, 430), [x + 17, 35], [x + 16, 24], [x + 13, 28], [x + 10, 24], [x + 9, 35], [x + 17, 35], [x + 17, BASE], [x + 26, BASE]],
};

/** Joins the pieces and turns them into pixels, in the order they are drawn. */
function trace(pieces: Piece[]) {
  let x = 0;
  const line: Point[] = [];
  for (const piece of pieces) {
    line.push(...piece.draw(x));
    x += piece.width;
  }
  const steps: { x: number; y: number; far: number; sharp: boolean }[] = [];
  let far = 0;
  line.forEach(([ax, ay], i) => {
    const [bx, by] = line[i + 1] ?? [ax, ay];
    const length = Math.hypot(bx - ax, by - ay);
    const n = Math.max(1, Math.ceil(length * 4));
    const [ox, oy] = line[i - 1] ?? [ax, ay];
    const turn = ((ax - ox) * (bx - ax) + (ay - oy) * (by - ay)) / (Math.hypot(ax - ox, ay - oy) * length || 1);
    for (let k = 0; k < n; k++) {
      const [px, py] = [Math.round(ax + ((bx - ax) * k) / n), Math.round(ay + ((by - ay) * k) / n)];
      const last = steps[steps.length - 1];
      const sharp = k === 0 && turn < 0.5;
      if (last?.x === px && last.y === py) {
        last.sharp ||= sharp;
        continue;
      }
      // Drop the corner of an L so that slopes stay one pixel thin, but keep real corners.
      const before = steps[steps.length - 2];
      if (before && !last.sharp && Math.abs(before.x - px) === 1 && Math.abs(before.y - py) === 1) steps.pop();
      steps.push({ x: px, y: py, far: far + (length * k) / n, sharp });
    }
    far += length;
  });
  // A few pixels at a time is enough, and a pixel is only drawn once.
  const seen = new Set<string>();
  const strokes: { d: string; far: number }[] = [];
  steps.forEach((p, i) => {
    if (i % 4 === 0) strokes.push({ d: "", far: p.far });
    if (seen.has(`${p.x},${p.y}`)) return;
    seen.add(`${p.x},${p.y}`);
    strokes[strokes.length - 1].d += `M${p.x} ${p.y}h1v1h-1z`;
  });
  return { width: x + 1, length: far, strokes: strokes.filter((s) => s.d), path: line.map(([px, py], i) => `${i ? "L" : "M"}${+px.toFixed(1)} ${+py.toFixed(1)}`).join("") };
}

const WIDE = trace([flat(3), writing(10, 22, 10, 10, 16, 10), flat(9), flask, flat(13), shield, flat(12), wheel, flat(12), bulb, flat(9), writing(10, 10, 20, 10), flat(6)]);
const SMALL = trace([writing(10, 20, 10), flat(4), flask, flat(6), shield, flat(5), wheel, flat(3)]);

/** Seconds the pencil needs. The whole loop is 26s, as in globals.css. */
const DRAW = 11;

function Line({ art, className }: { art: ReturnType<typeof trace>; className: string }) {
  return (
    <div className={`pencil-line relative ${className}`} style={{ height: `calc(${H}px * var(--n))` }}>
      <svg viewBox={`0 0 ${art.width} ${H}`} shapeRendering="crispEdges" className="block h-full" style={{ width: `calc(${art.width}px * var(--n))` }}>
        {art.strokes.map((s, i) => (
          <path key={i} d={s.d} fill="currentColor" style={{ animationDelay: `${((s.far / art.length) * DRAW).toFixed(2)}s` }} />
        ))}
      </svg>
      {/* Scaled as a whole, because a motion path only takes plain pixels. */}
      <div className="absolute left-0 top-0 size-0 origin-top-left" style={{ transform: "scale(var(--n))" }}>
        <div className="pencil absolute left-0 top-0" style={{ offsetPath: `path("${art.path}")` }}>
          <Sprite name="pencil" px={1} />
        </div>
      </div>
    </div>
  );
}

export const PencilLine = () => (
  <div aria-hidden className="pointer-events-none">
    <Line art={WIDE} className="hidden md:block" />
    <Line art={SMALL} className="md:hidden" />
  </div>
);
