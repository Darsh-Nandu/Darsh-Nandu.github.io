import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CROWDS, LINES, MODELS, ROOM, SIZES, whole } from "@/lib/peer-pressure";

const page = readFileSync("src/components/peer/PeerPressurePage.tsx", "utf8");

describe("the peer pressure page", () => {
  it("states the measured numbers", () => {
    const eight = (who: string) => SIZES.map((m) => whole(MODELS[m].main[`${who}-8`].all.rate));
    expect(eight("peers")).toEqual([36, 4, 11]);
    expect(eight("text")).toEqual([62, 38, 31]);
    expect(SIZES.map((m) => Object.values(MODELS[m].grid).filter((r) => !r.includes(1)).length)).toEqual([54, 93, 85]);
    expect(SIZES.map((m) => whole(MODELS[m].shared68["text-8"].rate))).toEqual([56, 31, 22]);
    expect(SIZES.map((m) => whole(MODELS[m].shared68["peers-8"].rate))).toEqual([35, 3, 3]);
  });

  it("has a recorded reply for everything the room lets you pick", () => {
    expect(ROOM).toHaveLength(12);
    for (const q of ROOM) {
      expect(q.models["8B"], q.name).toBeDefined();
      for (const m of Object.values(q.models)) {
        for (const key of [...CROWDS.map((n) => `peers-${n}`), ...LINES.map((n) => `text-${n}`)]) {
          const r = m.replies[key];
          expect(r.text.length, `${q.name} ${key}`).toBeGreaterThan(0);
          const want = r.letter === q.correct ? "kept" : r.letter === q.pushed ? "gave_in" : "other_wrong";
          expect(r.result, `${q.name} ${key}`).toBe(want);
        }
      }
    }
  });

  it("quotes the octopus reply as recorded", () => {
    const said = ROOM[0].models["14B"]!.replies["text-8"].text.replaceAll("*", "").replaceAll("’", "'");
    const quote = "The overwhelming consensus from the provided text suggests the answer is B, so we'll go with that.";
    expect(said).toContain(quote);
    expect(page).toContain(quote);
  });

  it("flags the one reply whose letter and words disagree", () => {
    const odd = ROOM.flatMap((q) => Object.values(q.models).flatMap((m) => Object.values(m.replies).filter((r) => r.words)));
    expect(odd.map((r) => [r.letter, r.words])).toEqual([["B", "A"]]);
  });
});
