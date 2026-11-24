"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Arrow, Icon, iconForProject } from "@/components/PixelArt";
import type { Project } from "@/lib/schemas";

import { TILE_COLORS } from "@/lib/colors";

/* Mosaic shimmer that follows the pointer (the Mistral model-tile hover):
   square blocks near the cursor flicker lighter or darker, then fade. */
function useMosaic(host: React.RefObject<HTMLElement | null>, canvas: React.RefObject<HTMLCanvasElement | null>) {
  useEffect(() => {
    const el = host.current;
    const cv = canvas.current;
    if (!el || !cv || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const CELL = 16;
    let cols = 0;
    let rows = 0;
    let cells = new Float32Array(0);
    let px = -999;
    let py = -999;
    let inside = false;
    let timer: ReturnType<typeof setInterval> | null = null;

    const resize = () => {
      const b = el.getBoundingClientRect();
      cols = Math.ceil(b.width / CELL);
      rows = Math.ceil(b.height / CELL);
      cv.width = cols;
      cv.height = rows;
      cells = new Float32Array(cols * rows);
    };
    const tick = () => {
      let alive = false;
      const radius = Math.max(cols, rows) * 0.42;
      ctx.clearRect(0, 0, cols, rows);
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x;
          const near = inside && Math.hypot(x + 0.5 - px / CELL, y + 0.5 - py / CELL) < radius;
          if (near && Math.random() < 0.16) cells[i] = Math.random() < 0.5 ? 0.2 : -0.12;
          else if (!near || Math.random() < 0.25) cells[i] *= 0.55;
          const v = cells[i];
          if (Math.abs(v) > 0.015) {
            alive = true;
            ctx.fillStyle = v > 0 ? `rgba(255,255,255,${v})` : `rgba(17,16,43,${-v})`;
            ctx.fillRect(x, y, 1, 1);
          }
        }
      if (!alive && !inside && timer) {
        clearInterval(timer);
        timer = null;
      }
    };
    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      px = e.clientX - b.left;
      py = e.clientY - b.top;
    };
    const enter = (e: PointerEvent) => {
      resize();
      inside = true;
      move(e);
      if (!timer) timer = setInterval(tick, 85);
    };
    const leave = () => (inside = false);
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      if (timer) clearInterval(timer);
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [host, canvas]);
}

export function ProjectTile({ project, index }: { project: Project; index: number }) {
  const host = useRef<HTMLAnchorElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useMosaic(host, canvas);
  const color = TILE_COLORS[(project.tile - 1 + TILE_COLORS.length) % TILE_COLORS.length] ?? TILE_COLORS[index % TILE_COLORS.length];
  const tilt = index % 2 ? "hover:rotate-1" : "hover:-rotate-1";

  return (
    <Link
      ref={host}
      href={`/projects/${project.slug}`}
      className={`group relative block overflow-hidden p-4 min-h-[13.5rem] text-on-accent transition-transform duration-150 ease-[steps(3)] hover:-translate-y-1 hover:z-10 ${tilt}`}
      style={{ background: color, boxShadow: `0 0 0 1px ${color}, 0 0 0 4px color-mix(in srgb, ${color} 35%, transparent)` }}
    >
      <canvas ref={canvas} aria-hidden className="absolute inset-0 w-full h-full pointer-events-none" style={{ imageRendering: "pixelated" }} />
      <div className="relative flex flex-col h-full min-h-[11.5rem]">
        <div className="flex items-start justify-between">
          <span className="w-11 h-11 grid place-items-center bg-white/55" style={{ ["--px-accent" as string]: "#11102b" }}>
            <Icon name={iconForProject(project)} size={26} />
          </span>
          <span className="label opacity-70">{project.year}</span>
        </div>
        <h3 className="mt-auto pt-6 text-xl font-bold leading-tight tracking-tight">{project.title}</h3>
        <p className="mt-1.5 text-sm leading-snug opacity-80 line-clamp-2">{project.summary}</p>
        {project.stack.length > 0 && <p className="mt-2 font-mono text-[11px] opacity-70 truncate">{project.stack.slice(0, 4).join(" · ")}</p>}
        <div className="mt-3 flex items-center justify-between">
          <span className="label opacity-70">{project.category}</span>
          <Arrow size={11} className="transition-transform duration-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      </div>
    </Link>
  );
}

const STATUS_STYLE: Record<string, string> = {
  Active: "#17a36b",
  Research: "var(--accent-text)",
  Archived: "var(--ink-soft)",
};

/* Compact card, after Mistral's model cards: soft rounded box, a coloured
   icon block with the project's own pixel icon, a pill status tag and a mono
   version/year. Hover is deliberately quiet: the border firms up and the
   card lifts a little. */
export function ProjectRow({ project }: { project: Project }) {
  const color = TILE_COLORS[(project.tile - 1 + TILE_COLORS.length) % TILE_COLORS.length];
  const tag = STATUS_STYLE[project.status] ?? "var(--ink-soft)";
  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group flex items-center gap-4 p-3 min-w-0 rounded-lg bg-panel border border-line transition-[transform,box-shadow,border-color] duration-200 ease-out hover:border-[color-mix(in_srgb,var(--ink)_45%,transparent)] hover:-translate-y-0.5 hover:shadow-[0_6px_16px_-8px_color-mix(in_srgb,var(--ink)_35%,transparent)]"
    >
      <span
        className="w-16 h-16 shrink-0 grid place-items-center rounded-md border border-[#11102b]/20 text-[#11102b]"
        style={{ background: color, ["--px-accent" as string]: "#ffffff" }}
      >
        <Icon name={iconForProject(project)} size={38} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-start justify-between gap-3">
          <span className="text-[1.08rem] font-bold leading-snug tracking-tight truncate">{project.title}</span>
          <span
            className="shrink-0 rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider leading-none"
            style={{ color: tag, borderColor: tag, background: `color-mix(in srgb, ${tag} 12%, transparent)` }}
          >
            {project.status}
          </span>
        </span>
        <span className="mt-1 flex items-end justify-between gap-4">
          <span className="text-sm text-ink-soft leading-snug line-clamp-2">{project.summary}</span>
          <span className="shrink-0 font-mono text-xs font-semibold text-ink">{project.version ?? project.year}</span>
        </span>
      </span>
    </Link>
  );
}
