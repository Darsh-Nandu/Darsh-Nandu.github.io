import type { SpriteName } from "@/lib/sprites";

/** The picture and the card colour (a --card-* token) for one experiment. */
type Look = { icon: SpriteName; card: "sun" | "gold" | "leaf" | "sky" | "lilac" | "pink" | "orange" };

const LOOKS: Record<string, Look> = {};

/** Anything new gets a flask until it has a line above. */
export const experimentLook = (slug: string): Look => LOOKS[slug] ?? { icon: "flask", card: "sky" };
