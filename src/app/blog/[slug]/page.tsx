import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fmtDate } from "@/components/Cards";
import { CoverBand } from "@/components/Bits";
import { CopyLink } from "@/components/CopyLink";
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
      <CoverBand seed={post.slug} rows={6} className="h-28 md:h-40" />
      {/* On wide screens the details sit beside the text and take no height, so they never push the article down */}
      <header className="wrap">
        <div className="relative pt-8">
          <p className="text-sm text-ink-soft">
            <Link href="/blog" className="hover:text-accent-text">
              Blog
            </Link>
            <span className="mx-2">/</span>
            <span className="text-ink">{post.title}</span>
          </p>
          <div className="mx-auto mt-10 w-full max-w-[44rem] md:mt-14">
            <h1 className="text-4xl md:text-[3.25rem] font-semibold tracking-tight leading-[1.1] text-balance">{post.title}</h1>
            <p className="mt-6 text-xl text-ink-soft leading-relaxed">{post.summary}</p>
          </div>
          <dl className="mx-auto mt-8 grid w-full max-w-[44rem] grid-cols-2 gap-x-8 gap-y-5 sm:grid-cols-4 xl:absolute xl:right-0 xl:top-8 xl:m-0 xl:w-auto xl:grid-cols-1">
            <Detail label="Date">
              <time dateTime={post.date}>{fmtDate(post.date)}</time>
            </Detail>
            {post.updated && (
              <Detail label="Updated">
                <time dateTime={post.updated}>{fmtDate(post.updated)}</time>
              </Detail>
            )}
            <Detail label="Reading time">{readingTimeMinutes(post.body)} min</Detail>
            <Detail label="Topics">
              {post.tags.map((t) => (
                <span key={t} className="block">
                  {t}
                </span>
              ))}
            </Detail>
            <Detail label="Share">
              <CopyLink />
            </Detail>
          </dl>
        </div>
      </header>
      <div className="wrap pb-24 pt-10">
        <div className="prose article">
          <Markdown source={post.body} skipTitle={post.title} />
        </div>
        {(older || newer) && (
          <nav className="mx-auto mt-20 grid max-w-[44rem] gap-6 border-t border-line pt-8 sm:grid-cols-2" aria-label="More posts">
            {older ? (
              <Link href={`/blog/${older.slug}`} className="group block">
                <span className="text-sm text-ink-soft">Older</span>
                <span className="mt-1 block font-medium group-hover:text-accent-text">{older.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {newer && (
              <Link href={`/blog/${newer.slug}`} className="group block sm:text-right">
                <span className="text-sm text-ink-soft">Newer</span>
                <span className="mt-1 block font-medium group-hover:text-accent-text">{newer.title}</span>
              </Link>
            )}
          </nav>
        )}
      </div>
    </article>
  );
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-ink-soft">{label}</dt>
      <dd className="mt-1 font-medium">{children}</dd>
    </div>
  );
}
