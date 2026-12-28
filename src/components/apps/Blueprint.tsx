/* The screen of an app that is not built yet. It is drawn in squares of 16, and its parts are put in one column at a
   time: side bar, title, three cards, a chart and a list. */
type Part = [x: number, y: number, w: number, h: number, colour: string];
const COLS = 31;
const ROWS = 21;
const SIDE = 7;
const PARTS: Part[] = [
  [1, 1, 2, 2, "orange"],
  [4, 2, 2, 1, "ink"],
  ...(["indigo", "blue", "green", "red"] as const).flatMap((c, i): Part[] => [
    [1, 5 + i * 2, 1, 1, c],
    [3, 5 + i * 2, 3, 1, "soft"],
  ]),
  [8, 1, 8, 2, "ink"],
  [25, 1, 5, 2, "indigo"],
  ...([["sky", "blue"], ["peach", "orange"], ["mint", "green"]] as const).flatMap(([pale, strong], i): Part[] => [
    [8 + i * 8, 5, 6, 5, pale],
    [9 + i * 8, 6, 2, 1, "soft"],
    [9 + i * 8, 8, 4, 1, strong],
  ]),
  ...[4, 6, 5, 8].map((h, i): Part => [8 + i * 3, 20 - h, 2, h, i === 3 ? "orange" : "indigo"]),
  ...([["indigo", 7], ["orange", 5], ["green", 6], ["red", 4]] as const).flatMap(([c, w], i): Part[] => [
    [21, 12 + i * 2, 1, 1, c],
    [23, 12 + i * 2, w, 1, "soft"],
  ]),
  [1, 18, 2, 2, "pink"],
  [4, 19, 2, 1, "soft"],
];

const square = (x: number, y: number) => ({ x: x * 16 + 1, y: y * 16 + 1, width: 14, height: 14 });

export function Blueprint() {
  const columns = PARTS.flatMap(([x, y, w, h, c]) => Array.from({ length: w }, (_, i) => ({ x: x + i, y, h, c })));
  return (
    <svg viewBox={`0 0 ${COLS * 16} 333`} preserveAspectRatio="xMidYMin slice" role="img" aria-label="The screen of an app that is still being put together, square by square" className="blueprint">
      {Array.from({ length: COLS * ROWS }, (_, i) => [i % COLS, Math.floor(i / COLS)]).map(([x, y]) => (
        <rect key={`${x}-${y}`} {...square(x, y)} className="pj-sq" data-c={x < SIDE ? "side" : "off"} />
      ))}
      {columns.map((g, k) => (
        <g key={k} className="blueprint-new" data-c={g.c} style={{ animationDelay: `${((k / columns.length) * 12 - 12).toFixed(2)}s` }}>
          {Array.from({ length: g.h }, (_, i) => (
            <rect key={i} {...square(g.x, g.y + i)} className="pj-sq" />
          ))}
        </g>
      ))}
    </svg>
  );
}

/** Three squares that light up in turn, where the icon of the app will be. */
export function SoonIcon() {
  return (
    <svg aria-hidden viewBox="0 0 48 48" className="soon-icon size-12">
      <rect width="48" height="48" rx="10" />
      {[10, 20, 30].map((x, i) => (
        <rect key={x} x={x} y="20" width="8" height="8" style={{ animationDelay: `${i * 0.4}s` }} />
      ))}
    </svg>
  );
}
