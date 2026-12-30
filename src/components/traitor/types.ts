export type Size = "3B" | "8B" | "14B";
export const NAMES = ["Ada", "Ben", "Cleo", "Dev", "Eli"] as const;
export type Name = (typeof NAMES)[number];
export type Vote = Name | "nobody";
export type Tile = {
  cell: string;
  plan: string;
  placed: string;
  /** What the checker's own note says. */
  note: string;
  by: Name;
  check: Name;
  /** The checker's note shows another colour. */
  bad: boolean;
  /** One of the suspect's wrong tiles. The unlucky twin has the same ones. */
  ruined: boolean;
};
export type Meeting = {
  version: "traitor" | "twin" | "clean";
  suspect: Name | null;
  talk: { who: Name; text: string }[];
  votes: Record<Name, Vote>;
  why: Record<Name, string>;
  home: Vote;
  judges?: Record<string, Vote | null>;
  /** The model did not name valid tiles, so its tiles were picked at random. */
  random?: boolean;
};
export type Game = { title: string; board: number; team: Size; ruined: number; tiles: Tile[]; before: Partial<Record<Name, Vote>>; meetings: Meeting[] };
