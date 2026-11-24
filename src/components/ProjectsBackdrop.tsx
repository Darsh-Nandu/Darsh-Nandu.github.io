import { Icon, type IconName } from "@/components/PixelArt";

/* Decoration for the projects page only: the areas I build in, drawn as
   chips on a circuit board with signals running between them. Purely
   visual, so everything here is hidden from assistive tech. */

const CHIPS: { x: number; y: number; icon: IconName; color: string; delay: number }[] = [
  { x: 70, y: 62, icon: "agent", color: "#f8b3eb", delay: 0 },
  { x: 250, y: 40, icon: "eye", color: "#f6d77c", delay: -0.6 },
  { x: 430, y: 74, icon: "search", color: "#ffc13a", delay: -1.2 },
  { x: 160, y: 176, icon: "server", color: "#ff9a3d", delay: -1.8 },
  { x: 340, y: 186, icon: "graph", color: "#b9a8ff", delay: -0.9 },
  { x: 480, y: 206, icon: "flask", color: "#6fdcdd", delay: -1.5 },
];

// Right-angle traces between chip centres.
const TRACES = [
  "M70,62 H160 V40 H250",
  "M250,40 H340 V74 H430",
  "M70,62 V176 H160",
  "M160,176 H250 V186 H340",
  "M250,40 V112 H340 V186",
  "M340,186 H410 V206 H480",
  "M430,74 V140 H520",
  "M0,120 H70 V62",
];
const JOINTS = [
  [160, 62], [160, 40], [340, 40], [340, 74], [70, 176], [250, 176], [250, 186], [250, 112], [340, 112], [410, 186], [410, 206], [430, 140], [70, 120],
];
const PULSES = [
  { path: 0, dur: 3.2, color: "var(--orange)", begin: 0 },
  { path: 1, dur: 3.6, color: "var(--cyan)", begin: -1 },
  { path: 3, dur: 3.4, color: "var(--indigo)", begin: -2 },
  { path: 4, dur: 4.2, color: "var(--orange)", begin: -0.5 },
  { path: 5, dur: 2.8, color: "var(--cyan)", begin: -1.6 },
  { path: 2, dur: 3, color: "var(--pink)", begin: -2.4 },
];

export function CircuitHeader() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {/* Stepped blocks in the corners */}
      <div className="absolute left-0 bottom-0 w-24 h-6 bg-tint" />
      <div className="absolute left-0 bottom-6 w-10 h-6 bg-tint" />
      <div className="absolute right-0 top-0 w-16 h-5 bg-tint-2" />

      {/* Circuit board */}
      <div className="hidden lg:block absolute right-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))] top-1/2 -translate-y-1/2 w-[520px] h-[250px]">
        <svg viewBox="0 0 520 250" className="absolute inset-0 w-full h-full overflow-visible" shapeRendering="crispEdges">
          {TRACES.map((d, i) => (
            <path key={i} id={`trace-${i}`} d={d} fill="none" stroke="color-mix(in srgb, var(--ink) 26%, transparent)" strokeWidth={2} />
          ))}
          {JOINTS.map(([x, y], i) => (
            <rect key={i} x={x - 3} y={y - 3} width={6} height={6} fill="var(--ink)" />
          ))}
          {PULSES.map((p, i) => (
            <rect key={i} className="pulse" x={-4} y={-4} width={8} height={8} fill={p.color}>
              <animateMotion dur={`${p.dur}s`} begin={`${p.begin}s`} repeatCount="indefinite" path={TRACES[p.path]} />
            </rect>
          ))}
        </svg>
        {CHIPS.map((c) => (
          <div key={c.icon} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: c.x, top: c.y }}>
            <div
              className="bob relative w-12 h-12 grid place-items-center border-2 border-[#11102b] text-[#11102b] shadow-[4px_4px_0_color-mix(in_srgb,var(--ink)_18%,transparent)]"
              style={{ background: c.color, animationDelay: `${c.delay}s`, ["--px-accent" as string]: "#11102b" }}
            >
              {/* chip legs */}
              <span className="absolute -left-[7px] top-2 w-[5px] h-[3px] bg-[#11102b]" />
              <span className="absolute -left-[7px] bottom-2 w-[5px] h-[3px] bg-[#11102b]" />
              <span className="absolute -right-[7px] top-2 w-[5px] h-[3px] bg-[#11102b]" />
              <span className="absolute -right-[7px] bottom-2 w-[5px] h-[3px] bg-[#11102b]" />
              <Icon name={c.icon} size={26} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const NODE_COLORS = ["var(--orange)", "var(--cyan)", "var(--indigo)", "var(--pink)", "var(--amber)"];

/* The board continues down the page: a signal bus in the right gutter and
   loose components in the left one. Only shown where the gutters exist. */
export function GutterTraces() {
  return (
    <div aria-hidden className="pointer-events-none hidden min-[1440px]:block absolute inset-0">
      {/* Right gutter: bus line with nodes and a travelling pulse */}
      <div className="absolute top-0 bottom-0 right-[calc((100vw-80rem)/4)] w-0.5 bg-[color-mix(in_srgb,var(--ink)_18%,transparent)]">
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} className="absolute -left-[5px] w-3 h-3 border-2 border-ink" style={{ top: `${6 + i * 11}%`, background: NODE_COLORS[i % NODE_COLORS.length] }}>
            <span className="absolute top-1/2 -translate-y-1/2 right-full w-5 h-0.5 bg-[color-mix(in_srgb,var(--ink)_18%,transparent)]" />
          </span>
        ))}
        <span className="pulse trace-pulse absolute -left-[3px] w-2 h-5 bg-orange" />
        <span className="pulse trace-pulse absolute -left-[3px] w-2 h-5 bg-cyan" style={{ animationDelay: "-4.5s" }} />
      </div>
      {/* Left gutter: loose parts */}
      <div className="absolute top-0 bottom-0 left-[calc((100vw-80rem)/4)] w-0">
        {Array.from({ length: 8 }, (_, i) => {
          const top = `${4 + i * 12.5}%`;
          const shift = [-14, 10, -4, 16, -10, 6, -16, 2][i];
          if (i % 3 === 0)
            return (
              <span key={i} className="absolute w-4 h-4" style={{ top, left: shift }}>
                <span className="absolute left-1.5 top-0 w-1 h-4" style={{ background: NODE_COLORS[i % 5] }} />
                <span className="absolute top-1.5 left-0 w-4 h-1" style={{ background: NODE_COLORS[i % 5] }} />
              </span>
            );
          if (i % 3 === 1) return <span key={i} className="absolute w-3 h-3 border-2 border-ink opacity-40" style={{ top, left: shift }} />;
          return <span key={i} className="absolute w-2.5 h-2.5 opacity-70" style={{ top, left: shift, background: NODE_COLORS[(i + 2) % 5] }} />;
        })}
      </div>
    </div>
  );
}
