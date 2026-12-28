import type { Metadata } from "next";
import { PencilLine } from "@/components/PencilLine";
import { PostRow } from "@/components/PostRow";
import { getPost, getPublishedPosts } from "@/lib/content";
import { readingTimeMinutes } from "@/lib/utils";

export const metadata: Metadata = { title: "Blog", description: "Notes on interpretability, agents and building with language models." };

export default function BlogPage() {
  const posts = getPublishedPosts();
  return (
    <>
      <header className="overflow-hidden border-b border-line">
        <div className="frame frame-pad !border-transparent pt-14 md:pt-24">
          <h1 className="text-balance text-[clamp(2.6rem,8vw,6.5rem)] font-medium leading-[0.98] tracking-[-0.045em]">Notes from the lab</h1>
          <p className="mb-14 mt-6 text-pretty text-lg leading-relaxed text-ink-soft md:mb-16 md:mt-8 md:text-xl">
            Write-ups of what I am learning: half lab notebook, half tutorial.{" "}
            <a href="/rss.xml" className="whitespace-nowrap text-ink underline decoration-1 decoration-[var(--ink-soft)] underline-offset-4 hover:text-accent-text">
              RSS feed
            </a>
          </p>
          <PencilLine />
        </div>
      </header>
      {posts.map((p) => (
        <PostRow key={p.slug} post={p} minutes={readingTimeMinutes(getPost(p.slug)?.body ?? "")} />
      ))}
      {posts.length === 0 && <p className="wrap py-14 text-ink-soft">No posts yet.</p>}
    </>
  );
}
