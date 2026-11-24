import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fmtDate } from "@/components/Cards";
import { PixelCover } from "@/components/Bits";
import { Markdown } from "@/components/Markdown";
import { getPost, getPublishedPosts } from "@/lib/content";
import { readingTimeMinutes } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getPublishedPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  return { title: post?.title ?? "Post", description: post?.summary };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post || post.draft) notFound();
  const all = getPublishedPosts();
  const idx = all.findIndex((p) => p.slug === slug);
  const newer = all[idx - 1];
  const older = all[idx + 1];

  return (
    <article>
      <PixelCover seed={post.slug} cols={64} rows={6} className="block w-full h-28 md:h-40" />
      <div className="wrap max-w-3xl pt-12">
        <p className="label text-ink-soft flex flex-wrap items-center gap-2">
          <Link href="/blog" className="hover:text-accent-text">
            Blog
          </Link>
          <span>/</span>
          <time dateTime={post.date}>{fmtDate(post.date)}</time>
          <span className="w-1 h-1 bg-orange" />
          {readingTimeMinutes(post.body)} min read
        </p>
        <h1 className="mt-5 text-4xl md:text-5xl font-bold tracking-tight leading-[1.05]">{post.title}</h1>
        <p className="mt-4 text-xl text-ink-soft leading-relaxed">{post.summary}</p>
        <p className="mt-5 flex flex-wrap gap-1.5">
          {post.tags.map((t) => (
            <span key={t} className="chip">
              {t}
            </span>
          ))}
        </p>
        <hr className="my-10 border-0 border-t border-dashed border-line" />
        <div className="prose">
          <Markdown source={post.body} skipTitle={post.title} />
        </div>
        <nav className="mt-14 pt-6 border-t border-line grid gap-4 sm:grid-cols-2" aria-label="More posts">
          {older ? (
            <Link href={`/blog/${older.slug}`} className="group block">
              <span className="label text-ink-soft">← Older</span>
              <span className="block font-semibold group-hover:text-accent-text">{older.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {newer && (
            <Link href={`/blog/${newer.slug}`} className="group block sm:text-right">
              <span className="label text-ink-soft">Newer →</span>
              <span className="block font-semibold group-hover:text-accent-text">{newer.title}</span>
            </Link>
          )}
        </nav>
      </div>
    </article>
  );
}
