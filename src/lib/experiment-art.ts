import type { GroundName } from "@/components/CardGroup";
import type { SpriteName } from "@/lib/sprites";

/** The picture and its background colour for one experiment. */
type Look = { icon: SpriteName; ground: GroundName };

const LOOKS: Record<string, Look> = {};

/** Anything new gets a flask until it has a line above. */
export const experimentLook = (slug: string): Look => LOOKS[slug] ?? { icon: "flask", ground: "sky" };
