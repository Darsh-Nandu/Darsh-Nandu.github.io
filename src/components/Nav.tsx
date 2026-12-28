"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Chevron, Sprite } from "@/components/Sprite";
import { LineIcon } from "@/components/LineIcon";
import { SearchBox, type SearchItem } from "@/components/SearchBox";
import { toggleTheme } from "@/lib/theme";
import { useEffect, useRef, useState } from "react";

const ALL_LINKS = [
  { label: "Research", href: "/papers" },
  { label: "Projects", href: "/projects" },
  { label: "AI notes", href: "/ai" },
  { label: "Apps", href: "/apps" },
  { label: "Experiments", href: "/experiments" },
  { label: "Blog", href: "/blog" },
  { label: "About", href: "/#about" },
];

const ALL_PAGES: SearchItem[] = [
  { title: "Home", type: "page", href: "/" },
  { title: "Research", type: "page", href: "/papers" },
  { title: "Projects", type: "page", href: "/projects" },
  { title: "AI notes", type: "page", href: "/ai" },
  { title: "Apps", type: "page", href: "/apps" },
  { title: "Experiments", type: "page", href: "/experiments" },
  { title: "Blog", type: "page", href: "/blog" },
  { title: "About", type: "page", href: "/#about" },
  { title: "Journey", type: "page", href: "/#journey" },
  { title: "Contact", type: "page", href: "/#contact" },
];

type Menus = Record<string, { label: string; href: string }[]>;

export function Nav({ searchItems, menus, hidden }: { searchItems: SearchItem[]; menus: Menus; hidden: string[] }) {
  const LINKS = ALL_LINKS.filter((l) => !hidden.includes(l.href));
  const PAGES = ALL_PAGES.filter((p) => !hidden.includes(p.href));
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState<"open" | "leaving" | null>(null);
  const closeSearch = () => {
    setSearch((v) => v && "leaving");
    setTimeout(() => setSearch((v) => (v === "leaving" ? null : v)), 220);
  };
  // `id` is the open menu. `at` is the last one, so the panel fades out in place.
  // It only glides when it was already open; otherwise it appears where it is needed.
  const [menu, setMenu] = useState<{ id: string | null; at: string; x: number; w: number; h: number; glide: boolean }>({ id: null, at: "", x: 0, w: 0, h: 0, glide: false });
  const closing = useRef(0);
  const show = (id: string, cell: HTMLElement) => {
    const list = cell.querySelector("ul");
    if (!list) return hide();
    clearTimeout(closing.current);
    const place = { id, at: id, x: cell.offsetLeft, w: cell.offsetWidth, h: list.offsetHeight };
    setMenu((m) => (m.id === id ? m : { ...place, glide: m.id !== null }));
  };
  /** A short wait forgives a pointer that slips off the edge for a moment. */
  const hide = (wait = 0) => {
    clearTimeout(closing.current);
    const close = () => setMenu((m) => (m.id ? { ...m, id: null } : m));
    if (wait) closing.current = window.setTimeout(close, wait);
    else close();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu((m) => ({ ...m, id: null }));
        closeSearch();
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (document.querySelector(".find")) closeSearch();
        else setSearch("open");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Links to a spot on the home page (/#about, /#contact). When the address
  // already ends in that hash, a normal link does nothing because nothing
  // changes, so on the home page we always scroll there ourselves.
  const jump = (href: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    setOpen(false);
    hide();
    if (pathname !== "/" || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (href === "/") {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
      window.history.replaceState(null, "", "/");
      return;
    }
    if (!href.startsWith("/#")) return;
    const target = document.getElementById(href.slice(2));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", href);
  };

  const cell = "h-full flex items-center px-4 border-l border-line text-sm font-medium transition-colors duration-100";

  return (
    <>
      <header className="sticky top-0 z-50 bg-paper/90 backdrop-blur-sm border-b border-line" onClickCapture={(e) => search && (e.target as Element).closest("a") && closeSearch()}>
        <div className="flex items-stretch h-14">
          <Link href="/" onClick={jump("/")} className="flex items-center gap-2.5 pl-4 pr-2 md:px-6 lg:max-xl:px-4 shrink-0 group" aria-label="Darsh Nandu, home">
            <Sprite name="logo" px={1.5} />
            <span className="text-lg font-medium leading-none tracking-tight group-hover:text-accent-text">Darsh Nandu</span>
          </Link>

          {/* All the menus share one panel. It glides to the item under the pointer
              while the old links slide out and the new ones slide in. The lists stay
              next to their own link, so the Tab key visits them in order. */}
          <nav
            className="menus relative hidden lg:flex items-stretch"
            aria-label="Main"
            data-open={menu.id ? "" : undefined}
            data-glide={menu.glide ? "" : undefined}
            style={{ "--x": `${menu.x}px`, "--w": `${menu.w}px`, "--h": `${menu.h}px` } as React.CSSProperties}
          >
            <span aria-hidden className="menu-tab" />
            <span aria-hidden className="menu-panel" />
            {LINKS.map((l, i) => {
              const active = l.href !== "/#about" && pathname.startsWith(l.href);
              const items = menus[l.href] ?? [];
              const shown = menu.id === l.href;
              return (
                <div
                  key={l.href}
                  className={active ? "bg-tint" : undefined}
                  onPointerEnter={(e) => e.pointerType !== "touch" && show(l.href, e.currentTarget)}
                  onPointerLeave={(e) => e.pointerType !== "touch" && hide(140)}
                  onFocus={(e) => e.target.matches(":focus-visible") && show(l.href, e.currentTarget)}
                  onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && hide(60)}
                >
                  <Link href={l.href} onClick={jump(l.href)} className={`${cell} relative z-[2] ${items.length ? "" : "hover:bg-tint"}`}>
                    {active && <span className="absolute left-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-orange" />}
                    <span className={active ? "pl-2" : ""}>{l.label}</span>
                    {items.length > 0 && <Chevron size={7} className={`ml-2.5 transition-transform duration-300 ${shown ? "-rotate-90" : "rotate-90"}`} />}
                  </Link>
                  {items.length > 0 && (
                    <div className="menu-links" data-on={shown ? "" : undefined} style={{ "--side": Math.sign(i - LINKS.findIndex((x) => x.href === menu.at)) } as React.CSSProperties}>
                      <ul className="divide-y divide-line">
                        {[...items, ...(l.href === "/#about" ? [] : [{ label: l.label === "Blog" ? "All posts" : `All ${l.label.toLowerCase()}`, href: l.href }])].map((m) => (
                          <li key={m.href + m.label}>
                            <Link href={m.href} onClick={jump(m.href)} className="slide text-[0.95rem] font-medium leading-snug">
                              <Chevron className="slide-in" />
                              <span className="slide-text line-clamp-2">{m.label}</span>
                              <Chevron className="slide-out" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
            <span className="border-l border-line" />
          </nav>

          <div className="ml-auto flex items-stretch">
            <button type="button" onClick={() => {
              setOpen(false);
              if (search) closeSearch();
              else setSearch("open");
            }} className={`${cell} gap-2 hover:bg-tint hover:text-ink ${search === "open" ? "bg-tint text-ink" : "text-ink-soft"}`} aria-label="Search" aria-expanded={search === "open"}>
              <LineIcon name="search" />
              <span className="hidden sm:inline lg:max-[1080px]:hidden">Search</span>
              <span className="hidden xl:inline">
                <kbd className="chip">Ctrl K</kbd>
              </span>
            </button>
            <ThemeToggle className={`${cell} hover:bg-tint`} />
            <Link href="/#contact" onClick={jump("/#contact")} className="hidden whitespace-nowrap sm:flex items-center px-5 bg-ink text-paper text-sm font-semibold hover:bg-orange hover:text-on-accent transition-colors duration-100">
              Get in touch
            </Link>
            <button
              type="button"
              className={`${cell} lg:hidden`}
              aria-expanded={open}
              aria-label="Menu"
              onClick={() => {
                setOpen((v) => !v);
                closeSearch();
              }}
            >
              <span className="grid gap-1">
                <span className="block w-4 h-0.5 bg-ink" />
                <span className="block w-4 h-0.5 bg-ink" />
                <span className="block w-4 h-0.5 bg-ink" />
              </span>
            </button>
          </div>
        </div>
        <div className="menu-phone lg:hidden" data-open={open ? "" : undefined}>
          <nav className="min-h-0 overflow-hidden bg-paper" aria-label="Mobile">
            {[...LINKS, { label: "Get in touch", href: "/#contact" }].map((l) => (
              <Link key={l.href} href={l.href} onClick={jump(l.href)} className="block border-line px-5 py-3 font-medium hover:bg-tint first:border-t not-last:border-b">
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      {search && <SearchBox items={[...PAGES, ...searchItems]} leaving={search === "leaving"} onClose={closeSearch} />}
    </>
  );
}

function ThemeToggle({ className }: { className?: string }) {
  return (
    <button type="button" onClick={(e) => toggleTheme(e.currentTarget)} className={className} aria-label="Toggle light or dark theme">
      <span className="[[data-theme=dark]_&]:hidden">
        <LineIcon name="moon" />
      </span>
      <span className="hidden [[data-theme=dark]_&]:inline">
        <LineIcon name="sun" />
      </span>
    </button>
  );
}
