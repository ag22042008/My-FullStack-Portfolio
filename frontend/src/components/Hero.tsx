"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { HandDrawnUnderline } from "./HandDrawnUnderline";

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const backdropTextY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [0, 22]
  );

  const cardParallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [0, 28]
  );

  const portraitParallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [0, 14]
  );

  const easeOut = [0.22, 1, 0.36, 1] as const;

  const portraitFrameReveal = {
    initial: prefersReducedMotion
      ? (false as const)
      : { opacity: 0, y: 42, scale: 0.93, rotate: 2.5 },
    animate: { opacity: 1, y: 0, scale: 1, rotate: -1.5 },
    transition: prefersReducedMotion
      ? { duration: 0 }
      : { duration: 0.85, delay: 0.08, ease: easeOut },
  };

  const portraitPhotoReveal = {
    initial: prefersReducedMotion
      ? (false as const)
      : { opacity: 0, scale: 1.08, clipPath: "inset(12% 0% 0% 0%)" },
    animate: { opacity: 1, scale: 1, clipPath: "inset(0% 0% 0% 0%)" },
    transition: prefersReducedMotion
      ? { duration: 0 }
      : { duration: 0.95, delay: 0.16, ease: easeOut },
  };

  const tapeLeftReveal = {
    initial: prefersReducedMotion
      ? (false as const)
      : { opacity: 0, y: -10, scale: 0.92, rotate: -6 },
    animate: { opacity: 1, y: 0, scale: 1, rotate: -6 },
    transition: prefersReducedMotion
      ? { duration: 0 }
      : { duration: 0.4, delay: 0.52, ease: easeOut },
  };

  const tapeRightReveal = {
    initial: prefersReducedMotion
      ? (false as const)
      : { opacity: 0, y: -10, scale: 0.92, rotate: 6 },
    animate: { opacity: 1, y: 0, scale: 1, rotate: 6 },
    transition: prefersReducedMotion
      ? { duration: 0 }
      : { duration: 0.4, delay: 0.62, ease: easeOut },
  };

  const fadeUp = (delay: number) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: 0.5,
            delay,
            ease: [0.22, 1, 0.36, 1] as const,
          },
        };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-heading"
      className="hero-orange-grid surface-orange relative overflow-x-clip border-b border-ink/20 text-cream lg:h-[calc(100svh-4rem)] lg:min-h-[540px] lg:overflow-hidden"
    >
      {/* Single accessible heading read by screen readers as "Aditya Gupta" */}
      <h1 id="hero-heading" className="sr-only">
        Aditya Gupta
      </h1>

      {/* DESKTOP FADED BACKGROUND "GUPTA" — ALMOST FULL WIDTH, HEAD OVERLAPS IT (z-10) */}
      <motion.div
        aria-hidden="true"
        style={{ y: backdropTextY }}
        {...fadeUp(0)}
        className="pointer-events-none absolute inset-x-0 top-2 z-10 hidden justify-center overflow-hidden px-3 select-none lg:flex xl:top-3"
      >
        <span className="block w-full text-center font-heading text-[24.5vw] leading-[0.78] font-bold tracking-[-0.04em] whitespace-nowrap text-cream/[0.17] uppercase">
          Gupta
        </span>
      </motion.div>

      {/* DESKTOP CENTER PORTRAIT — TAPED FRAME WITH SMOOTH ENTRANCE REVEAL, ANCHORED NEAR BOTTOM (z-20) */}
      <motion.div
        style={{ y: portraitParallaxY }}
        className="pointer-events-none absolute inset-x-0 bottom-2 z-20 hidden h-[82%] justify-center select-none lg:flex xl:bottom-3"
      >
        <motion.figure
          {...portraitFrameReveal}
          className="relative h-full border-2 border-ink bg-white p-2.5 shadow-[8px_8px_0px_0px_#120D0B] xl:p-3"
        >
          {/* Top-left masking tape */}
          <motion.span
            aria-hidden="true"
            {...tapeLeftReveal}
            className="pointer-events-none absolute -top-3 left-6 z-10 h-5 w-20 border border-ink/15 bg-[#EAD8C0]/90 shadow-2xs"
          />
          {/* Top-right masking tape */}
          <motion.span
            aria-hidden="true"
            {...tapeRightReveal}
            className="pointer-events-none absolute -top-2.5 right-6 z-10 h-5 w-16 border border-ink/15 bg-[#EAD8C0]/90 shadow-2xs"
          />
          <div className="h-full overflow-hidden border border-ink/15 bg-white">
            <motion.div {...portraitPhotoReveal} className="h-full">
              <Image
                src="/My Sketch.jpeg"
                alt="Portrait photo of Aditya Gupta"
                width={1086}
                height={1448}
                priority
                sizes="(min-width: 1280px) 460px, 380px"
                className="block h-full w-auto max-w-none select-none"
              />
            </motion.div>
          </div>
        </motion.figure>
      </motion.div>

      {/* FOREGROUND CONTENT (z-30) */}
      <div className="relative z-30 mx-auto flex h-full w-full max-w-7xl flex-col px-5 pt-5 pb-10 sm:px-8 sm:pt-7 sm:pb-12 lg:py-0">
        {/* MOBILE / TABLET STAGE (< lg): Faded GUPTA behind head, tilted taped notebook page centered, ADITYA at bottom-left below face */}
        <div className="relative flex flex-col lg:hidden">
          <div className="relative mx-auto flex w-full justify-center pt-6">
            {/* Almost full-width faded GUPTA behind head */}
            <motion.span
              aria-hidden="true"
              {...fadeUp(0)}
              className="pointer-events-none absolute inset-x-0 top-1 z-10 text-center font-heading text-[24vw] leading-[0.8] font-bold tracking-[-0.04em] whitespace-nowrap text-cream/[0.18] uppercase select-none"
            >
              Gupta
            </motion.span>

            {/* Unstretched, uncropped taped portrait photo with smooth entrance reveal */}
            <div className="relative z-20">
              <motion.figure
                {...portraitFrameReveal}
                className="relative w-60 border-2 border-ink bg-white p-2 shadow-[6px_6px_0px_0px_#120D0B] sm:w-72 sm:p-2.5"
              >
                <motion.span
                  aria-hidden="true"
                  {...tapeLeftReveal}
                  className="pointer-events-none absolute -top-2.5 left-4 z-10 h-4 w-16 border border-ink/15 bg-[#EAD8C0]/90 shadow-2xs"
                />
                <motion.span
                  aria-hidden="true"
                  {...tapeRightReveal}
                  className="pointer-events-none absolute -top-2 right-4 z-10 h-4 w-14 border border-ink/15 bg-[#EAD8C0]/90 shadow-2xs"
                />
                <div className="overflow-hidden border border-ink/15 bg-white">
                  <motion.div {...portraitPhotoReveal}>
                    <Image
                      src="/My Sketch.jpeg"
                      alt="Portrait photo of Aditya Gupta"
                      width={1086}
                      height={1448}
                      priority
                      sizes="(max-width: 640px) 240px, 288px"
                      className="block h-auto w-full select-none"
                    />
                  </motion.div>
                </div>
              </motion.figure>
            </div>
          </div>

          {/* Solid cream ADITYA at bottom-left in front, overlapping only bottom corner of paper (well below face) */}
          <motion.div
            aria-hidden="true"
            {...fadeUp(0.12)}
            className="relative z-30 -mt-8 self-start select-none sm:-mt-10"
          >
            <span className="block font-heading text-[clamp(3.35rem,15.5vw,5.75rem)] leading-[0.84] font-bold tracking-[-0.04em] text-cream uppercase drop-shadow-[0_4px_16px_rgba(18,13,11,0.24)]">
              Aditya
            </span>
          </motion.div>
        </div>

        {/* DESKTOP THREE-ZONE GRID + MOBILE STACK BELOW PORTRAIT */}
        <div className="mt-5 flex flex-col gap-7 lg:mt-0 lg:grid lg:h-full lg:grid-cols-12 lg:gap-8">
          {/* LEFT COLUMN: Middle-left intro + buttons, and Bottom-left large solid cream ADITYA */}
          <div className="flex flex-col lg:col-span-6 lg:h-full">
            {/* Middle-left intro & CTA buttons */}
            <div className="lg:my-auto lg:pt-10">
              <motion.p
                {...fadeUp(0.14)}
                className="max-w-sm text-[1.2rem] leading-snug font-bold text-cream sm:max-w-md sm:text-[1.3rem] lg:max-w-[19.5rem] xl:max-w-[22.5rem] xl:text-[1.35rem]"
              >
                I build agentic AI, RAG and LLM apps with Python and FastAPI.
              </motion.p>

              <motion.div
                {...fadeUp(0.2)}
                className="mt-5 flex flex-wrap items-center gap-3.5"
              >
                <a
                  href="#projects"
                  className="inline-flex min-h-11 items-center justify-center border-2 border-ink bg-ink px-5 py-2.5 font-heading text-sm font-bold tracking-wider text-cream uppercase shadow-[4px_4px_0px_0px_#F6EFE7] transition-all duration-150 hover:border-cream hover:bg-cream hover:text-ink hover:shadow-[2px_2px_0px_0px_#120D0B] sm:text-base"
                >
                  View projects
                </a>

                <a
                  href="/resume.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center gap-2 border-2 border-ink bg-cream px-5 py-2.5 font-heading text-sm font-bold tracking-wider text-ink uppercase transition-colors duration-150 hover:border-cream hover:bg-ink hover:text-cream sm:text-base"
                >
                  <span>Resume</span>
                  <span aria-hidden="true" className="text-base leading-none">
                    ↗
                  </span>
                </a>
              </motion.div>
            </div>

            {/* Bottom-left large solid cream ADITYA on desktop (in front, well below face) */}
            <motion.div
              aria-hidden="true"
              {...fadeUp(0.12)}
              className="hidden pb-5 select-none lg:block xl:pb-6"
            >
              <span className="block font-heading text-[clamp(4.5rem,9.2vw,8.5rem)] leading-[0.82] font-bold tracking-[-0.04em] text-cream uppercase drop-shadow-[0_6px_22px_rgba(18,13,11,0.25)]">
                Aditya
              </span>
            </motion.div>
          </div>

          {/* RIGHT COLUMN: Middle-right small card with top part of sketch-about.jpg (face visible), "AI Engineer" and Contact link */}
          <div className="lg:col-span-6 lg:flex lg:h-full lg:items-center lg:justify-end">
            <motion.aside
              aria-label="Role and quick contact"
              style={{ y: cardParallaxY }}
              {...fadeUp(0.22)}
              className="surface-cream relative w-full max-w-[19rem] border-2 border-ink bg-cream p-3 text-ink shadow-[5px_5px_0px_0px_#120D0B] lg:max-w-[13.75rem] xl:max-w-[14.75rem] xl:p-3.5"
            >
              {/* Notebook masking-tape accent */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-2.5 left-1/2 z-10 h-4 w-16 -translate-x-1/2 -rotate-2 border border-ink/12 bg-[#EAD8C0]/90 shadow-2xs"
              />

              <div className="flex items-center gap-3.5 lg:block">
                {/* sketch-smile.jpg with face and glasses fully visible */}
                <div className="relative h-36 w-28 shrink-0 overflow-hidden border border-ink/15 bg-white sm:h-40 sm:w-32 lg:h-48 lg:w-full xl:h-52">
                  <Image
                    src="/sketch-smile.jpg"
                    alt="Smiling notebook ink sketch of Aditya Gupta"
                    fill
                    sizes="(min-width: 1024px) 220px, 128px"
                    className="object-cover object-top select-none"
                  />
                </div>

                <div className="min-w-0 flex-1 lg:mt-3">
                  <p className="inline-block font-heading text-base font-bold tracking-wide text-ink uppercase xl:text-lg">
                    AI Engineer
                    <HandDrawnUnderline className="mt-0.5" />
                  </p>

                  <div className="notebook-rule-t mt-2 pt-2">
                    <a
                      href="#contact"
                      className="group inline-flex items-center gap-1.5 font-heading text-xs font-bold tracking-widest text-ballpoint uppercase transition-colors hover:text-orange sm:text-sm"
                    >
                      <span>Contact</span>
                      <span
                        aria-hidden="true"
                        className="transition-transform duration-150 group-hover:translate-x-0.5"
                      >
                        →
                      </span>
                    </a>
                  </div>
                </div>
              </div>
            </motion.aside>
          </div>
        </div>
      </div>
    </section>
  );
}
