"use client";

import { useEffect, useRef } from "react";

export type FanPhoto = { src: string; alt: string; caption: string; place?: string; focus: string };

const BLOCKS = [44, 28, 16, 9, 4];
const TILT = [-2, 1.5, -1, 2, 1, -1.5, 2, -2];

/* A photo that arrives as coarse pixels and resolves in steps the first time
   it scrolls into view. A canvas over the real <img> draws the same crop at
   decreasing block sizes, then gets out of the way. */
function PixelPhoto({ photo }: { photo: FanPhoto }) {
  const img = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const im = img.current;
    const cv = canvas.current;
    if (!im || !cv) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cv.style.display = "none";
      return;
    }
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const [fx, fy] = photo.focus.split(" ").map((v) => parseFloat(v) / 100);
    let timer: ReturnType<typeof setTimeout> | undefined;
    let inView = false;
    let done = false;

    const draw = (block: number) => {
      const W = cv.clientWidth;
      const H = cv.clientHeight;
      if (!W || !im.naturalWidth) return;
      const cols = Math.max(1, Math.round(W / block));
      const rows = Math.max(1, Math.round(H / block));
      cv.width = cols;
      cv.height = rows;
      // Same crop as object-fit: cover with this object-position.
      const scale = Math.max(W / im.naturalWidth, H / im.naturalHeight);
      const sw = W / scale;
      const sh = H / scale;
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(im, (im.naturalWidth - sw) * fx, (im.naturalHeight - sh) * fy, sw, sh, 0, 0, cols, rows);
    };
    const run = (i: number) => {
      if (i >= BLOCKS.length) {
        cv.style.display = "none";
        done = true;
        return;
      }
      draw(BLOCKS[i]);
      timer = setTimeout(() => run(i + 1), 130);
    };
    const start = () => {
      if (done || timer) return;
      if (!im.complete || !im.naturalWidth) return;
      if (inView) run(0);
      else draw(BLOCKS[0]);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          inView = true;
          io.disconnect();
          start();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(cv);
    im.addEventListener("load", start);
    start();
    return () => {
      io.disconnect();
      im.removeEventListener("load", start);
      if (timer) clearTimeout(timer);
    };
  }, [photo.focus]);

  return (
    <div className="relative aspect-[3/4] overflow-hidden bg-tint">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={img}
        src={photo.src}
        alt={photo.alt}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover"
        style={{ objectPosition: photo.focus }}
      />
      <canvas ref={canvas} aria-hidden className="absolute inset-0 w-full h-full" style={{ imageRendering: "pixelated" }} />
    </div>
  );
}

/* Photos as a wall of slightly tilted prints (after ModelScope's gallery).
   Hovering one straightens and lifts it. */
export function PhotoFan({ photos }: { photos: FanPhoto[] }) {
  return (
    <ul className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 md:gap-x-6 md:gap-y-10 py-4">
      {photos.map((p, i) => (
        <li
          key={p.src}
          className="group relative transition-transform duration-200 ease-[steps(4)] rotate-[var(--tilt)] hover:!rotate-0 hover:-translate-y-2 hover:z-10"
          style={{ ["--tilt" as string]: `${TILT[i % TILT.length]}deg` }}
        >
          <figure className="bg-panel p-2 md:p-2.5 border border-line shadow-[5px_5px_0_var(--tint)] group-hover:shadow-[7px_7px_0_var(--orange)]">
            <PixelPhoto photo={p} />
            <figcaption className="pt-2.5 px-1 flex flex-wrap items-end justify-between gap-x-3 gap-y-1">
              <span className="font-display text-sm md:text-lg leading-tight">{p.caption}</span>
              {p.place && <span className="chip shrink-0">{p.place}</span>}
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
