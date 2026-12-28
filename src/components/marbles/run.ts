/* How the marbles move. Everything is in art pixels: x as in the painting, h up from the bottom of the picture. The
   numbers match Portfolio-saved/marble-machine/scene.mjs, which painted it. */
export const R = 3;
const G = 260;
const BX = 193;
const PITCH = 13;
const ROWS = 8;
const TOP = 138;
const FLOOR = 27;
const EXIT = BX - 60;
export const BINS = ROWS + 1;
export const COLOURS = 7;
/** The most a run can have before the bins get too full. */
export const MOST = 54;
const RUN = 48;
const STEP = 0.105;
const AWAY = 95;

type Point = [x: number, h: number];

/** The middle of the glass tube: down, once round, up, and over into the funnel. */
const TUBE: Point[] = (() => {
  const q: Point[] = [];
  const line = (x0: number, h0: number, x1: number, h1: number) => q.push([x0, h0], [x1, h1]);
  const arc = (cx: number, ch: number, r: number, from: number, to: number) => {
    const n = Math.max(6, Math.round((Math.abs(to - from) * r) / 2));
    for (let i = 0; i <= n; i++) {
      const a = (from + ((to - from) * i) / n) * Math.PI;
      q.push([cx + Math.cos(a) * r, ch + Math.sin(a) * r]);
    }
  };
  line(52, 200, 52, 72);
  arc(74, 72, 22, 1, 1.5);
  arc(85, 72, 22, -0.5, 1.5);
  arc(96, 72, 22, -0.5, 0);
  line(118, 72, 118, 152);
  arc(136, 152, 18, 1, 0.5);
  arc(BX - 12, 158, 12, 0.5, 0);
  line(BX, 158, BX, TOP + 5);
  return q;
})();

/** Where a marble in the tube is after each 1/120 of a second. It gains and loses speed with its height. */
const RIDE: Point[] = (() => {
  const out: Point[] = [];
  let left = 0;
  for (let i = 1; i < TUBE.length; i++) {
    const [[x0, h0], [x1, h1]] = [TUBE[i - 1], TUBE[i]];
    const long = Math.hypot(x1 - x0, h1 - h0);
    if (!long) continue;
    let at = left;
    while (at < long) {
      const h = h0 + ((h1 - h0) * at) / long;
      out.push([x0 + ((x1 - x0) * at) / long, h]);
      at += Math.sqrt(2 * G * Math.max(0, 204 - h) + 900) / 120;
    }
    left = at - long;
  }
  return out;
})();
const RIDE_TIME = RIDE.length / 120;

const slot = (bin: number, n: number): Point => [BX + (bin - ROWS / 2) * PITCH + (n % 2 ? 2.9 : -2.9), FLOOR + R + Math.floor(n / 2) * 6];
const rail = (x: number) => (x > EXIT ? 12 + (x - EXIT) * 0.035 : 12 + (x - EXIT) * 0.013) + R + 0.6;

type Marble = {
  colour: number;
  start: number;
  /** Right turns so far, after each row of pins. */
  turns: number[];
  bin: number;
  /** Its place in the bin, given when it falls in. */
  at?: Point;
  fell?: number;
  landed?: boolean;
  /** When it drops out of the bin at the end of a run. */
  out?: number;
  gone?: boolean;
};

export type Random = () => number;

/** The same numbers every time, for the still picture. */
export function seeded(seed: number): Random {
  let n = seed;
  return () => (n = (n * 48271) % 2147483647) / 2147483647;
}

export class MarbleRun {
  marbles: Marble[] = [];
  dropped = 0;
  private now = 0;
  private next = 0.3;
  private sent = 0;
  private target = RUN;
  private quick = 0;
  private counts = Array<number>(BINS).fill(0);
  private fullAt?: number;
  private random: Random;

  constructor(random: Random = Math.random) {
    this.random = random;
  }

  private marble(start: number): Marble {
    const turns: number[] = [];
    let right = 0;
    for (let r = 0; r < ROWS; r++) turns.push((right += this.random() < 0.5 ? 0 : 1));
    this.sent++;
    this.dropped++;
    return { colour: Math.floor(this.random() * COLOURS), start, turns, bin: right };
  }

  /** Puts marbles in their bins at once. */
  fill(n: number) {
    for (let i = 0; i < n; i++) {
      const m = this.marble(-99);
      m.at = slot(m.bin, this.counts[m.bin]++);
      m.landed = true;
      this.marbles.push(m);
    }
  }

  /** A handful more, quickly. If the bins are full, they are emptied first. */
  more(n: number) {
    this.quick += n;
    if (this.fullAt !== undefined) this.fullAt = Math.min(this.fullAt, this.now);
    else this.target = Math.min(MOST, this.target + n);
  }

  private empty() {
    // From left to right and from the bottom up, each as soon as there is room for it on the rail
    const full = this.marbles.filter((m) => m.at && m.out === undefined).sort((a, b) => a.at![0] - b.at![0] || a.at![1] - b.at![1]);
    let last = 0;
    for (const m of full) {
      const [x, h] = m.at!;
      const roll = (x - EXIT) / AWAY;
      const leave = Math.max(this.now + (h - FLOOR) * 0.012 + roll, last + 6.6 / AWAY);
      last = leave;
      m.out = leave - roll;
    }
    this.counts.fill(0);
    this.sent = 0;
    this.target = RUN;
    this.fullAt = undefined;
    this.next = this.now + 1.2;
  }

  /** Moves everything on, and gives each marble's place to `draw`. `edge` is the left edge of the window. */
  step(dt: number, edge: number, draw: (x: number, h: number, colour: number) => void) {
    this.now += dt;
    if (this.sent < this.target && this.now >= this.next) {
      this.marbles.push(this.marble(this.now));
      const quick = this.quick > 0;
      if (quick) this.quick--;
      this.next = this.now + (quick ? 0.085 : 0.15 + this.random() * 0.12);
    }
    let resting = 0;
    for (const m of this.marbles) {
      const p = this.place(m);
      if (m.landed && m.out === undefined) resting++;
      if (p[0] < edge - R) m.gone = true;
      else draw(p[0], p[1], m.colour);
    }
    if (this.marbles.some((m) => m.gone)) this.marbles = this.marbles.filter((m) => !m.gone);
    if (this.fullAt === undefined && resting >= this.target) this.fullAt = this.now + (this.quick > 0 ? 0.6 : 2.4);
    if (this.fullAt !== undefined && this.now >= this.fullAt) this.empty();
  }

  private place(m: Marble): Point {
    if (m.out !== undefined && this.now >= m.out) {
      const t = this.now - m.out;
      const [x0, h0] = m.at!;
      const x = x0 - AWAY * t;
      return [x, Math.max(rail(x), h0 - 420 * t * t)];
    }
    if (m.landed) return m.at!;
    let t = this.now - m.start;
    if (t < RIDE_TIME) return RIDE[Math.min(RIDE.length - 1, Math.floor(t * 120))];
    t -= RIDE_TIME;
    const row = Math.floor(t / STEP);
    if (row < ROWS) {
      // One hop: off the pin, over to one side, and down to the row below
      const k = t / STEP - row;
      const before = row ? m.turns[row - 1] : 0;
      const x0 = BX + (before - row / 2) * PITCH;
      const x1 = BX + (m.turns[row] - (row + 1) / 2) * PITCH;
      return [x0 + (x1 - x0) * k, TOP - row * 8 + 5 + 8 * (0.5 * k - 1.5 * k * k)];
    }
    m.at ??= slot(m.bin, this.counts[m.bin]++);
    const f = t - ROWS * STEP;
    const from = TOP - ROWS * 8 + 5;
    const h = from - 120 * f - 300 * f * f;
    const side = Math.min(1, f / 0.12);
    const x = BX + (m.bin - ROWS / 2) * PITCH;
    if (h > m.at[1]) return [x + (m.at[0] - x) * side, h];
    // One small bounce, then it stays
    m.fell ??= this.now;
    const b = (this.now - m.fell) / 0.16;
    if (b >= 1) m.landed = true;
    return [m.at[0], m.at[1] + (b < 1 ? Math.sin(b * Math.PI) * 2 : 0)];
  }
}
