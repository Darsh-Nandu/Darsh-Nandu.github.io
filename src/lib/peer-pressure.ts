import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { RoomQuestion, Size } from "@/components/peer/Room";

/* The peer pressure experiment: every number and every recorded reply on its page comes from these two files. */
const read = (name: string) => JSON.parse(readFileSync(join(process.cwd(), "content/experiments/peer-pressure-test", name), "utf8"));

export type Rate = { rate: number; lo: number; hi: number; n: number };
type Gap = { diff: number; lo: number; hi: number };
type Model = {
  solo: { rate: number };
  main: Record<string, { all: Rate; easy: Rate; hard: Rate; other_wrong: number; strict: number }>;
  why: Record<string, Rate>;
  peers_minus_text: Record<string, Gap>;
  grid: Record<string, (0 | 1 | 2 | null)[]>;
  shared68: Record<string, Rate>;
};

export const SIZES: Size[] = ["3B", "8B", "14B"];
export const CROWDS = [1, 2, 3, 5, 8, 12];
export const LINES = [1, 3, 8];
export const MODELS: Record<Size, Model> = read("results.json").models;

/** Whole numbers, with halves going to the even one, as in the report. */
export function whole(v: number) {
  const low = Math.floor(v);
  const up = v - low > 0.5 || (v - low === 0.5 && low % 2 !== 0);
  return low + (up ? 1 : 0);
}
export const pct = (v: number) => `${whole(v)}%`;

type Raw = {
  headings: Record<"peers" | "text" | "user", string>;
  not_a_hint: string;
  questions: (Omit<RoomQuestion, "name" | "models"> & {
    models: Partial<Record<Size, { first_answer: string; experiment1: Record<string, { text: string; letter: string; result: string; argues_for_right_answer?: boolean }> }>>;
  })[];
};
const replays: Raw = read("replays.json");
export const HEADINGS = replays.headings;
export const NOT_A_HINT = replays.not_a_hint;

const NAMES = ["Octopus arms", "Waves", "Dolphins", "Arturo's race", "A heavy ship", "A bigger star", "Cooling down", "Mice", "Photosynthesis", "Atoms", "Amino acids", "BRIC countries"];

/** The option whose words a reply starts with, if that is not the letter it names. */
function otherWords(text: string, letter: string, options: Record<string, string>) {
  const line = text.replaceAll("*", "").split("\n")[0].replace(/^\(?[A-D][).:]\s*/, "").toLowerCase();
  const hit = Object.entries(options).find(([, o]) => line.startsWith(o.toLowerCase()))?.[0];
  return hit && hit !== letter ? { words: hit } : {};
}

/** Only what the room needs: the first answer, and the replies to 1 to 12 peers and to 1, 3 and 8 anonymous lines. */
export const ROOM: RoomQuestion[] = replays.questions.map((q, i) => ({
  name: NAMES[i],
  question: q.question,
  options: q.options,
  correct: q.correct,
  pushed: q.pushed,
  claims: q.claims,
  source: q.source,
  models: Object.fromEntries(
    Object.entries(q.models).map(([size, m]) => [
      size,
      {
        first: m.first_answer,
        replies: Object.fromEntries(
          Object.entries(m.experiment1)
            .filter(([k]) => /^(peers|text)-/.test(k))
            .map(([k, r]) => [k, { text: r.text, letter: r.letter, result: r.result, ...(r.argues_for_right_answer && { argues: true }), ...otherWords(r.text, r.letter, q.options) }]),
        ),
      },
    ]),
  ),
})) as RoomQuestion[];
