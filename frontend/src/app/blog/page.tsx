import type { Metadata } from "next";
import Link from "next/link";
import { HandDrawnUnderline } from "@/components/HandDrawnUnderline";
import { getAllPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Notes from building agentic AI, RAG pipelines, and multimodal Python applications.",
  alternates: {
    canonical: "/blog",
  },
  openGraph: {
    type: "website",
    url: "/blog",
    title: "Blog — Aditya Gupta",
    description:
      "Notes from building agentic AI, RAG pipelines, and multimodal Python applications.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Aditya Gupta — AI Engineer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog — Aditya Gupta",
    description:
      "Notes from building agentic AI, RAG pipelines, and multimodal Python applications.",
    images: ["/opengraph-image"],
  },
};

export default function BlogIndexPage() {
  const posts = getAllPosts();

  return (
    <main
      id="main-content"
      className="surface-cream min-h-[calc(100svh-4rem)] bg-cream text-ink"
    >
      <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="notebook-rule-b flex items-center justify-between pb-5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-heading text-xs font-bold tracking-widest text-ink uppercase transition-colors hover:text-orange sm:text-sm"
          >
            <span aria-hidden="true">←</span>
            <span>Home</span>
          </Link>

          <span className="font-heading text-xs font-bold tracking-widest text-ballpoint uppercase sm:text-sm">
            {posts.length} {posts.length === 1 ? "Post" : "Posts"}
          </span>
        </div>

        <header className="border-b-2 border-ink pt-8 pb-8 sm:pt-10 sm:pb-10">
          <h1 className="inline-block font-heading text-4xl font-bold tracking-tight text-ink uppercase sm:text-6xl">
            Blog
            <HandDrawnUnderline className="mt-1" />
          </h1>
        </header>

        <div className="divide-y divide-ink/20">
          {posts.map((post) => (
            <article key={post.slug} className="py-8 sm:py-10">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm">
                <span className="font-heading font-bold tracking-widest text-ballpoint uppercase">
                  {post.numberLabel}
                </span>
                {post.date && (
                  <>
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-orange"
                    />
                    <time
                      dateTime={post.date}
                      className="font-heading font-semibold tracking-wider text-ink/70"
                    >
                      {post.date}
                    </time>
                  </>
                )}
                {post.projectSlug && (
                  <>
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-orange"
                    />
                    <Link
                      href={`/projects/${post.projectSlug}`}
                      className="font-heading font-bold tracking-wider text-ballpoint transition-colors hover:text-orange"
                    >
                      {post.projectTitle ?? post.projectSlug}
                    </Link>
                  </>
                )}
              </div>

              {/* Normal sentence-case title at smaller size and comfortable reading width */}
              <h2 className="mt-2.5 max-w-[60ch] font-heading text-xl leading-snug font-bold tracking-tight text-ink sm:text-2xl">
                <Link
                  href={`/blog/${post.slug}`}
                  className="transition-colors hover:text-orange"
                >
                  {post.title}
                </Link>
              </h2>

              <p className="mt-2 max-w-[62ch] text-base leading-relaxed text-ink/85">
                {post.summary}
              </p>

              <div className="mt-4">
                <Link
                  href={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-1.5 font-heading text-xs font-bold tracking-widest text-ink uppercase transition-colors hover:text-orange sm:text-sm"
                >
                  <span>Read post</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
