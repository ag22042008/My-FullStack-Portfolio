"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { HandDrawnUnderline } from "./HandDrawnUnderline";

const EXPERIENCE_BULLETS = [
  "Built and shipped MinuteMind, a meeting-intelligence tool on the Groq Whisper API, saving 30+ minutes of review per meeting across 15+ meetings.",
  "Designed map-reduce summarization that handles meetings up to 3 hours.",
  "Added a RAG chatbot over transcripts, with action items and key decisions extracted in one pass.",
];

const CERTIFICATIONS_AND_ACHIEVEMENTS = [
  "Programming in Java, NPTEL (IIT Kharagpur), Elite, 90%, 2026",
  "IBM Data Science with Python and MySQL, Coursera, 2025",
  "Applied Deep Learning, NIT Kurukshetra, 2025",
  "Selected for the internal round of Smart India Hackathon with a team ML project",
  "350+ DSA problems solved on Codeforces and other platforms",
];

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const sketchParallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [-14, 24]
  );

  const revealProps = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 20 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.15 },
        transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
      };

  const easeOut = [0.22, 1, 0.36, 1] as const;
  const portraitViewport = { once: true, amount: 0.2 } as const;

  const portraitFrameReveal = {
    initial: prefersReducedMotion
      ? { opacity: 1, y: 0, scale: 1, rotate: -1.25 }
      : { opacity: 0, y: 42, scale: 0.93, rotate: 2.5 },
    whileInView: { opacity: 1, y: 0, scale: 1, rotate: -1.25 },
    viewport: portraitViewport,
    transition: prefersReducedMotion
      ? { duration: 0 }
      : { duration: 0.85, delay: 0.08, ease: easeOut },
  };

  const portraitPhotoReveal = {
    initial: prefersReducedMotion
      ? { opacity: 1, scale: 1, clipPath: "inset(0% 0% 0% 0%)" }
      : { opacity: 0, scale: 1.08, clipPath: "inset(12% 0% 0% 0%)" },
    whileInView: { opacity: 1, scale: 1, clipPath: "inset(0% 0% 0% 0%)" },
    viewport: portraitViewport,
    transition: prefersReducedMotion
      ? { duration: 0 }
      : { duration: 0.95, delay: 0.16, ease: easeOut },
  };

  const tapeLeftReveal = {
    initial: prefersReducedMotion
      ? { opacity: 1, y: 0, scale: 1, rotate: -6 }
      : { opacity: 0, y: -10, scale: 0.92, rotate: -6 },
    whileInView: { opacity: 1, y: 0, scale: 1, rotate: -6 },
    viewport: portraitViewport,
    transition: prefersReducedMotion
      ? { duration: 0 }
      : { duration: 0.4, delay: 0.52, ease: easeOut },
  };

  const tapeRightReveal = {
    initial: prefersReducedMotion
      ? { opacity: 1, y: 0, scale: 1, rotate: 6 }
      : { opacity: 0, y: -10, scale: 0.92, rotate: 6 },
    whileInView: { opacity: 1, y: 0, scale: 1, rotate: 6 },
    viewport: portraitViewport,
    transition: prefersReducedMotion
      ? { duration: 0 }
      : { duration: 0.4, delay: 0.62, ease: easeOut },
  };

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-labelledby="about-heading"
      className="surface-cream scroll-mt-16 overflow-x-clip border-b border-ink/20 bg-cream text-ink"
    >
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
        {/* Section header */}
        <div className="border-b-2 border-ink pb-6 sm:pb-8">
          <p className="font-heading text-xs font-bold tracking-widest text-ballpoint uppercase sm:text-sm">
            02 / Background
          </p>
          <h2
            id="about-heading"
            className="mt-2 inline-block font-heading text-4xl font-bold tracking-tight text-ink uppercase sm:text-6xl lg:text-7xl"
          >
            About
            <HandDrawnUnderline className="mt-1" />
          </h2>
        </div>

        {/* Main grid: Taped notebook sketch on left, About + Experience + Education on right */}
        <div className="mt-10 grid grid-cols-1 gap-12 sm:mt-14 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Taped portrait photo with scroll-triggered entrance reveal */}
          <div className="lg:col-span-5">
            <motion.div
              style={{ y: sketchParallaxY }}
              className="relative mx-auto w-full max-w-sm pt-2 sm:max-w-md lg:max-w-none"
            >
              <motion.figure
                {...portraitFrameReveal}
                className="relative border-2 border-ink bg-white p-3.5 shadow-[6px_6px_0px_0px_#120D0B] sm:p-4"
              >
                {/* Top-left masking tape strip */}
                <motion.span
                  aria-hidden="true"
                  {...tapeLeftReveal}
                  className="pointer-events-none absolute -top-3 left-6 z-10 h-6 w-24 border border-ink/12 bg-[#EAD8C0]/90 shadow-2xs sm:left-8 sm:w-28"
                />

                {/* Top-right masking tape strip */}
                <motion.span
                  aria-hidden="true"
                  {...tapeRightReveal}
                  className="pointer-events-none absolute -top-2.5 right-6 z-10 h-6 w-20 border border-ink/12 bg-[#EAD8C0]/90 shadow-2xs sm:right-8 sm:w-24"
                />

                <div className="overflow-hidden border border-ink/15 bg-white">
                  <motion.div {...portraitPhotoReveal}>
                    <Image
                      src="/My Sketch.jpeg"
                      alt="Portrait photo of Aditya Gupta"
                      width={1086}
                      height={1448}
                      sizes="(min-width: 1024px) 440px, (min-width: 640px) 420px, 360px"
                      className="block h-auto w-full select-none"
                    />
                  </motion.div>
                </div>
              </motion.figure>
            </motion.div>
          </div>

          {/* Bio, Experience, and Education on plain cream background */}
          <motion.div {...revealProps} className="lg:col-span-7">
            <p className="font-heading text-2xl leading-snug font-bold tracking-tight text-ink sm:text-3xl lg:text-[2.1rem]">
              Machine Learning developer building agentic AI and RAG systems in
              Python.
            </p>

            <div className="mt-4 inline-flex items-center gap-2.5 border border-ink/35 bg-cream px-3.5 py-2">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 shrink-0 rounded-full bg-orange"
              />
              <p className="text-sm font-semibold text-ink sm:text-base">
                Open to AI/ML engineering internships and entry-level roles.
              </p>
            </div>

            {/* Experience */}
            <div className="mt-9 border-t-2 border-ink pt-8">
              <p className="font-heading text-xs font-bold tracking-widest text-ballpoint uppercase sm:text-sm">
                Experience
              </p>

              <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
                <h3 className="font-heading text-xl font-bold tracking-tight text-ink uppercase sm:text-2xl">
                  Founding Engineer, Cognify Systems (Remote)
                </h3>
                <span className="shrink-0 font-heading text-xs font-bold tracking-widest text-orange uppercase sm:text-sm">
                  January 2026 - Present
                </span>
              </div>

              <ul className="mt-4 space-y-3 text-base leading-relaxed text-ink/90 sm:text-lg">
                {EXPERIENCE_BULLETS.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 shrink-0 font-heading font-bold text-orange"
                    >
                      —
                    </span>
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Education */}
            <div className="notebook-rule-t mt-9 pt-8">
              <p className="font-heading text-xs font-bold tracking-widest text-ballpoint uppercase sm:text-sm">
                Education
              </p>

              <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
                <div>
                  <h3 className="font-heading text-xl font-bold tracking-tight text-ink uppercase sm:text-2xl">
                    B.Tech Computer Science (Data Science)
                  </h3>
                  <p className="mt-1 text-base text-ink/85 sm:text-lg">
                    JSS Academy of Technical Education, Noida
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 sm:justify-end">
                  <span className="font-heading text-xs font-bold tracking-widest text-ballpoint uppercase sm:text-sm">
                    2023-2027
                  </span>
                  <span className="border border-ink bg-cream px-2.5 py-1 font-heading text-xs font-bold tracking-wider text-ink uppercase">
                    GPA 7.71/10
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Certifications and Achievements */}
        <motion.div
          {...revealProps}
          className="mt-14 border-t-2 border-ink pt-10 sm:mt-16"
        >
          <h3 className="font-heading text-sm font-bold tracking-widest text-ballpoint uppercase sm:text-base">
            Certifications and Achievements
          </h3>

          <ul className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {CERTIFICATIONS_AND_ACHIEVEMENTS.map((item, idx) => (
              <li
                key={item}
                className="flex items-start gap-3.5 border border-ink/20 bg-cream p-4 sm:p-5"
              >
                <span className="mt-0.5 shrink-0 font-heading text-xs font-bold tracking-widest text-orange uppercase sm:text-sm">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="text-base leading-relaxed text-ink/90">
                  {item}
                </span>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  );
}
