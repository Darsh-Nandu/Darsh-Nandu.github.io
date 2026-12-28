const FRAMES = 30;
const MS = 780;

/** The pictures of one sweep as clip paths: where the old page is still there,
 *  and where the new one already is. Squares turn in a ring that grows from
 *  (x, y), each a little early or late. The gap between the two is the glow. */
function sweep(x: number, y: number) {
  const cell = Math.min(40, Math.max(16, Math.round(innerWidth / 64)));
  const cols = Math.ceil(innerWidth / cell);
  // Some spare rows, for phones whose address bar slides away.
  const rows = Math.ceil((innerHeight + 160) / cell);
  const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const turn = Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => (Math.hypot((c + 0.5) * cell - x, (r + 0.5) * cell - y) / far) * 0.83 + Math.random() * 0.1));
  const shape = (on: (t: number) => boolean) => {
    let d = "M0 0";
    turn.forEach((row, r) => {
      for (let c = 0; c < cols; c++) {
        if (!on(row[c])) continue;
        const start = c;
        while (c + 1 < cols && on(row[c + 1])) c++;
        // A hair of overlap, so no seams show between rows.
        d += `M${start * cell} ${r * cell}h${(c + 1 - start) * cell}v${cell + 0.5}h${(start - c - 1) * cell}z`;
      }
    });
    return { clipPath: `path("${d}")`, easing: "steps(1)" };
  };
  const at = Array.from({ length: FRAMES + 1 }, (_, k) => k / FRAMES);
  return { cell, before: at.map((now) => shape((t) => t > now)), after: at.map((now) => shape((t) => t + 0.07 <= now)) };
}

/** Switch between the light and dark theme, and remember the choice. The change
 *  spreads over the page from the button that was pressed, like a sunset. */
export function toggleTheme(from: Element) {
  const root = document.documentElement;
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  const change = () => {
    // Everything changes at once under the sweep, so nothing fades on its own.
    root.dataset.swap = "";
    root.dataset.theme = next;
    void document.body.offsetHeight;
    delete root.dataset.swap;
  };
  try {
    localStorage.setItem("theme", next);
  } catch {}
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return change();

  const box = from.getBoundingClientRect();
  const { cell, before, after } = sweep(box.x + box.width / 2, box.y + box.height / 2);
  root.style.setProperty("--cell", `${cell}px`);
  const show = document.startViewTransition(change);
  const plays: Animation[] = [];
  show.ready.then(
    () => {
      const play = (frames: Keyframe[], layer: string) => plays.push(root.animate(frames, { duration: MS, fill: "both", pseudoElement: `::view-transition-${layer}(root)` }));
      play(before, "old");
      play(after, "new");
    },
    // Switching again ends this sweep before it starts, which is fine.
    () => {},
  );

  // During a sweep the browser gives every click to the picture of the page, so
  // end the sweep and pass the click on to what is really there.
  const pass = (e: MouseEvent) => {
    if (e.target !== root) return;
    show.skipTransition();
    show.finished.then(() => document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("a, button")?.click());
  };
  window.addEventListener("click", pass);
  show.finished.then(() => {
    window.removeEventListener("click", pass);
    plays.forEach((p) => p.cancel());
  });
}
