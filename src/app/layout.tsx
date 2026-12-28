import type { Metadata } from "next";
import { Geist, Geist_Mono, Pixelify_Sans, Silkscreen } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { buildSearchIndex, getApps, getExperiments, getProfile, getProjects, getPublications, getPublishedPosts } from "@/lib/content";
import { isHidden } from "@/lib/sections";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const pixelify = Pixelify_Sans({ variable: "--font-pixelify", subsets: ["latin"], weight: ["400", "600", "700"] });
const silkscreen = Silkscreen({ variable: "--font-silkscreen", subsets: ["latin"], weight: ["400", "700"] });
import { splitTitle } from "@/lib/papers";

export const metadata: Metadata = {
  title: { template: "%s · Darsh Nandu", default: "Darsh Nandu | LLM safety, agents and evaluation" },
  description:
    "Darsh Nandu is a Data Science & AI undergraduate at IIT Bhilai researching LLM safety across Indian languages, knowledge-graph-grounded agents and machine unlearning.",
  metadataBase: new URL("https://darsh-nandu.github.io"),
};

// Runs before paint: marks JS as available and applies the saved or system theme.
const THEME_SCRIPT = `(function(){var d=document.documentElement;d.classList.add('js');try{var t=localStorage.getItem('theme');if(!t){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}d.dataset.theme=t}catch(e){d.dataset.theme='light'}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const profile = getProfile();
  const searchItems = buildSearchIndex().map(({ title, type, href, summary, tags }) => {
    const [head, rest] = type === "publication" ? splitTitle(title) : [title];
    return { title: head, type, href, words: [rest, ...tags, summary].join(" ") };
  });
  const menus = {
    "/papers": getPublications().slice(0, 4).map((p) => ({ label: p.title.split(":")[0], href: `/papers/${p.key}` })),
    "/projects": getProjects().map((p) => ({ label: p.title, href: `/projects#${p.slug}` })),
    "/apps": getApps().slice(0, 4).map((a) => ({ label: `${a.name}: ${a.tagline}`, href: `/apps#${a.slug}` })),
    "/experiments": getExperiments().slice(0, 4).map((e) => ({ label: e.title, href: `/experiments/${e.slug}` })),
    "/blog": getPublishedPosts().slice(0, 4).map((p) => ({ label: p.title, href: `/blog/${p.slug}` })),
    "/#about": [
      { label: "What I study", href: "/#about" },
      { label: "Journey", href: "/#journey" },
      { label: "Contact", href: "/#contact" },
    ],
  };
  return (
    <html
      lang="en"
      // Lets Next turn smooth scrolling off while it changes page, so a new
      // page opens at the top instead of gliding there from the old position.
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${pixelify.variable} ${silkscreen.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-screen flex flex-col">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-orange focus:text-on-accent focus:px-3 focus:py-2"
        >
          Skip to content
        </a>
        <Nav searchItems={searchItems} menus={menus} hidden={["/projects", "/ai"].filter(isHidden)} />
        <main id="content" className="flex-1">
          {children}
        </main>
        <Footer profile={profile} />
      </body>
    </html>
  );
}
