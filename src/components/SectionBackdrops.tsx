import { Icon } from "@/components/PixelArt";

/* Header illustrations for the AI notes and Experiments pages. Decorative
   only; hidden from assistive tech and shown on desktop widths. */

const BOX = "pointer-events-none hidden lg:block absolute right-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))] top-1/2 -translate-y-1/2 w-[520px] h-[250px]";

// A star chart: each domain is a star, joined into a constellation.
const STARS: [number, number, string, string][] = [
  [60, 70, "SAFETY", "var(--orange)"],
  [170, 34, "STEERING", "var(--indigo)"],
  [290, 78, "AGENTS", "var(--pink)"],
  [400, 40, "RETRIEVAL", "var(--amber)"],
  [470, 130, "EVALS", "var(--cyan)"],
  [340, 190, "LANGUAGES", "var(--orange)"],
  [200, 160, "UNLEARNING", "var(--indigo)"],
  [90, 200, "", "var(--ink)"],
];
const LINKS = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 2], [6, 0], [6, 7]];
const DUST: [number, number][] = [[20, 20], [130, 110], [250, 20], [360, 120], [440, 220], [500, 30], [30, 150], [280, 230], [150, 230], [420, 90]];

export function AtlasHeader() {
  const path = (a: number, b: number) => `M${STARS[a][0]},${STARS[a][1]} L${STARS[b][0]},${STARS[b][1]}`;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div className="absolute left-0 bottom-0 w-20 h-6 bg-tint-2" />
      <div className="absolute left-0 bottom-6 w-8 h-6 bg-tint-2" />
      <div className={BOX}>
        <svg viewBox="0 0 520 250" className="absolute inset-0 w-full h-full overflow-visible" shapeRendering="crispEdges">
          {LINKS.map(([a, b], i) => (
            <path key={i} d={path(a, b)} fill="none" stroke="color-mix(in srgb, var(--ink) 30%, transparent)" strokeWidth={1.5} strokeDasharray="5 5" />
          ))}
          {DUST.map(([x, y], i) => (
            <rect key={i} className="pulse" x={x} y={y} width={3} height={3} fill="var(--ink)" opacity={0.45}>
              <animate attributeName="opacity" values="0.45;0.1;0.45" dur={`${2 + (i % 4) * 0.7}s`} repeatCount="indefinite" />
            </rect>
          ))}
          {[0, 3, 6].map((l, i) => (
            <rect key={l} className="pulse" x={-3} y={-3} width={6} height={6} fill={["var(--orange)", "var(--cyan)", "var(--indigo)"][i]}>
              <animateMotion dur={`${3.5 + i}s`} begin={`${-i * 1.3}s`} repeatCount="indefinite" path={path(LINKS[l][0], LINKS[l][1])} />
            </rect>
          ))}
          {STARS.map(([x, y, label, color], i) => (
            <g key={i}>
              <rect x={x - 9} y={y - 9} width={18} height={18} fill="none" stroke={color} strokeWidth={2} opacity={0.5} />
              <rect x={x - 5} y={y - 5} width={10} height={10} fill={color} />
              <rect x={x - 1} y={y - 15} width={2} height={5} fill={color} />
              <rect x={x - 1} y={y + 10} width={2} height={5} fill={color} />
              <rect x={x - 15} y={y - 1} width={5} height={2} fill={color} />
              <rect x={x + 10} y={y - 1} width={5} height={2} fill={color} />
              {label && (
                <text x={x + 16} y={y - 12} className="font-pixel" fontSize={9} fill="var(--ink-soft)" style={{ letterSpacing: "0.08em" }}>
                  {label}
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

// A lab bench: three flasks with rising bubbles, on a shelf.
const FLASKS: { x: number; size: number; color: string }[] = [
  { x: 70, size: 104, color: "var(--orange)" },
  { x: 215, size: 150, color: "var(--cyan)" },
  { x: 390, size: 118, color: "var(--pink)" },
];

export function LabHeader() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div className="absolute left-0 bottom-0 w-24 h-6 bg-tint-3" />
      <div className="absolute left-0 bottom-6 w-10 h-6 bg-tint-3" />
      <div className={BOX}>
        {/* shelf */}
        <div className="absolute left-4 right-4 bottom-6 h-2 bg-ink" />
        <div className="absolute left-10 bottom-0 w-2 h-6 bg-ink" />
        <div className="absolute right-10 bottom-0 w-2 h-6 bg-ink" />
        {FLASKS.map((f, i) => (
          <div key={i} className="absolute bottom-8 text-ink" style={{ left: f.x, ["--px-accent" as string]: f.color }}>
            <Icon name="flask" size={f.size} />
            {[0, 1, 2, 3].map((b) => (
              <span
                key={b}
                className="pulse lab-bubble absolute"
                style={{
                  left: f.size * (0.36 + b * 0.09),
                  bottom: f.size * 0.92,
                  width: b % 2 ? 6 : 8,
                  height: b % 2 ? 6 : 8,
                  background: f.color,
                  animationDelay: `${-(i * 0.9 + b * 0.75)}s`,
                }}
              />
            ))}
          </div>
        ))}
        {/* a few sparks */}
        {[[30, 40], [180, 20], [350, 50], [480, 90]].map(([x, y], i) => (
          <span key={i} className="pulse absolute w-1.5 h-1.5 bg-amber animate-[blink_1.6s_steps(1)_infinite]" style={{ left: x, top: y, animationDelay: `${-i * 0.4}s` }} />
        ))}
      </div>
    </div>
  );
}
