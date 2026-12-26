"use client";

import { motion, useReducedMotion } from "framer-motion";
import { HandDrawnUnderline } from "./HandDrawnUnderline";

type SkillGroup = {
  category: string;
  items: string[];
};

const SKILL_GROUPS: SkillGroup[] = [
  {
    category: "Languages",
    items: ["Python", "SQL (MySQL)", "Java"],
  },
  {
    category: "Gen AI and Agents",
    items: [
      "LangChain",
      "LangGraph",
      "RAG",
      "ChromaDB",
      "Multi-Agent Systems",
      "Tool Calling",
      "Structured LLM Outputs",
      "Prompt Engineering",
      "Groq",
      "Mistral AI",
      "Gemini",
    ],
  },
  {
    category: "ML and Deep Learning",
    items: [
      "Scikit-learn",
      "TensorFlow",
      "Keras",
      "Hugging Face",
      "Model Evaluation",
    ],
  },
  {
    category: "Audio and Vision",
    items: ["Whisper", "prosody analysis", "MediaPipe"],
  },
  {
    category: "Tools and Deployment",
    items: [
      "FastAPI",
      "Streamlit",
      "Docker",
      "Render",
      "Git",
      "GitHub",
      "Pandas",
      "NumPy",
    ],
  },
];

export function SkillsSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="surface-cream scroll-mt-16 border-b border-ink/20 bg-cream text-ink"
    >
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
        <div className="border-b-2 border-ink pb-6 sm:pb-8">
          <p className="font-heading text-xs font-bold tracking-widest text-ballpoint uppercase sm:text-sm">
            04 / Toolkit
          </p>
          <h2
            id="skills-heading"
            className="mt-2 inline-block font-heading text-4xl font-bold tracking-tight text-ink uppercase sm:text-6xl lg:text-7xl"
          >
            Skills
            <HandDrawnUnderline className="mt-1" />
          </h2>
        </div>

        <div className="divide-y divide-ink/20">
          {SKILL_GROUPS.map((group, index) => (
            <motion.div
              key={group.category}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              whileInView={
                prefersReducedMotion ? undefined : { opacity: 1, y: 0 }
              }
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.4,
                delay: prefersReducedMotion ? 0 : index * 0.04,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="grid grid-cols-1 gap-4 py-7 sm:py-9 lg:grid-cols-12 lg:items-start lg:gap-8"
            >
              <div className="flex items-center gap-3 lg:col-span-4">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 bg-orange"
                />
                <h3 className="font-heading text-lg font-bold tracking-wide text-ink uppercase sm:text-xl">
                  {group.category}
                </h3>
              </div>

              <ul
                aria-label={group.category}
                className="flex flex-wrap gap-2.5 lg:col-span-8"
              >
                {group.items.map((skill) => (
                  <li
                    key={skill}
                    className="border border-ballpoint/40 bg-cream px-3 py-1.5 font-heading text-xs font-semibold tracking-wider text-ballpoint sm:text-sm"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
