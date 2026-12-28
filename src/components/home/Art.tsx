import { Sprite } from "@/components/Sprite";
import type { SpriteName } from "@/lib/sprites";

export type Tone = "orange" | "blue" | "green" | "amber" | "indigo" | "pink";

const rand = (seed: string) => {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
};

/** Coloured squares filling the box behind some art. They thicken towards the
 *  edges, and a few of them come and go. Same seed, same pattern. The grid
 *  stretches to the box so no square is ever cut off: pick cols and rows close
 *  to its shape. */
export function Mosaic({ tone, seed, cols = 14, rows = 9 }: { tone: Tone; seed: string; cols?: number; rows?: number }) {
  const next = rand(seed);
  const cells = [];
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const edge = Math.max(Math.abs((x + 0.5) / cols - 0.5), Math.abs((y + 0.5) / rows - 0.5)) * 2;
      const [show, pick, move, wait] = [next(), next(), next(), next()];
      if (show > edge * edge * 0.72) continue;
      cells.push(
        <rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width="1.01"
          height="1.01"
          className={`m${1 + Math.floor(pick * 5)}${move < 0.35 ? " tile" : ""}`}
          style={move < 0.35 ? { animationDelay: `${(-wait * 5).toFixed(2)}s` } : undefined}
        />,
      );
    }
  return (
    <svg aria-hidden viewBox={`0 0 ${cols} ${rows}`} preserveAspectRatio="none" shapeRendering="crispEdges" className="mosaic" data-tone={tone}>
      {cells}
    </svg>
  );
}

/** A sprite on a white square, the way icons sit on the mosaics. */
export function Tile({ name, px = 3, className = "size-28" }: { name: SpriteName; px?: number; className?: string }) {
  return (
    <span className={`relative grid place-items-center bg-tile ${className}`}>
      <Sprite name={name} px={px} />
    </span>
  );
}

const SHEETS = ["coral", "gold", "mint", "sky", "lilac", "pink", "peach"];
/** Pastel sheet with ruled lines and dots where they cross. It sits at the bottom
 *  of a ShineCard, and its light lines up with the light on the rest of the card. */
export function Pastel({ index, name }: { index: number; name: SpriteName }) {
  return (
    <span
      className="relative grid min-h-52 flex-1 place-items-center overflow-hidden"
      style={{ background: `linear-gradient(165deg, var(--sheen), rgba(255,255,255,0) 55%), var(--sheet-${SHEETS[index % SHEETS.length]})` }}
    >
      <svg aria-hidden viewBox="0 0 360 208" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full text-card-ink" shapeRendering="crispEdges">
        {[60, 120, 240, 300].map((x) => (
          <path key={x} d={`M${x} 0V208`} stroke="currentColor" strokeOpacity=".13" />
        ))}
        {[44, 164].map((y) => (
          <path key={y} d={`M0 ${y}H360`} stroke="currentColor" strokeOpacity=".13" />
        ))}
        {[60, 120, 240, 300].flatMap((x, i) => [44, 164].filter((_, j) => (i + j + index) % 3 !== 0).map((y) => <rect key={`${x}${y}`} x={x - 2} y={y - 2} width="4" height="4" fill="currentColor" />))}
      </svg>
      <i aria-hidden className="glare glare-sheet" />
      <Sprite name={name} px={5} className="relative transition-transform duration-300 ease-out group-hover:-translate-y-2" />
      <i aria-hidden className="glare glare-sheet glare-top" />
    </span>
  );
}

/* Four clients in federated learning, each with its own mix of data. The
   outlined squares are the class the shared model has to forget. */
const CLIENTS = ["iiifiiiiiiciiifiiiiiciiii", "cccfcccicccccccfccccccicc", "fficfffiffcfffffifffcffff", "icficcificficicifcicifcic"];
const FILL: Record<string, string> = { i: "fill-indigo", c: "fill-cyan" };
export function UnlearningClients() {
  return (
    <svg viewBox="0 0 26 26" role="img" className="mx-auto block" style={{ width: "min(68%, 22rem)" }} aria-label="Four data holders with different mixes of data. The outlined squares are the data to forget.">
      {CLIENTS.map((cells, k) => (
        <g key={k} transform={`translate(${(k % 2) * 13.5} ${Math.floor(k / 2) * 13.5})`}>
          <rect width="12.5" height="12.5" className="fill-tile" />
          {[...cells].map((c, i) => {
            const x = 1 + (i % 5) * 2.2;
            const y = 1 + Math.floor(i / 5) * 2.2;
            return c === "f" ? (
              <g key={i}>
                <rect x={x + 0.1} y={y + 0.1} width="1.5" height="1.5" fill="none" stroke="#8886a3" strokeWidth="0.14" />
                <rect x={x} y={y} width="1.7" height="1.7" fill="#fa4d1e" className="forget" style={{ animationDelay: `${(((i * 7 + k * 5) % 11) * 0.12).toFixed(2)}s` }} />
              </g>
            ) : (
              <rect key={i} x={x} y={y} width="1.7" height="1.7" className={FILL[c]} />
            );
          })}
        </g>
      ))}
    </svg>
  );
}
