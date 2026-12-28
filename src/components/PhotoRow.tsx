"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

export type Photo = { src: string; alt: string };

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
// the same curve mirrored: played in reverse, closing also ends softly
const EASE_BACK = "cubic-bezier(0.64, 0, 0.78, 0)";
const CLEAR = "rgba(10, 9, 24, 0)";
const DARK = "rgb(10, 9, 24)";

/** Transform that makes the enlarged image sit exactly over its thumbnail. */
function overThumb(img: HTMLElement, thumb: HTMLElement) {
  const a = thumb.getBoundingClientRect();
  const b = img.getBoundingClientRect();
  const x = a.left + a.width / 2 - (b.left + b.width / 2);
  const y = a.top + a.height / 2 - (b.top + b.height / 2);
  return `translate(${x}px, ${y}px) scale(${a.width / b.width})`;
}

/* A picture that grows out of its place to the middle of the screen. The modal
   <dialog> makes the rest of the page inert; scrolling and the site's own
   shortcuts are held until it closes. */
export function usePhoto(first: Photo) {
  const dialog = useRef<HTMLDialogElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const extras = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLElement | null>(null);
  const busy = useRef(false);
  const unlock = useRef<(() => void) | null>(null);
  const [shown, setShown] = useState<Photo>(first);

  useEffect(() => () => unlock.current?.(), []);

  function lock() {
    const root = document.documentElement;
    const before = { overflow: root.style.overflow, pad: document.body.style.paddingRight };
    const bar = window.innerWidth - root.clientWidth;
    root.style.overflow = "hidden";
    if (bar > 0) document.body.style.paddingRight = `${bar}px`;
    // runs before the page's own key handlers, such as Ctrl K for search
    const onKey = (e: KeyboardEvent) => {
      if (["Escape", "Tab", "Enter", " "].includes(e.key)) return;
      e.stopImmediatePropagation();
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") e.preventDefault();
    };
    window.addEventListener("keydown", onKey, true);
    unlock.current = () => {
      root.style.overflow = before.overflow;
      document.body.style.paddingRight = before.pad;
      window.removeEventListener("keydown", onKey, true);
      unlock.current = null;
    };
  }

  function play(direction: "normal" | "reverse") {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const opening = direction === "normal";
    const timing: KeyframeAnimationOptions = {
      duration: still ? 0 : opening ? 420 : 340,
      easing: opening ? EASE : EASE_BACK,
      direction,
      fill: "both",
    };
    return [
      dialog.current!.animate([{ backgroundColor: CLEAR }, { backgroundColor: DARK }], timing),
      image.current!.animate([{ transform: overThumb(image.current!, thumb.current!) }, { transform: "none" }], timing),
      extras.current!.animate([{ opacity: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 1 }], timing),
    ];
  }

  async function show(photo: Photo, from: HTMLElement) {
    if (busy.current || dialog.current?.open) return;
    busy.current = true;
    thumb.current = from;
    flushSync(() => setShown(photo));
    await image.current?.decode().catch(() => {});
    if (!dialog.current) return;
    lock();
    dialog.current.showModal();
    const running = play("normal");
    await Promise.allSettled(running.map((a) => a.finished));
    running.forEach((a) => a.cancel());
    busy.current = false;
  }

  async function hide() {
    if (busy.current || !dialog.current?.open) return;
    busy.current = true;
    const running = play("reverse");
    await Promise.allSettled(running.map((a) => a.finished));
    dialog.current?.close();
    running.forEach((a) => a.cancel());
    busy.current = false;
  }

  const viewer = (
    <dialog
      ref={dialog}
      aria-label={shown.alt}
      onClick={hide}
      onCancel={(e) => {
        e.preventDefault();
        hide();
      }}
      onClose={() => unlock.current?.()}
      className="m-0 h-dvh max-h-none w-screen max-w-none cursor-zoom-out flex-col items-center justify-center overflow-hidden p-0 open:flex backdrop:bg-transparent"
      style={{ backgroundColor: DARK }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={image} src={shown.src} alt={shown.alt} className="block h-auto w-auto max-h-[80dvh] max-w-[92vw]" />
      <div ref={extras} className="mt-4 flex flex-col items-center gap-2 px-4 text-center text-sm text-white/80">
        <p>{shown.alt}</p>
        <button type="button" className="cursor-pointer px-3 py-1 font-medium text-white underline underline-offset-4">
          Close
        </button>
      </div>
    </dialog>
  );
  return { show, viewer };
}

/** Photos in a post: one or two per row. A click enlarges one. */
export function PhotoRow({ photos }: { photos: Photo[] }) {
  const { show, viewer } = usePhoto(photos[0]);
  return (
    <div className="photo-row">
      <div className={photos.length > 1 ? "grid items-start gap-8 sm:grid-cols-2" : ""}>
        {photos.map((p) => (
          <figure key={p.src}>
            <button
              type="button"
              aria-label={`Enlarge photo: ${p.alt}`}
              onClick={(e) => show(p, e.currentTarget.querySelector("img")!)}
              className="photo-frame block w-full cursor-zoom-in"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.src} alt={p.alt} className="block w-full h-auto" />
            </button>
            <figcaption className="mt-4 text-sm text-ink-soft">{p.alt}</figcaption>
          </figure>
        ))}
      </div>
      {viewer}
    </div>
  );
}
