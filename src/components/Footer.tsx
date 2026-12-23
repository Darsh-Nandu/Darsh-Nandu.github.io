import { isHidden } from "@/lib/sections";
import Link from "next/link";
import { PixelArt, ROBOT_A, ROBOT_B } from "@/components/PixelArt";
import type { Profile } from "@/lib/schemas";

/* The whole footer is one pixel landscape: a banded sky behind the links,
   and a ground scene at the bottom with a sun, clouds, a bird, a tree,
   flowers, grass and a robot on a walk. Colours come from --sky-* variables,
   so in dark mode the same scene becomes night (sun sets, moon rises, stars
   come out). See "Footer sky" in globals.css. */

const BAND_WEIGHTS = [5, 2, 2, 2, 2, 2, 3];

const SUN = [
  ".....######.....",
  "...##########...",
  "..############..",
  ".##############.",
  ".##############.",
  "################",
  "################",
  "################",
];
const MOON = [
  "....####....",
  "..######....",
  ".#####......",
  ".####.......",
  "####........",
  "####........",
  "####........",
  "####.......#",
  ".####.....##",
  ".##########.",
  "..########..",
  "....####....",
];
const CLOUD = [
  "....######......",
  "..##########....",
  ".############.##",
  "################",
  "################",
  ".##############.",
];
const TUFT = ["#..#..#", ".#.#.#.", ".#####.", "#######"];
const TULIP = [".p.p.p.", ".ppppp.", ".ppppp.", "..ppp..", "...g...", ".g.g...", "..gg.g.", "...gg..", "...g...", "...g..."];
const DAISY = ["..o.o..", ".ooooo.", "oo###oo", ".ooooo.", "..o.o..", "...g...", "...g.g.", ".g.gg..", "..gg...", "...g..."];
const TREE = [
  "....gggg....",
  "..gggggggg..",
  ".gggggggggg.",
  "gggggggggggg",
  "gggggggggggg",
  ".gggggggggg.",
  "..gggggggg..",
  "....g##g....",
  ".....##.....",
  ".....##.....",
  ".....##.....",
  ".....##.....",
  "....####....",
];
const BIRD_A = ["#.....#", ".#...#.", "..###.."];
const BIRD_B = [".......", "..###..", "##...##"];

// [left %, top %, size px] across the whole footer
const STARS = [
  [4, 8, 4], [11, 30, 3], [19, 14, 3], [27, 44, 4], [34, 6, 3], [41, 58, 3], [49, 20, 3],
  [56, 10, 4], [63, 48, 3], [70, 26, 3], [77, 8, 4], [84, 38, 3], [91, 16, 3], [96, 52, 4],
];
// [left %, top px, width px, drift seconds]
const CLOUDS = [
  [8, 10, 96, 70],
  [46, 44, 64, 95],
  [74, 4, 120, 80],
];

export function Footer({ profile }: { profile: Profile | null }) {
  const links = profile?.links;
  const cols = [
    {
      title: "Site",
      items: [
        { label: "Papers", href: "/papers" },
        { label: "Projects", href: "/projects" },
        { label: "AI notes", href: "/ai" },
        { label: "Experiments", href: "/experiments" },
        { label: "Blog", href: "/blog" },
        { label: "About", href: "/#about" },
      ].filter((l) => !isHidden(l.href)),
    },
    {
      title: "Elsewhere",
      items: [
        links?.github && { label: "GitHub", href: links.github },
        links?.scholar && { label: "Scholar", href: links.scholar },
        links?.linkedin && { label: "LinkedIn", href: links.linkedin },
        ...(links?.others ?? []),
      ].filter(Boolean) as { label: string; href: string }[],
    },
    {
      title: "Feeds",
      items: [
        { label: "RSS", href: "/rss.xml" },
        links?.cv && { label: "CV", href: links.cv },
      ].filter(Boolean) as { label: string; href: string }[],
    },
  ];

  return (
    <footer className="relative mt-24">
      {/* The page dissolves into the sky in three thin steps */}
      <div aria-hidden>
        {[25, 50, 75].map((p) => (
          <div key={p} className="sky-band h-2.5" style={{ background: `color-mix(in srgb, var(--sky-0) ${p}%, var(--paper))` }} />
        ))}
      </div>

      <div className="sky relative overflow-hidden">
        {/* Sky: bands and stars behind everything */}
        <div aria-hidden className="absolute inset-0 flex flex-col">
          {BAND_WEIGHTS.map((w, i) => (
            <div key={i} className="sky-band" style={{ background: `var(--sky-${i})`, flexGrow: w }} />
          ))}
        </div>
        <div aria-hidden className="absolute inset-0">
          {STARS.map(([l, t, s], i) => (
            <span
              key={i}
              className="sky-star absolute bg-[#f6f3ea]"
              style={{ left: `${l}%`, top: `${t}%`, width: s, height: s, animationDelay: `${-(i % 5) * 0.7}s` }}
            />
          ))}
        </div>

        {/* Links */}
        <div className="wrap relative z-10 pt-14 pb-8 grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <p className="font-display font-bold text-3xl leading-none">darsh nandu</p>
            <p className="mt-3 text-sm max-w-xs opacity-80">{profile?.tagline}</p>
          </div>
          {cols.map((c) => (
            <div key={c.title}>
              <p className="label opacity-70 mb-3">{c.title}</p>
              <ul className="space-y-1.5 text-sm">
                {c.items.map((i) => (
                  <li key={i.label}>
                    {i.href.startsWith("/") && !/\.\w+$/.test(i.href) ? (
                      <Link href={i.href} className="hover:underline underline-offset-4 decoration-2">
                        {i.label}
                      </Link>
                    ) : (
                      <a href={i.href} target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-4 decoration-2">
                        {i.label} ↗
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Ground scene */}
        <div aria-hidden className="relative h-60 overflow-hidden">
          {CLOUDS.map(([l, t, w, d], i) => (
            <div key={i} className="sky-cloud absolute" style={{ left: `${l}%`, top: t, animationDuration: `${d}s`, animationDelay: `${-i * 17}s` }}>
              <PixelArt rows={CLOUD} size={(w * 6) / 16} />
            </div>
          ))}

          <div className="sky-bird absolute top-6 left-0">
            <div className="relative w-[28px] h-[12px]">
              <PixelArt rows={BIRD_A} size={12} className="absolute inset-0 sprite-a" />
              <PixelArt rows={BIRD_B} size={12} className="absolute inset-0 sprite-b" />
            </div>
          </div>

          {/* Moon: waits below the horizon by day, rises at night */}
          <div className="sky-moon absolute left-1/2 bottom-24 text-[#f4f1e8]">
            <PixelArt size={84} rows={MOON} />
          </div>
          {/* Sun with a stepped glow; sinks behind the grass at night */}
          <div className="sky-sun absolute left-1/2 bottom-6">
            <div className="relative text-[#fff6d6]">
              <PixelArt size={170} rows={SUN} className="absolute left-1/2 bottom-0 -translate-x-1/2 opacity-25" />
              <PixelArt size={136} rows={SUN} className="absolute left-1/2 bottom-0 -translate-x-1/2 opacity-45" />
              <PixelArt size={104} rows={SUN} className="relative block" />
            </div>
          </div>

          {/* Plants */}
          <div className="sky-flora absolute inset-x-0 bottom-6 h-24">
            <PixelArt rows={TREE} size={78} className="absolute bottom-0 right-[9%] text-[#6b3a1e]" />
            <PixelArt rows={TREE} size={52} className="absolute bottom-0 right-[15%] text-[#6b3a1e]" />
            <PixelArt rows={TULIP} size={44} className="absolute bottom-0 left-[14%]" />
            <span className="absolute bottom-0 left-[31%]" style={{ ["--px-accent" as string]: "#ffd23f" }}>
              <PixelArt rows={DAISY} size={44} className="block text-[#7a4a1c]" />
            </span>
            <PixelArt rows={TULIP} size={34} className="absolute bottom-0 right-[27%]" />
            {[6, 22, 39, 61, 70, 88].map((l, i) => (
              <PixelArt key={l} rows={TUFT} size={i % 2 ? 16 : 22} className="absolute bottom-0 text-[#2e9e4f]" style={{ left: `${l}%` }} />
            ))}
          </div>

          <div className="sky-robot absolute bottom-6 left-0 sprite-walk">
            <div className="relative w-[42px] h-[42px]">
              <PixelArt rows={ROBOT_A} size={42} className="absolute inset-0 sprite-a" />
              <PixelArt rows={ROBOT_B} size={42} className="absolute inset-0 sprite-b" />
            </div>
          </div>

          {/* Grass, then soil with stones */}
          <div className="sky-flora absolute inset-x-0 bottom-0">
            <div className="h-3" style={{ background: "repeating-linear-gradient(90deg,#2e9e4f 0 6px,#3fbf62 6px 12px)" }} />
            <div className="h-1.5" style={{ background: "repeating-linear-gradient(90deg,#237a3d 0 6px,#2e9e4f 6px 18px)" }} />
            <div
              className="h-[18px]"
              style={{
                backgroundColor: "#6b3a1e",
                backgroundImage:
                  "repeating-linear-gradient(90deg,#84502c 0 6px,transparent 6px 24px),repeating-linear-gradient(90deg,transparent 0 12px,#52290f 12px 18px,transparent 18px 42px)",
                backgroundSize: "24px 6px, 42px 6px",
                backgroundPosition: "0 0, 0 6px",
                backgroundRepeat: "repeat",
              }}
            />
          </div>
        </div>
      </div>

      <p className="relative bg-[#11102b] text-[#f6f3ea] label text-center py-3">
        © {new Date().getFullYear()} {profile?.name ?? "Darsh Nandu"} · built pixel by pixel
      </p>
    </footer>
  );
}
