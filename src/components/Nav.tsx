"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Icon, PixelArt, ROBOT_A } from "@/components/PixelArt";

type SearchItem = { title: string; type: string; href: string };

const ALL_LINKS = [
  { label: "Papers", href: "/papers" },
  { label: "Projects", href: "/projects" },
  { label: "AI notes", href: "/ai" },
  { label: "Experiments", href: "/experiments" },
  { label: "Blog", href: "/blog" },
  { label: "About", href: "/#about" },
];

const ALL_PAGES: SearchItem[] = [
  { title: "Home", type: "page", href: "/" },
  { title: "Papers", type: "page", href: "/papers" },
  { title: "Projects", type: "page", href: "/projects" },
  { title: "AI notes", type: "page", href: "/ai" },
  { title: "Experiments", type: "page", href: "/experiments" },
  { title: "Blog", type: "page", href: "/blog" },
  { title: "About", type: "page", href: "/#about" },
  { title: "Journey", type: "page", href: "/#journey" },
  { title: "Contact", type: "page", href: "/#contact" },
];

export function Nav({ searchItems, hidden }: { searchItems: SearchItem[]; hidden: string[] }) {
  const LINKS = ALL_LINKS.filter((l) => !hidden.includes(l.href));
  const PAGES = ALL_PAGES.filter((p) => !hidden.includes(p.href));
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [palette, setPalette] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((v) => !v);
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
      <header className="sticky top-0 z-50 bg-paper/90 backdrop-blur-sm border-b border-line">
        <div className="flex items-stretch h-14">
          <Link href="/" onClick={jump("/")} className="flex items-center gap-2.5 px-4 md:px-6 shrink-0 group" aria-label="Darsh Nandu, home">
            <span className="text-ink group-hover:text-accent-text">
              <PixelArt rows={ROBOT_A.slice(0, 8)} size={20} />
            </span>
            <span className="font-display font-bold text-xl leading-none tracking-wide">darsh</span>
          </Link>

          <nav className="hidden lg:flex items-stretch" aria-label="Main">
            {LINKS.map((l) => {
              const active = l.href !== "/#about" && pathname.startsWith(l.href);
              return (
                <Link key={l.href} href={l.href} onClick={jump(l.href)} className={`${cell} relative hover:bg-tint ${active ? "bg-tint" : ""}`}>
                  {active && <span className="absolute left-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-orange" />}
                  <span className={active ? "pl-2" : ""}>{l.label}</span>
                </Link>
              );
            })}
            <span className="border-l border-line" />
          </nav>

          <div className="ml-auto flex items-stretch">
            <button type="button" onClick={() => setPalette(true)} className={`${cell} gap-2 text-ink-soft hover:bg-tint hover:text-ink`} aria-label="Search">
              <Icon name="search" size={14} />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden lg:inline chip">Ctrl K</kbd>
            </button>
            <ThemeToggle className={`${cell} hover:bg-tint`} />
            <Link href="/#contact" onClick={jump("/#contact")} className="hidden sm:flex items-center px-5 bg-ink text-paper text-sm font-semibold hover:bg-orange hover:text-on-accent transition-colors duration-100">
              Get in touch
            </Link>
            <button
              type="button"
              className={`${cell} lg:hidden`}
              aria-expanded={open}
              aria-label="Menu"
              onClick={() => setOpen((v) => !v)}
            >
              <span className="grid gap-1">
                <span className="block w-4 h-0.5 bg-ink" />
                <span className="block w-4 h-0.5 bg-ink" />
                <span className="block w-4 h-0.5 bg-ink" />
              </span>
            </button>
          </div>
        </div>
        {open && (
          <nav className="lg:hidden border-t border-line bg-paper" aria-label="Mobile">
            {[...LINKS, { label: "Get in touch", href: "/#contact" }].map((l) => (
              <Link key={l.href} href={l.href} onClick={jump(l.href)} className="block px-5 py-3 border-b border-line font-medium hover:bg-tint">
                {l.label}
              </Link>
            ))}
          </nav>
        )}
      </header>
      {palette && <Palette items={[...PAGES, ...searchItems]} onClose={() => setPalette(false)} />}
    </>
  );
}

function ThemeToggle({ className }: { className?: string }) {
  const toggle = () => {
    const d = document.documentElement;
    const next = d.dataset.theme === "dark" ? "light" : "dark";
    d.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
  };
  return (
    <button type="button" onClick={toggle} className={className} aria-label="Toggle light or dark theme">
      <span className="[[data-theme=dark]_&]:hidden">
        <Icon name="moon" size={14} />
      </span>
      <span className="hidden [[data-theme=dark]_&]:inline">
        <Icon name="sun" size={14} />
      </span>
    </button>
  );
}

function Palette({ items, onClose }: { items: SearchItem[]; onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    const list = s ? items.filter((i) => `${i.title} ${i.type}`.toLowerCase().includes(s)) : items;
    return list.slice(0, 9);
  }, [q, items]);

  useEffect(() => {
    input.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const go = (href: string) => {
    onClose();
    router.push(href);
  };

  return (
    <div
      className="fixed inset-0 z-[80] bg-[#11102b]/60 flex items-start justify-center p-4 pt-[12vh]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search"
    >
      <div className="w-full max-w-xl bg-panel text-ink shadow-[6px_6px_0_var(--orange)]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center border-b border-line">
          <span className="w-12 h-12 grid place-items-center bg-cyan text-on-accent shrink-0">
            <Icon name="search" size={18} />
          </span>
          <input
            ref={input}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setSel(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setSel((s) => Math.min(s + 1, results.length - 1));
              }
              if (e.key === "ArrowUp") {
                e.preventDefault();
                setSel((s) => Math.max(s - 1, 0));
              }
              if (e.key === "Enter" && results[sel]) go(results[sel].href);
            }}
            placeholder="Search the site"
            className="flex-1 h-12 px-4 bg-transparent outline-none placeholder:text-ink-soft"
          />
          <kbd className="chip mr-3">Esc</kbd>
        </div>
        <ul className="max-h-[50vh] overflow-y-auto py-1">
          {results.length === 0 && <li className="px-4 py-6 text-ink-soft text-sm">Nothing matches &ldquo;{q}&rdquo;.</li>}
          {results.map((r, i) => (
            <li key={r.href}>
              <button
                type="button"
                onMouseEnter={() => setSel(i)}
                onClick={() => go(r.href)}
                className={`w-full flex items-center justify-between gap-4 px-4 py-2.5 text-left ${i === sel ? "bg-tint" : ""}`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span className={`w-1.5 h-1.5 shrink-0 ${i === sel ? "bg-orange" : "bg-transparent"}`} />
                  <span className="truncate font-medium">{r.title}</span>
                </span>
                <span className="chip">{r.type}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
