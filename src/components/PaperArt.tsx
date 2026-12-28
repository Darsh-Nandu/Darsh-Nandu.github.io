import Link from "next/link";
import { SkyBlocks, at } from "@/components/SkyScene";
import { Sprite } from "@/components/Sprite";
import { Mosaic, type Tone } from "@/components/home/Art";
import { Ripple } from "@/components/home/Motion";
import { RefusalPreview, RefusalPreviewNote } from "@/components/research/RefusalPaper";
import type { SpriteName } from "@/lib/sprites";

/* How each paper looks: its icon and colours, and the picture beside it on the Research page. Moving scenes are laid out
   in units of --s (one pixel of the art), and the motion is in globals.css. */

/* A message gives its fact to the knowledge graph, has its style changed behind
   the wheel, and gets the same fact back. */
function SteerScene() {
  return (
    <>
      <span className="bob absolute" style={at(62, 47)}>
        <Sprite name="network" px="var(--s)" />
      </span>
      <span className="dsr-note absolute" style={at(14, 11)}>
        <Sprite name="note" px="var(--s)" />
        <span className="dsr-warm absolute inset-0">
          <Sprite name="noteWarm" px="var(--s)" />
        </span>
      </span>
      <span className="dsr-wheel absolute" style={at(52, 0, 2)}>
        <Sprite name="wheel" px="calc(var(--s) * 2)" />
      </span>
      <span className="dsr-fact absolute" style={at(28, 22, 4)}>
        <Sprite name="fact" px="var(--s)" />
      </span>
      <span className="absolute" style={at(141, 0)}>
        <Sprite name="laptop" px="calc(var(--s) * 2)" ms={5500} />
      </span>
    </>
  );
}

const PlainScene = () => (
  <span className="bob absolute" style={at(84, 12)}>
    <Sprite name="page" px="calc(var(--s) * 1.5)" />
  </span>
);

type Look = { icon: SpriteName; tone: Tone; sky: "blue" | "sun" | "lilac"; art: React.ReactNode; note?: React.ReactNode; chart?: boolean };
const scene = (what: React.ReactNode) => <div className="scene">{what}</div>;
const LOOKS: Record<string, Look> = {
  baruah2026refusal: {
    icon: "shield",
    tone: "orange",
    sky: "blue",
    art: <RefusalPreview />,
    note: <RefusalPreviewNote />,
    chart: true,
  },
  shrivastava2026kggated: {
    icon: "wheel",
    tone: "blue",
    sky: "sun",
    art: scene(<SteerScene />),
    note: <b>The fact waits in a graph while the tone is set, then goes back</b>,
  },
};
/** A new paper gets the plain look until it has a line above. */
export const paperLook = (key: string): Look => LOOKS[key] ?? { icon: "page", tone: "indigo", sky: "lilac", art: scene(<PlainScene />) };

/* [left %, top %, size of one pixel, seconds for one drift] */
type Cloud = [left: number, top: number, size: number, seconds: number];
const CLOUDS: Cloud[] = [
  [7, 12, 4, 26],
  [44, 25, 3, 34],
  [70, 8, 4, 30],
];
/* Over the short piles of a chart */
const HIGH: Cloud[] = [
  [38, 14, 3, 34],
  [84, 27, 3, 28],
];
export const Clouds = ({ at: spots = CLOUDS }: { at?: Cloud[] }) =>
  spots.map(([left, top, size, seconds]) => (
    <span key={left} aria-hidden className="panel-cloud absolute" style={{ left: `${left}%`, top: `${top}%`, animationDuration: `${seconds}s` }}>
      <Sprite name="cloud" px={size} />
    </span>
  ));

/** The picture beside a paper's summary. It repeats the title's link, so it is left out of the tab order. */
export function PaperPanel({ id, href }: { id: string; href: string }) {
  const { art, note, sky, tone, chart } = paperLook(id);
  return (
    <Link href={href} tabIndex={-1} aria-hidden className="paper-panel sky-hero pp relative block overflow-hidden" data-sky={sky} data-note={note ? "" : undefined} data-chart={chart || undefined}>
      <SkyBlocks />
      <Clouds at={chart ? HIGH : undefined} />
      <div className="paper-ground absolute inset-x-0">
        <Mosaic tone={tone} seed={id} cols={16} rows={3} />
      </div>
      {art}
      <Ripple strength={0.45} />
      {note && <span className="paper-note">{note}</span>}
    </Link>
  );
}
