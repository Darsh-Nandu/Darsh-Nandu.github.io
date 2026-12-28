"use client";

import { toggleTheme } from "@/lib/theme";

/** A lamp in a painting is a real switch: it turns the page to night and back. */
export function DeskLamp({ className = "desk-lamp", name = "Desk lamp" }: { className?: string; name?: string }) {
  return <button type="button" onClick={(e) => toggleTheme(e.currentTarget)} className={className} title="Switch the lamp" aria-label={`${name}: switch between light and dark theme`} />;
}
