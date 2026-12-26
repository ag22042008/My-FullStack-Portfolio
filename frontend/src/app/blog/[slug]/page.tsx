import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HandDrawnUnderline } from "@/components/HandDrawnUnderline";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { getAllPosts, getPostBySlug } from "@/lib/blog";
import { getProjectBySlug } from "@/lib/projects";

type BlogPostPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().flatMap((post) => [
    { slug: post.slug },
    { slug: `building-${post.slug}` },
  ]);
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    return { title: "Post Not Found" };
  }

  return {
    title: post.title,
    description: post.summary,
    alternates: {
      canonical: `/blog/${post.slug}`,
    },
    openGraph: {
      type: "article",
      url: `/blog/${post.slug}`,
      title: `${post.title} — Aditya Gupta`,
      description: post.summary,
      ...(post.date ? { publishedTime: post.date } : {}),
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: `${post.title} — Aditya Gupta`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${post.title} — Aditya Gupta`,
      description: post.summary,
      images: ["/opengraph-image"],
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const matched = getPostBySlug(slug);

  if (!matched) {
    notFound();
  }

  const posts = getAllPosts();
  const currentIndex = posts.findIndex((p) => p.slug === matched.slug);
  const post = currentIndex !== -1 ? posts[currentIndex] : matched;

  const prevPost = currentIndex > 0 ? posts[currentIndex - 1] : null;
  const nextPost =
    currentIndex !== -1 && currentIndex < posts.length - 1
      ? posts[currentIndex + 1]
      : null;

  const relatedProject = post.projectSlug
    ? getProjectBySlug(post.projectSlug)
    : undefined;

  return (
    <main
      id="main-content"
      className="surface-cream min-h-[calc(100svh-4rem)] bg-cream text-ink"
    >
      <article className="mx-auto max-w-2xl px-5 py-12 sm:px-8 sm:py-16">
        {/* Top breadcrumb bar */}
        <div className="notebook-rule-b flex flex-wrap items-center justify-between gap-4 pb-5">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 font-heading text-xs font-bold tracking-widest text-ink uppercase transition-colors hover:text-orange sm:text-sm"
          >
            <span aria-hidden="true">←</span>
            <span>Blog</span>
          </Link>

          <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
            {post.date && (
              <time
                dateTime={post.date}
                className="font-heading font-semibold tracking-wider text-ink/70"
              >
                {post.date}
              </time>
            )}
            {relatedProject && (
              <>
                {post.date && (
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-orange"
                  />
                )}
                <Link
                  href={`/projects/${relatedProject.slug}`}
                  className="font-heading font-bold tracking-wider text-ballpoint transition-colors hover:text-orange"
                >
                  {relatedProject.title} ↗
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Article header — exact sentence-case title at a smaller size + exact summary */}
        <header className="notebook-rule-b pt-8 pb-7 sm:pt-10 sm:pb-8">
          <h1 className="font-heading text-2xl leading-snug font-bold tracking-tight text-ink sm:text-3xl">
            {post.title}
          </h1>
          <div className="mt-2 w-36">
            <HandDrawnUnderline />
          </div>

          <p className="mt-4 text-base leading-relaxed text-ink/80 sm:text-lg">
            {post.summary}
          </p>
        </header>

        {/* Exact Markdown body at comfortable ~65ch reading width */}
        <div className="py-8 sm:py-10">
          <MarkdownRenderer
            content={post.content}
            imageDimensions={post.imageDimensions}
          />
        </div>

        {/* Prev / Next post navigation */}
        <nav
          aria-label="More blog posts"
          className="notebook-rule-t flex flex-col gap-4 pt-8 sm:flex-row sm:items-start sm:justify-between"
        >
          <div>
            {prevPost ? (
              <Link
                href={`/blog/${prevPost.slug}`}
                className="group inline-flex flex-col"
              >
                <span className="font-heading text-xs font-semibold tracking-widest text-ballpoint uppercase">
                  ← Previous
                </span>
                <span className="mt-1 font-heading text-base font-bold tracking-tight text-ink transition-colors group-hover:text-orange sm:text-lg">
                  {prevPost.title}
                </span>
              </Link>
            ) : (
              <Link
                href="/blog"
                className="font-heading text-xs font-bold tracking-widest text-ballpoint uppercase transition-colors hover:text-orange sm:text-sm"
              >
                ← All posts
              </Link>
            )}
          </div>

          <div className="sm:text-right">
            {nextPost ? (
              <Link
                href={`/blog/${nextPost.slug}`}
                className="group inline-flex flex-col sm:items-end"
              >
                <span className="font-heading text-xs font-semibold tracking-widest text-ballpoint uppercase">
                  Next →
                </span>
                <span className="mt-1 font-heading text-base font-bold tracking-tight text-ink transition-colors group-hover:text-orange sm:text-lg">
                  {nextPost.title}
                </span>
              </Link>
            ) : (
              <Link
                href="/blog"
                className="font-heading text-xs font-bold tracking-widest text-ballpoint uppercase transition-colors hover:text-orange sm:text-sm"
              >
                All posts →
              </Link>
            )}
          </div>
        </nav>
      </article>
    </main>
  );
}
