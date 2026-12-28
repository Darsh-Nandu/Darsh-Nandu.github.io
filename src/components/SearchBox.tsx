"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { Sprite } from "@/components/Sprite";
import { Mosaic } from "@/components/home/Art";

export type SearchItem = { title: string; type: string; href: string; words?: string };

/** What stands in each column of the index, from left to right. */
const COLUMNS: { type: string; label: string }[][] = [
  [{ type: "page", label: "Pages" }],
  [
    { type: "publication", label: "Research" },
    { type: "app", label: "Apps" },
    { type: "project", label: "Projects" },
    { type: "post", label: "Blog" },
    { type: "ai notes", label: "AI notes" },
  ],
  [{ type: "experiment", label: "Experiments" }],
];
const IDEAS = ["safety", "agents", "GPU"];

/** 0 is the best match, -1 is none: the start of the title, a word in it,
 *  anywhere in it, then the start of a word in the rest. */
function rank(item: SearchItem, s: string) {
  const title = item.title.toLowerCase();
  if (title.startsWith(s)) return 0;
  if (title.includes(` ${s}`)) return 1;
  if (title.includes(s)) return 2;
  const rest = ` ${item.words ?? ""} ${item.type}`.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ");
  return rest.includes(` ${s}`) ? 3 : -1;
}

/** The title with the letters that were typed underlined. */
function Marked({ text, find }: { text: string; find: string }) {
  const at = find ? text.toLowerCase().indexOf(find) : -1;
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark>{text.slice(at, at + find.length)}</mark>
      {text.slice(at + find.length)}
    </>
  );
}

/** The elephant walks to the end of whatever is typed, and back when it is deleted. */
function Walker({ after }: { after: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLSpanElement>(null);
  const x = useRef<number | null>(null);
  useEffect(() => {
    const el = ref.current;
    const room = el?.parentElement;
    if (!el || !room || !ghost.current) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // The first time, it walks in from the left.
    let at = x.current ?? -el.offsetWidth * 1.5;
    let [goal, raf, last] = [at, 0, 0];
    const put = (to: number) => {
      at = x.current = to;
      el.style.transform = `translateX(${Math.round(to)}px)`;
    };
    const step = (now: number) => {
      const gap = goal - at;
      put(at + Math.sign(gap) * Math.min(Math.abs(gap), ((170 + Math.abs(gap) * 2.6) * Math.min(now - last, 50)) / 1000));
      last = now;
      if (gap) el.style.setProperty("--face", gap < 0 ? "-1" : "1");
      if (at !== goal) {
        el.dataset.walk = "";
        raf = requestAnimationFrame(step);
      } else {
        raf = 0;
        delete el.dataset.walk;
        el.style.setProperty("--face", "1");
      }
    };
    put(at);
    // Runs once at the start, and again if the window changes size.
    const ro = new ResizeObserver(() => {
      goal = Math.min((ghost.current?.offsetWidth ?? 0) + 22, room.clientWidth - el.offsetWidth);
      if (still) return put(goal);
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(step);
    });
    ro.observe(room);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [after]);
  return (
    <>
      <span ref={ghost} className="find-ghost">
        {after}
      </span>
      <div ref={ref} className="stroll find-walker">
        <div className="stroll-body">
          <span data-pose="idle">
            <Sprite name="elephantIdle" px="var(--e)" ms={3200} />
          </span>
          <span data-pose="walk">
            <Sprite name="elephantWalk" px="var(--e)" ms={520} />
          </span>
          <span data-pose="hello">
            <Sprite name="elephantHello" px="var(--e)" ms={700} />
          </span>
        </div>
      </div>
    </>
  );
}

/** Search opens under the top bar as an index of the whole site. Typing does not
 *  rearrange it: what matches stays, and the rest fades back. */
export function SearchBox({ items, leaving, onClose }: { items: SearchItem[]; leaving: boolean; onClose: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const id = useId();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string | null>(null);
  const [dot, setDot] = useState<{ x: number; y: number } | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const find = q.trim().toLowerCase();

  const columns = useMemo(() => COLUMNS.map((c) => c.map((g) => ({ ...g, items: items.filter((i) => i.type === g.type) })).filter((g) => g.items.length > 0)).filter((c) => c.length > 0), [items]);
  const inOrder = useMemo(() => columns.flat().flatMap((g) => g.items), [columns]);
  const hits = find ? inOrder.filter((i) => rank(i, find) >= 0) : inOrder;
  const isHit = (item: SearchItem) => !find || hits.includes(item);

  const type = (text: string) => {
    setQ(text);
    const s = text.trim().toLowerCase();
    const best = s ? inOrder.map((i) => ({ i, r: rank(i, s) })).filter((h) => h.r >= 0).sort((a, b) => a.r - b.r)[0] : undefined;
    setSel(best?.i.href ?? null);
    list.current?.scrollTo(0, 0);
  };

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const { style } = document.body;
    const old = [style.overflow, style.paddingRight];
    // Hiding the scrollbar would push the page sideways, so leave its space.
    style.paddingRight = `${window.innerWidth - document.documentElement.clientWidth}px`;
    style.overflow = "hidden";
    input.current?.focus();
    return () => {
      [style.overflow, style.paddingRight] = old;
      before?.focus({ preventScroll: true });
    };
  }, []);

  // The small square flies to the line that is picked.
  useLayoutEffect(() => {
    const el = list.current?.querySelector<HTMLElement>("[aria-selected=true]");
    const place = () => setDot(el ? { x: el.offsetLeft, y: el.offsetTop } : null);
    place();
    if (!el) return;
    el.scrollIntoView({ block: "nearest" });
    const ro = new ResizeObserver(place);
    ro.observe(document.body);
    return () => ro.disconnect();
  }, [sel, find]);

  const go = (href: string) => {
    onClose();
    const [path, hash] = href.split("#");
    const same = (path || "/").replace(/(.)\/$/, "$1") === pathname.replace(/(.)\/$/, "$1");
    const spot = same && hash ? document.getElementById(hash) : null;
    if (!spot) return router.push(href);
    // Already on that page: the address may not change, so scroll there ourselves.
    document.body.style.overflow = "";
    requestAnimationFrame(() => spot.scrollIntoView({ behavior: "smooth", block: "start" }));
    window.history.replaceState(null, "", href);
  };

  const step = (by: number) => {
    const at = hits.findIndex((i) => i.href === sel);
    setSel(hits[Math.max(0, Math.min(hits.length - 1, at < 0 && by < 0 ? 0 : at + by))]?.href ?? null);
  };
  /** The nearest line in the column to the left or right. */
  const across = (side: number) => {
    const all = [...(list.current?.querySelectorAll<HTMLElement>("[role=option]") ?? [])];
    const from = all.find((el) => el.ariaSelected === "true");
    if (!from) return step(1);
    const near = all.filter((el) => (el.offsetLeft - from.offsetLeft) * side > 40).sort((a, b) => Math.abs(a.offsetLeft - from.offsetLeft) - Math.abs(b.offsetLeft - from.offsetLeft) || Math.abs(a.offsetTop - from.offsetTop) - Math.abs(b.offsetTop - from.offsetTop))[0];
    if (near) setSel(near.dataset.href ?? null);
  };
  const onKey = (e: KeyboardEvent) => {
    const keys: Record<string, () => void> = {
      ArrowDown: () => step(1),
      ArrowUp: () => step(-1),
      // With nothing typed there is no text to move through, so these change column.
      ...(!q && { ArrowRight: () => across(1), ArrowLeft: () => across(-1) }),
      Enter: () => sel && go(sel),
      Escape: onClose,
      Tab: () => step(e.shiftKey ? -1 : 1),
    };
    const run = keys[e.key];
    if (!run) return;
    e.preventDefault();
    e.stopPropagation();
    run();
  };

  return (
    <div className="find" data-leaving={leaving || undefined} onClick={onClose}>
      <div className="find-sheet" role="dialog" aria-label="Search" onClick={(e) => e.stopPropagation()}
        // A click on the sheet must not take the cursor out of the field.
        onMouseDown={(e) => e.target !== input.current && e.preventDefault()}
        onKeyDown={onKey}
      >
        <div className="frame frame-pad find-field">
          <div className="find-room">
            <input
              ref={input}
              value={q}
              onChange={(e) => type(e.target.value)}
              role="combobox"
              aria-expanded="true"
              aria-controls={`${id}-list`}
              aria-activedescendant={sel ? `${id}-${sel}` : undefined}
              aria-label="Search the site"
              placeholder="Search"
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="go"
            />
            <Walker after={q || "Search"} />
          </div>
          <button type="button" onClick={onClose} tabIndex={-1}>
            Close
          </button>
        </div>
        <div aria-hidden className="find-ground">
          <div className="absolute inset-y-0 left-0 w-[max(100%,86rem)]">
            <Mosaic tone="orange" seed="search-ground" cols={96} rows={1} />
          </div>
        </div>

        <div className="find-scroll" ref={list}>
          <div id={`${id}-list`} role="listbox" aria-label="Everything on this site" className="frame find-index" data-none={hits.length === 0 || undefined}>
            {dot && <span aria-hidden className="find-dot" style={{ translate: `${dot.x}px ${dot.y}px` }} />}
            {columns.map((col) => (
              <div key={col[0].type} className="find-col">
                {col.map((g) => (
                  <div key={g.type} role="group" aria-label={g.label} className="find-group" data-off={!g.items.some(isHit) || undefined}>
                    <p aria-hidden>{g.label}</p>
                    {g.items.map((item) => (
                      <Link
                        key={item.href}
                        id={`${id}-${item.href}`}
                        href={item.href}
                        data-href={item.href}
                        role={isHit(item) ? "option" : undefined}
                        aria-hidden={!isHit(item) || undefined}
                        aria-selected={isHit(item) ? item.href === sel : undefined}
                        tabIndex={-1}
                        onMouseMove={() => isHit(item) && item.href !== sel && setSel(item.href)}
                        onClick={(e: MouseEvent) => {
                          if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                          e.preventDefault();
                          go(item.href);
                        }}
                      >
                        <span>
                          <Marked text={item.title} find={find} />
                        </span>
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
            ))}
            {hits.length === 0 && (
              <p className="find-none">
                <span>
                Nothing about &ldquo;{q.trim()}&rdquo; yet. Try{" "}
                {IDEAS.map((w, i) => (
                  <span key={w}>
                    {i > 0 && (i === IDEAS.length - 1 ? " or " : ", ")}
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={() => {
                        type(w);
                        input.current?.focus();
                      }}
                    >
                      {w}
                    </button>
                  </span>
                ))}
                .
                </span>
              </p>
            )}
          </div>
        </div>
        <span className="sr-only" role="status">
          {find ? `${hits.length} results` : ""}
        </span>
      </div>
    </div>
  );
}
