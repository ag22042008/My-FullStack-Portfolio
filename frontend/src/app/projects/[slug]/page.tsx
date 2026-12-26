import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HandDrawnUnderline } from "@/components/HandDrawnUnderline";
import { getPostByProjectSlug } from "@/lib/blog";
import { getAllProjects, getProjectBySlug } from "@/lib/projects";

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllProjects().map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    return { title: "Project Not Found" };
  }

  return {
    title: project.title,
    description: project.summary,
    alternates: {
      canonical: `/projects/${project.slug}`,
    },
    openGraph: {
      type: "article",
      url: `/projects/${project.slug}`,
      title: `${project.title} — Aditya Gupta`,
      description: project.summary,
      ...(project.image
        ? {
            images: [
              {
                url: project.image,
                width: project.imageWidth,
                height: project.imageHeight,
                alt: `${project.title} screenshot`,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} — Aditya Gupta`,
      description: project.summary,
      ...(project.image ? { images: [project.image] } : {}),
    },
  };
}

async function ProjectDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const projects = getAllProjects();
  const currentIndex = projects.findIndex((p) => p.slug === slug);

  if (currentIndex === -1) {
    notFound();
  }

  const project = projects[currentIndex];
  const relatedPost = getPostByProjectSlug(project.slug);
  const prevProject = currentIndex > 0 ? projects[currentIndex - 1] : null;
  const nextProject =
    currentIndex < projects.length - 1 ? projects[currentIndex + 1] : null;

  const metaLine = [project.subtitle, project.badge]
    .filter(Boolean)
    .join(" · ");

  return (
    <article className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        {/* Top breadcrumb strip */}
        <div className="notebook-rule-b flex flex-wrap items-center justify-between gap-4 pb-5">
          <Link
            href="/#projects"
            className="inline-flex items-center gap-2 font-heading text-xs font-bold tracking-widest text-ink uppercase transition-colors hover:text-orange sm:text-sm"
          >
            <span aria-hidden="true">←</span>
            <span>Selected work</span>
          </Link>

          <span className="font-heading text-xs font-bold tracking-widest text-ballpoint uppercase sm:text-sm">
            Project {project.numberLabel}
          </span>
        </div>

        {/* Project header */}
        <header className="border-b-2 border-ink pt-8 pb-8 sm:pt-10 sm:pb-10">
          {metaLine && (
            <p className="font-heading text-xs font-bold tracking-widest text-ballpoint uppercase sm:text-sm">
              {metaLine}
            </p>
          )}

          <h1 className="mt-2 inline-block font-heading text-4xl leading-[0.95] font-bold tracking-tight text-ink uppercase sm:text-6xl lg:text-7xl">
            {project.title}
            <HandDrawnUnderline className="mt-1.5" />
          </h1>

          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-ink/90 sm:text-xl">
            {project.summary}
          </p>

          {(project.liveUrl || project.codeUrl || relatedPost) && (
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center gap-2 border-2 border-ink bg-ink px-5 py-2.5 font-heading text-xs font-bold tracking-wider text-cream uppercase shadow-[4px_4px_0px_0px_#D9481C] transition-all duration-150 hover:border-orange hover:bg-orange hover:shadow-[2px_2px_0px_0px_#120D0B] sm:text-sm"
                >
                  <span>Live project</span>
                  <span aria-hidden="true">↗</span>
                </a>
              )}

              {project.codeUrl && (
                <a
                  href={project.codeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center gap-2 border-2 border-ballpoint bg-cream px-5 py-2.5 font-heading text-xs font-bold tracking-wider text-ballpoint uppercase transition-colors duration-150 hover:border-orange hover:text-orange sm:text-sm"
                >
                  <span>Source code</span>
                  <span aria-hidden="true">↗</span>
                </a>
              )}

              {relatedPost && (
                <Link
                  href={`/blog/${relatedPost.slug}`}
                  className="inline-flex min-h-11 items-center justify-center gap-2 border-2 border-ink bg-cream px-5 py-2.5 font-heading text-xs font-bold tracking-wider text-ink uppercase transition-colors duration-150 hover:border-orange hover:text-orange sm:text-sm"
                >
                  <span>Read blog post</span>
                  <span aria-hidden="true">→</span>
                </Link>
              )}
            </div>
          )}
        </header>

        {/* Optional screenshot showcase — hidden cleanly when image file is absent */}
        {project.image && (
          <div className="mt-10 border-2 border-ink bg-white p-3 shadow-[6px_6px_0px_0px_#120D0B] sm:p-4">
            <div className="w-full overflow-hidden border border-ink/15 bg-cream">
              <Image
                src={project.image}
                alt={`${project.title} screenshot`}
                width={project.imageWidth}
                height={project.imageHeight}
                priority
                sizes="(min-width: 1152px) 1100px, 100vw"
                className="block h-auto w-full"
              />
            </div>
          </div>
        )}

        {/* Details & Stack grid */}
        <div className="grid grid-cols-1 gap-10 py-10 sm:py-14 lg:grid-cols-12 lg:items-start">
          {/* Main highlights column on plain cream background */}
          <section
            aria-labelledby="project-details-heading"
            className="lg:col-span-7"
          >
            <h2
              id="project-details-heading"
              className="notebook-rule-b pb-3 font-heading text-sm font-bold tracking-widest text-ballpoint uppercase sm:text-base"
            >
              Architecture &amp; Highlights
            </h2>

            <ul className="mt-6 space-y-4">
              {project.highlights.map((item, idx) => (
                <li
                  key={item}
                  className="flex items-start gap-4 text-base leading-relaxed text-ink/90 sm:text-lg"
                >
                  <span className="mt-0.5 shrink-0 font-heading text-xs font-bold tracking-widest text-orange uppercase sm:text-sm">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Taped notebook sidebar card */}
          <aside
            aria-label="Project tech stack and links"
            className="relative border-2 border-ink bg-cream p-5 shadow-[6px_6px_0px_0px_#120D0B] sm:p-6 lg:col-span-5"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-2.5 left-1/2 z-10 h-4 w-20 -translate-x-1/2 -rotate-2 border border-ink/12 bg-[#EAD8C0]/90 shadow-2xs"
            />

            <h2 className="font-heading text-sm font-bold tracking-widest text-ink uppercase">
              Tech stack
            </h2>

            <ul className="mt-4 flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <li
                  key={tech}
                  className="border border-ballpoint/35 bg-cream px-2.5 py-1 font-heading text-xs font-semibold tracking-wider text-ballpoint uppercase"
                >
                  {tech}
                </li>
              ))}
            </ul>

            {(project.liveUrl || project.codeUrl || relatedPost) && (
              <div className="notebook-rule-t mt-6 pt-5">
                <h2 className="font-heading text-sm font-bold tracking-widest text-ink uppercase">
                  Links &amp; Write-up
                </h2>
                <div className="mt-3 flex flex-col gap-2.5">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-between font-heading text-sm font-bold tracking-wider text-ballpoint uppercase transition-colors hover:text-orange"
                    >
                      <span>Live deployment</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  )}
                  {project.codeUrl && (
                    <a
                      href={project.codeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-between font-heading text-sm font-bold tracking-wider text-ballpoint uppercase transition-colors hover:text-orange"
                    >
                      <span>GitHub repository</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  )}
                  {relatedPost && (
                    <Link
                      href={`/blog/${relatedPost.slug}`}
                      className="inline-flex items-center justify-between font-heading text-sm font-bold tracking-wider text-orange uppercase transition-colors hover:text-ballpoint"
                    >
                      <span>Blog post</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  )}
                </div>
              </div>
            )}
          </aside>
        </div>

        {/* Previous / Next project navigation */}
        <nav
          aria-label="More projects"
          className="notebook-rule-t flex flex-col gap-4 pt-8 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            {prevProject ? (
              <Link
                href={`/projects/${prevProject.slug}`}
                className="group inline-flex flex-col"
              >
                <span className="font-heading text-xs font-semibold tracking-widest text-ballpoint uppercase">
                  ← Previous project
                </span>
                <span className="mt-1 font-heading text-xl font-bold tracking-tight text-ink uppercase transition-colors group-hover:text-orange sm:text-2xl">
                  {prevProject.title}
                </span>
              </Link>
            ) : (
              <Link
                href="/#projects"
                className="font-heading text-xs font-bold tracking-widest text-ballpoint uppercase transition-colors hover:text-orange sm:text-sm"
              >
                ← Back to selected work
              </Link>
            )}
          </div>

          <div className="sm:text-right">
            {nextProject ? (
              <Link
                href={`/projects/${nextProject.slug}`}
                className="group inline-flex flex-col sm:items-end"
              >
                <span className="font-heading text-xs font-semibold tracking-widest text-ballpoint uppercase">
                  Next project →
                </span>
                <span className="mt-1 font-heading text-xl font-bold tracking-tight text-ink uppercase transition-colors group-hover:text-orange sm:text-2xl">
                  {nextProject.title}
                </span>
              </Link>
            ) : (
              <Link
                href="/#projects"
                className="font-heading text-xs font-bold tracking-widest text-ballpoint uppercase transition-colors hover:text-orange sm:text-sm"
              >
                All selected work →
              </Link>
            )}
          </div>
        </nav>
      </article>
  );
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  return (
    <main
      id="main-content"
      className="surface-cream min-h-[calc(100svh-4rem)] bg-cream text-ink"
    >
      <ProjectDetailContent params={params} />
    </main>
  );
}
