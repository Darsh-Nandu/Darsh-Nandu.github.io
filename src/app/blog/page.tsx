import type { Metadata } from "next";
import { PageHeader, PostCard } from "@/components/Cards";
import { CardFan } from "@/components/CardFan";
import { getPost, getPublishedPosts } from "@/lib/content";
import { readingTimeMinutes } from "@/lib/utils";

export const metadata: Metadata = { title: "Blog", description: "Notes on interpretability, agents and building with language models." };

export default function BlogPage() {
  const posts = getPublishedPosts();
  return (
    <>
      <PageHeader
        tab="Blog"
        title="Notes from the lab"
        blurb="Write-ups of what I am learning: half lab notebook, half tutorial."
        dot="var(--pink)"
        backdrop={
          <CardFan
            cards={[
              { icon: "chat", color: "#f25fc4", label: "Note" },
              { icon: "code", color: "#ff8204", label: "Build" },
              { icon: "steer", color: "#1fb5b7", label: "Idea" },
              { icon: "doc", color: "#2a2850", label: "Essay" },
            ]}
          />
        }
      >
        <p className="mt-6">
          <a href="/rss.xml" className="chip hover:text-ink">
            RSS feed
          </a>
        </p>
      </PageHeader>
      <div className="wrap pt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((p, i) => (
          <PostCard key={p.slug} post={p} index={i} minutes={readingTimeMinutes(getPost(p.slug)?.body ?? "")} />
        ))}
        {posts.length === 0 && <p className="text-ink-soft">No posts yet.</p>}
      </div>
    </>
  );
}
