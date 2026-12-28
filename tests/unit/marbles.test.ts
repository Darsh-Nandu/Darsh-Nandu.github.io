import { describe, expect, it } from "vitest";
import { BINS, MOST, MarbleRun, R, seeded } from "@/components/marbles/run";

/** Runs the machine for a while and looks at every frame. */
function watch(run: MarbleRun, seconds: number, look: (marbles: [number, number, number][], t: number) => void) {
  for (let t = 0; t < seconds; t += 1 / 60) {
    const seen: [number, number, number][] = [];
    run.step(1 / 60, -400, (x, h, k) => seen.push([x, h, k]));
    look(seen, t);
  }
}

describe("marble machine", () => {
  it("goes left or right by chance, so the pile is a bell curve", () => {
    const run = new MarbleRun(seeded(5));
    run.fill(20000);
    const bins = Array<number>(BINS).fill(0);
    run.marbles.forEach((m) => bins[m.bin]++);
    [1, 8, 28, 56, 70, 56, 28, 8, 1].forEach((ways, i) => expect(bins[i] / 20000).toBeCloseTo(ways / 256, 1.7));
  });

  it("keeps going, and never has more marbles than fit", () => {
    const run = new MarbleRun(seeded(3));
    run.fill(14);
    let most = 0;
    let lost = 0;
    watch(run, 120, (seen, t) => {
      if (Math.abs(t - 20) < 0.01 || Math.abs(t - 41) < 0.01) run.more(14);
      most = Math.max(most, seen.length);
      lost += seen.filter(([x, h]) => !(Number.isFinite(x) && h > 5 && h < 210)).length;
    });
    expect(lost).toBe(0);
    expect(run.dropped).toBeGreaterThan(200);
    expect(most).toBeLessThanOrEqual(MOST * 2);
  });

  it("sends them away one behind the other", () => {
    const run = new MarbleRun(seeded(8));
    run.fill(48);
    let closest = Infinity;
    watch(run, 14, (seen) => {
      const rail = seen.filter(([x, h]) => x < 130 && h < 20).map(([x]) => x).sort((a, b) => a - b);
      for (let i = 1; i < rail.length; i++) closest = Math.min(closest, rail[i] - rail[i - 1]);
    });
    expect(closest).toBeGreaterThan(2 * R);
  });
});
