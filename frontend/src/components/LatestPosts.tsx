import Link from "next/link";
import type { BlogPost } from "@/lib/blog";
import { HandDrawnUnderline } from "./HandDrawnUnderline";

type LatestPostsProps = {
  posts: BlogPost[];
};

export function LatestPosts({ posts }: LatestPostsProps) {
  if (posts.length === 0) return null;

  return (
    <section
      id="blog"
      aria-labelledby="latest-posts-heading"
      className="surface-cream scroll-mt-16 border-b border-ink/20 bg-cream text-ink"
    >
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
        {/* Section header */}
        <div className="flex flex-col gap-4 border-b-2 border-ink pb-6 sm:flex-row sm:items-end sm:justify-between sm:pb-8">
          <div>
            <p className="font-heading text-xs font-bold tracking-widest text-ballpoint uppercase sm:text-sm">
              05 / Writing
            </p>
            <h2
              id="latest-posts-heading"
              className="mt-2 inline-block font-heading text-4xl font-bold tracking-tight text-ink uppercase sm:text-6xl lg:text-7xl"
            >
              Latest blog posts
              <HandDrawnUnderline className="mt-1" />
            </h2>
          </div>

          <Link
            href="/blog"
            className="inline-flex items-center gap-2 font-heading text-xs font-bold tracking-widest text-ballpoint uppercase transition-colors hover:text-orange sm:text-sm"
          >
            <span>View all posts</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        {/* Posts grid — immediately visible in static HTML without waiting on JS/scroll animations */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3 sm:mt-12">
          {posts.map((post) => (
            <article
              key={post.slug}
              className="flex flex-col justify-between border-2 border-ink bg-cream p-6 shadow-[5px_5px_0px_0px_#120D0B] transition-all duration-150 hover:-translate-y-0.5 hover:border-orange hover:shadow-[5px_5px_0px_0px_#D9481C]"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-heading text-xs font-bold tracking-widest text-ballpoint uppercase">
                    {post.numberLabel}
                  </span>
                  {post.date && (
                    <time
                      dateTime={post.date}
                      className="font-heading text-xs font-semibold tracking-wider text-ink/70"
                    >
                      {post.date}
                    </time>
                  )}
                </div>

                {/* Title in exact sentence case at a clean smaller size */}
                <h3 className="mt-3 font-heading text-lg leading-snug font-bold tracking-tight text-ink sm:text-xl">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="transition-colors hover:text-orange"
                  >
                    {post.title}
                  </Link>
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-ink/85 sm:text-base">
                  {post.summary}
                </p>
              </div>

              <div className="notebook-rule-t mt-6 flex items-center justify-between pt-4">
                <Link
                  href={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-1.5 font-heading text-xs font-bold tracking-widest text-ink uppercase transition-colors hover:text-orange sm:text-sm"
                >
                  <span>Read post</span>
                  <span aria-hidden="true">→</span>
                </Link>

                {post.projectSlug && (
                  <Link
                    href={`/projects/${post.projectSlug}`}
                    className="font-heading text-xs font-bold tracking-wider text-ballpoint uppercase transition-colors hover:text-orange"
                  >
                    {post.projectTitle ?? "Project"} ↗
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
