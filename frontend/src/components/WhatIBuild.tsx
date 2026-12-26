"use client";

import { motion, useReducedMotion } from "framer-motion";
import { HandDrawnUnderline } from "./HandDrawnUnderline";

const PILLARS = [
  { number: "01", title: "AI agents" },
  { number: "02", title: "RAG systems" },
  { number: "03", title: "FastAPI backends" },
];

export function WhatIBuild() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      aria-labelledby="what-i-build-heading"
      className="surface-cream border-b border-ink/20 bg-cream text-ink"
    >
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
        <div className="border-b-2 border-ink pb-6 sm:pb-8">
          <p className="font-heading text-xs font-bold tracking-widest text-ballpoint uppercase sm:text-sm">
            03 / Core Focus
          </p>
          <h2
            id="what-i-build-heading"
            className="mt-2 inline-block font-heading text-4xl font-bold tracking-tight text-ink uppercase sm:text-6xl lg:text-7xl"
          >
            What I build
            <HandDrawnUnderline className="mt-1" />
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3 sm:mt-12">
          {PILLARS.map((pillar, index) => (
            <motion.div
              key={pillar.title}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={
                prefersReducedMotion ? undefined : { opacity: 1, y: 0 }
              }
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.4,
                delay: prefersReducedMotion ? 0 : index * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex flex-col justify-between border-2 border-ink bg-cream p-6 shadow-[5px_5px_0px_0px_#D9481C] sm:p-8"
            >
              <span className="font-heading text-sm font-bold tracking-widest text-ballpoint uppercase">
                {pillar.number}
              </span>

              <h3 className="mt-8 font-heading text-3xl leading-none font-bold tracking-tight text-ink uppercase sm:text-4xl">
                {pillar.title}
              </h3>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
