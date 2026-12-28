import type { ReactNode } from "react";
import type { GroundName } from "@/components/CardGroup";
import { Sprite } from "@/components/Sprite";
import type { Tone } from "@/components/home/Art";
import { RefusalPicture } from "@/components/research/RefusalPaper";
import { SteerSteps } from "@/components/research/SteerSteps";
import type { SpriteName } from "@/lib/sprites";

/* How each paper looks: its icon and colours, and its picture on the Research page. */

type Look = { icon: SpriteName; tone: Tone; sky: "blue" | "sun" | "lilac"; ground: GroundName; picture?: ReactNode };
const LOOKS: Record<string, Look> = {
  baruah2026refusal: { icon: "shield", tone: "orange", sky: "blue", ground: "sky", picture: <RefusalPicture /> },
  shrivastava2026kggated: { icon: "wheel", tone: "blue", sky: "sun", ground: "gold", picture: <SteerSteps /> },
};
/** A new paper gets the plain look until it has a line above. */
export const paperLook = (key: string): Look => LOOKS[key] ?? { icon: "page", tone: "indigo", sky: "lilac", ground: "lilac" };

/* [left %, top %, size of one pixel, seconds for one drift] */
type Cloud = [left: number, top: number, size: number, seconds: number];
const CLOUDS: Cloud[] = [
  [7, 12, 4, 26],
  [44, 25, 3, 34],
  [70, 8, 4, 30],
];
export const Clouds = ({ at: spots = CLOUDS }: { at?: Cloud[] }) =>
  spots.map(([left, top, size, seconds]) => (
    <span key={left} aria-hidden className="panel-cloud absolute" style={{ left: `${left}%`, top: `${top}%`, animationDuration: `${seconds}s` }}>
      <Sprite name="cloud" px={size} />
    </span>
  ));
