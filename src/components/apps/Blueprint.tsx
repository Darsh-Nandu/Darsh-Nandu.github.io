/* A window that is still being built: its squares come and go in reading order. */
const ROWS = [
  "##########################",
  "#.r.o.g..................#",
  "##########################",
  "#........................#",
  "#.iiiiiiiii........ooooo.#",
  "#........................#",
  "#.iiiiii..iiiiii..iiiiii.#",
  "#.iiiiii..iiiiii..iiiiii.#",
  "#.iiiiii..iiiiii..iiiiii.#",
  "#........................#",
  "#.iiiiiiiiiiiiiii........#",
  "#.iiiiiiiiiii.......oooo.#",
  "#........................#",
  "##########################",
];
const COLOURS: Record<string, string> = { "#": "ink", r: "red", o: "orange", g: "green", i: "indigo", ".": "off" };

export function Blueprint() {
  const cells = ROWS.flatMap((row, y) => [...row].map((c, x) => ({ c, x, y })));
  const built = cells.filter((c) => "io".includes(c.c) && c.y > 2);
  return (
    <svg viewBox="0 0 259 139" role="img" aria-label="An app window that is still being built, square by square" className="blueprint">
      {cells.map(({ c, x, y }) => {
        const k = built.findIndex((b) => b.x === x && b.y === y);
        const square = { x: x * 10, y: y * 10, width: 9, height: 9 };
        return k < 0 ? (
          <rect key={`${x}-${y}`} {...square} className="pj-sq" data-c={COLOURS[c]} />
        ) : (
          <g key={`${x}-${y}`}>
            <rect {...square} className="pj-sq" data-c="off" />
            <rect {...square} className="pj-sq blueprint-new" data-c={COLOURS[c]} style={{ animationDelay: `${((k / built.length) * 8 - 8).toFixed(2)}s` }} />
          </g>
        );
      })}
    </svg>
  );
}
