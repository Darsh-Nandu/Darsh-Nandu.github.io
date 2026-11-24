// Pixel art from text grids. Each character is one pixel:
//   "." empty · "#" currentColor · "o" accent (--px-accent, defaults to orange)
//   "c" cyan · "w" white · "p" pink · "i" indigo
const PALETTE: Record<string, string> = {
  "#": "currentColor",
  o: "var(--px-accent, var(--orange))",
  c: "var(--cyan)",
  w: "#ffffff",
  p: "var(--pink)",
  i: "var(--indigo)",
  g: "#2e9e4f",
};

export function PixelArt({
  rows,
  size = 24,
  className,
  title,
  style,
}: {
  rows: string[];
  size?: number;
  className?: string;
  title?: string;
  style?: React.CSSProperties;
}) {
  const h = rows.length;
  const w = Math.max(...rows.map((r) => r.length));
  const rects: React.ReactNode[] = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === "." || ch === " ") {
        x++;
        continue;
      }
      let run = 1;
      while (row[x + run] === ch) run++;
      rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={run} height={1} fill={PALETTE[ch] ?? "currentColor"} />);
      x += run;
    }
  });
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width={(size * w) / h}
      height={size}
      shapeRendering="crispEdges"
      className={className}
      style={style}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {rects}
    </svg>
  );
}

export const ICONS = {
  graph: [
    "............",
    ".##......##.",
    ".##......##.",
    "..#......#..",
    "...#....#...",
    "....####....",
    "....#oo#....",
    "....#oo#....",
    "....####....",
    "...#....#...",
    ".##......##.",
    ".##......##.",
  ],
  agent: [
    ".....##.....",
    ".....##.....",
    "..########..",
    "..#......#..",
    "..#.oo.oo#..",
    "..#.oo.oo#..",
    "..#......#..",
    "..#.####.#..",
    "..#......#..",
    "..########..",
    "...##..##...",
    "............",
  ],
  doc: [
    "..######....",
    "..#....##...",
    "..#....#.#..",
    "..#....###..",
    "..#......#..",
    "..#.oooo.#..",
    "..#......#..",
    "..#.oooo.#..",
    "..#......#..",
    "..#.oo...#..",
    "..#......#..",
    "..########..",
  ],
  code: [
    "............",
    "............",
    "...#....#...",
    "..#......#..",
    ".#...oo...#.",
    "#....oo....#",
    ".#...oo...#.",
    "..#..oo..#..",
    "...#....#...",
    "............",
    "............",
    "............",
  ],
  server: [
    "............",
    ".##########.",
    ".#........#.",
    ".#.oo.....#.",
    ".##########.",
    ".#........#.",
    ".#.oo.....#.",
    ".##########.",
    ".#........#.",
    ".#.oo.....#.",
    ".##########.",
    "............",
  ],
  eye: [
    "............",
    "............",
    "...######...",
    "..#......#..",
    ".#..####..#.",
    "#...#oo#...#",
    "#...#oo#...#",
    ".#..####..#.",
    "..#......#..",
    "...######...",
    "............",
    "............",
  ],
  search: [
    "............",
    "..#####.....",
    ".#.....#....",
    "#.......#...",
    "#..oo...#...",
    "#..oo...#...",
    "#.......#...",
    ".#.....#....",
    "..#####.#...",
    ".........#..",
    "..........#.",
    "...........#",
  ],
  flask: [
    "....####....",
    ".....##.....",
    ".....##.....",
    ".....##.....",
    "....#..#....",
    "....#..#....",
    "...#....#...",
    "...#oooo#...",
    "..#oooooo#..",
    "..#oooooo#..",
    ".#oooooooo#.",
    ".##########.",
  ],
  steer: [
    "............",
    "......#####.",
    "........###.",
    ".......#.##.",
    "......#...#.",
    ".....#......",
    "....#.......",
    "...#........",
    ".oo.........",
    ".oo.........",
    "............",
    "............",
  ],
  chat: [
    "............",
    ".##########.",
    ".#........#.",
    ".#.oo.oo..#.",
    ".#........#.",
    ".#.oooo...#.",
    ".#........#.",
    ".####.#####.",
    "....#.#.....",
    "....##......",
    "....#.......",
    "............",
  ],
  shield: [
    "............",
    ".##########.",
    ".#........#.",
    ".#...oo...#.",
    ".#...oo...#.",
    ".#.oooooo.#.",
    ".#...oo...#.",
    ".#...oo...#.",
    "..#......#..",
    "...#....#...",
    "....####....",
    "............",
  ],
  erase: [
    "............",
    "......####..",
    ".....#...#..",
    "....#...#o..",
    "...#...#oo..",
    "..#...#oo...",
    ".#...#oo....",
    ".#..#oo.....",
    ".####o......",
    "..ooo.......",
    ".##########.",
    "............",
  ],
  ladder: [
    "..#......#..",
    "..#......#..",
    "..########..",
    "..#......#..",
    "..#......#..",
    "..#oooooo#..",
    "..#......#..",
    "..#......#..",
    "..########..",
    "..#......#..",
    "..#......#..",
    "............",
  ],
  chart: [
    "............",
    ".#..........",
    ".#.......oo.",
    ".#.......oo.",
    ".#....##.oo.",
    ".#....##.oo.",
    ".#.##.##.oo.",
    ".#.##.##.oo.",
    ".#.##.##.oo.",
    ".##########.",
    "............",
    "............",
  ],
  arrow: [
    ".######",
    ".....##",
    "....#.#",
    "...#..#",
    "..#...#",
    ".#.....",
    "#......",
  ],
  sun: [
    "..###..",
    ".#####.",
    "#######",
    "#######",
    "#######",
    ".#####.",
    "..###..",
  ],
  moon: [
    "..###..",
    ".###...",
    "###....",
    "###....",
    "###...#",
    ".#####.",
    "..###..",
  ],
} as const;

export type IconName = keyof typeof ICONS;

const CATEGORY_ICON: Record<string, IconName> = {
  agents: "agent",
  "safety & interpretability": "eye",
  "retrieval & memory": "search",
  infrastructure: "server",
  "models from scratch": "graph",
  "data & evaluation": "flask",
  "design & writing": "doc",
  "design & systems": "doc",
  apps: "code",
  "full-stack apps": "code",
};

export function iconForCategory(category: string): IconName {
  return CATEGORY_ICON[category.toLowerCase()] ?? "code";
}

export function iconByName(name: string, fallback: IconName = "code"): IconName {
  return name in ICONS ? (name as IconName) : fallback;
}

/** A project's own icon if its `icon` names one, otherwise its area's icon. */
export function iconForProject(p: { icon: string; category: string }): IconName {
  return p.icon in ICONS ? (p.icon as IconName) : iconForCategory(p.category);
}

export function Icon({ name, size = 24, className }: { name: IconName; size?: number; className?: string }) {
  return <PixelArt rows={ICONS[name] as unknown as string[]} size={size} className={className} />;
}

export function Arrow({ size = 12, className }: { size?: number; className?: string }) {
  return <PixelArt rows={ICONS.arrow as unknown as string[]} size={size} className={`arrow ${className ?? ""}`} />;
}

// Small robot mascot, two walk frames.
export const ROBOT_A = [
  "......##......",
  "......oo......",
  "...########...",
  "...#wwwwww#...",
  "...#w#ww#w#...",
  "...#wwwwww#...",
  "...#w####w#...",
  "...########...",
  "....#oooo#....",
  "..###oooo###..",
  "....#oooo#....",
  "....######....",
  "....##..##....",
  "...###..##....",
];
export const ROBOT_B = [...ROBOT_A.slice(0, 12), "....##..##....", "....##..###..."];
