"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import type { MoreProject, Project } from "@/lib/projects";
import { HandDrawnUnderline } from "./HandDrawnUnderline";

type SelectedWorkProps = {
  projects: Project[];
  moreProjects: MoreProject[];
};

export function SelectedWork({ projects, moreProjects }: SelectedWorkProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="projects"
      aria-labelledby="selected-work-heading"
      className="surface-cream scroll-mt-16 border-b border-ink/20 bg-cream text-ink"
    >
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
        {/* Section header */}
        <div className="border-b-2 border-ink pb-6 sm:pb-8">
          <p className="font-heading text-xs font-bold tracking-widest text-ballpoint uppercase sm:text-sm">
            01 / Portfolio Index
          </p>
          <h2
            id="selected-work-heading"
            className="mt-2 inline-block font-heading text-4xl font-bold tracking-tight text-ink uppercase sm:text-6xl lg:text-7xl"
          >
            Selected work
            <HandDrawnUnderline className="mt-1" />
          </h2>
        </div>

        {/* Three large project rows */}
        <div className="divide-y divide-ink/20">
          {projects.map((project, index) => {
            const metaLine = [project.subtitle, project.badge]
              .filter(Boolean)
              .join(" · ");

            return (
              <motion.article
                key={project.slug}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                whileInView={
                  prefersReducedMotion ? undefined : { opacity: 1, y: 0 }
                }
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.45,
                  delay: prefersReducedMotion ? 0 : index * 0.05,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="py-10 sm:py-14"
              >
                {/* Row top index + ballpoint metadata */}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-heading text-sm font-bold tracking-widest text-ballpoint uppercase sm:text-base">
                    {project.numberLabel}
                  </span>
                  {metaLine && (
                    <>
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-orange"
                      />
                      <span className="font-heading text-xs font-semibold tracking-wider text-ballpoint uppercase sm:text-sm">
                        {metaLine}
                      </span>
                    </>
                  )}
                </div>

                {/* Main row grid */}
                <div className="mt-4 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
                  <div className="lg:col-span-7">
                    <h3 className="font-heading text-3xl leading-[0.96] font-bold tracking-tight text-ink uppercase sm:text-5xl lg:text-[3.35rem]">
                      <Link
                        href={`/projects/${project.slug}`}
                        className="group inline-flex items-baseline gap-3 transition-colors hover:text-orange"
                      >
                        <span>{project.title}</span>
                        <span
                          aria-hidden="true"
                          className="text-2xl text-orange transition-transform duration-150 group-hover:translate-x-1 sm:text-4xl"
                        >
                          →
                        </span>
                      </Link>
                    </h3>

                    <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink/90 sm:text-lg">
                      {project.summary}
                    </p>

                    {project.highlights.length > 0 && (
                      <ul className="mt-4 max-w-2xl space-y-2 text-sm leading-relaxed text-ink/85 sm:text-base">
                        {project.highlights.map((item) => (
                          <li key={item} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className="mt-0.5 font-heading font-bold text-orange"
                            >
                              —
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* Stack tags */}
                    <ul
                      aria-label={`${project.title} tech stack`}
                      className="mt-6 flex flex-wrap gap-2"
                    >
                      {project.stack.map((tech) => (
                        <li
                          key={tech}
                          className="border border-ballpoint/35 bg-cream px-2.5 py-1 font-heading text-xs font-semibold tracking-wider text-ballpoint uppercase"
                        >
                          {tech}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Right column: optional screenshot (hidden if missing) + action buttons */}
                  <div className="flex flex-col gap-5 lg:col-span-5 lg:items-end">
                    {project.image && (
                      <Link
                        href={`/projects/${project.slug}`}
                        aria-label={`Open ${project.title} project page`}
                        className="block w-full overflow-hidden border-2 border-ink bg-white p-2 shadow-[5px_5px_0px_0px_#120D0B] transition-transform duration-150 hover:-translate-y-0.5"
                      >
                        <div className="w-full overflow-hidden border border-ink/12 bg-cream">
                          <Image
                            src={project.image}
                            alt={`${project.title} preview`}
                            width={project.imageWidth}
                            height={project.imageHeight}
                            sizes="(min-width: 1024px) 500px, 100vw"
                            className="block h-auto w-full"
                          />
                        </div>
                      </Link>
                    )}

                    <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                      <Link
                        href={`/projects/${project.slug}`}
                        className="inline-flex min-h-11 items-center justify-center gap-2 border-2 border-ink bg-ink px-4 py-2.5 font-heading text-xs font-bold tracking-wider text-cream uppercase shadow-[3px_3px_0px_0px_#D9481C] transition-all duration-150 hover:border-orange hover:bg-orange hover:shadow-[2px_2px_0px_0px_#120D0B] sm:px-5 sm:text-sm"
                      >
                        <span>Project page</span>
                        <span aria-hidden="true">→</span>
                      </Link>

                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 items-center justify-center gap-1.5 border-2 border-ink bg-cream px-4 py-2.5 font-heading text-xs font-bold tracking-wider text-ink uppercase transition-colors duration-150 hover:border-orange hover:text-orange sm:text-sm"
                        >
                          <span>Live</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      )}

                      {project.codeUrl && (
                        <a
                          href={project.codeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 items-center justify-center gap-1.5 border-2 border-ballpoint bg-cream px-4 py-2.5 font-heading text-xs font-bold tracking-wider text-ballpoint uppercase transition-colors duration-150 hover:border-orange hover:text-orange sm:text-sm"
                        >
                          <span>Code</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* More projects — small cards (no images), linking directly to GitHub */}
        {moreProjects.length > 0 && (
          <div className="mt-12 border-t-2 border-ink pt-10 sm:mt-16 sm:pt-14">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
              <div>
                <p className="font-heading text-xs font-bold tracking-widest text-ballpoint uppercase sm:text-sm">
                  Archive / Open Source
                </p>
                <h3 className="mt-1 font-heading text-2xl font-bold tracking-tight text-ink uppercase sm:text-3xl">
                  More projects
                </h3>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {moreProjects.map((item, idx) => (
                <motion.a
                  key={item.title}
                  href={item.codeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                  whileInView={
                    prefersReducedMotion ? undefined : { opacity: 1, y: 0 }
                  }
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.35,
                    delay: prefersReducedMotion ? 0 : idx * 0.04,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="group flex flex-col justify-between border-2 border-ink bg-cream p-5 text-ink shadow-[4px_4px_0px_0px_#120D0B] transition-all duration-150 hover:-translate-y-0.5 hover:border-orange hover:shadow-[4px_4px_0px_0px_#D9481C]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-heading text-xs font-bold tracking-widest text-ballpoint uppercase">
                        {item.numberLabel}
                      </span>
                      <span className="font-heading text-xs font-bold tracking-widest text-ballpoint uppercase transition-colors group-hover:text-orange">
                        GitHub ↗
                      </span>
                    </div>

                    <h4 className="mt-3 font-heading text-lg leading-snug font-bold tracking-tight text-ink uppercase transition-colors group-hover:text-orange sm:text-xl">
                      {item.title}
                    </h4>

                    <p className="mt-2 text-sm leading-relaxed text-ink/85 sm:text-base">
                      {item.summary}
                    </p>
                  </div>
                </motion.a>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
