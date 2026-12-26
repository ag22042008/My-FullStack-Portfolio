"use client";

import { FormEvent, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { HandDrawnUnderline } from "./HandDrawnUnderline";

type SubmitState = "idle" | "sending" | "success" | "error";

export function ContactSection() {
  const prefersReducedMotion = useReducedMotion();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [status, setStatus] = useState<SubmitState>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "sending") return;

    setStatus("sending");
    setErrorMessage("");

    const apiBase = (
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
    ).replace(/\/$/, "");

    try {
      const response = await fetch(`${apiBase}/api/contact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          message,
          website,
        }),
      });

      if (!response.ok) {
        let detail = "Something went wrong while sending your message.";
        try {
          const data = await response.json();
          if (typeof data?.detail === "string") {
            detail = data.detail;
          } else if (Array.isArray(data?.detail) && data.detail[0]?.msg) {
            detail = String(data.detail[0].msg).replace(/^Value error,\s*/i, "");
          }
        } catch {
          // keep fallback detail
        }
        setErrorMessage(detail);
        setStatus("error");
        return;
      }

      setStatus("success");
      setName("");
      setEmail("");
      setMessage("");
      setWebsite("");
    } catch {
      setErrorMessage(
        "Could not reach the server. Please try again in a moment or email me directly."
      );
      setStatus("error");
    }
  };

  const revealProps = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 18 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.15 },
        transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
      };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="surface-cream scroll-mt-16 border-b border-ink/20 bg-cream text-ink"
    >
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
        {/* Section header */}
        <div className="border-b-2 border-ink pb-6 sm:pb-8">
          <p className="font-heading text-xs font-bold tracking-widest text-ballpoint uppercase sm:text-sm">
            06 / Get in touch
          </p>
          <h2
            id="contact-heading"
            className="mt-2 inline-block font-heading text-4xl font-bold tracking-tight text-ink uppercase sm:text-6xl lg:text-7xl"
          >
            Contact
            <HandDrawnUnderline className="mt-1" />
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 sm:mt-12 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Left column: direct info on plain cream */}
          <motion.div {...revealProps} className="lg:col-span-5">
            <p className="text-lg leading-relaxed text-ink/90 sm:text-xl">
              Have a question, internship opportunity, or AI/ML engineering role
              in mind? Send a note below or reach out directly.
            </p>

            <div className="notebook-rule-t mt-8 space-y-3 pt-6 text-sm sm:text-base">
              <div>
                <span className="block font-heading text-xs font-bold tracking-widest text-ballpoint uppercase">
                  Email
                </span>
                <a
                  href="mailto:coonect2adityagupta@gmail.com"
                  className="mt-1 inline-block font-semibold text-ink underline decoration-orange decoration-2 underline-offset-4 transition-colors hover:text-orange"
                >
                  coonect2adityagupta@gmail.com
                </a>
              </div>

              <div className="pt-2">
                <span className="block font-heading text-xs font-bold tracking-widest text-ballpoint uppercase">
                  Profiles
                </span>
                <div className="mt-1.5 flex flex-wrap items-center gap-5">
                  <a
                    href="https://github.com/ag22042008"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-heading text-sm font-bold tracking-wider text-ink uppercase transition-colors hover:text-orange"
                  >
                    GitHub ↗
                  </a>
                  <a
                    href="https://www.linkedin.com/in/aditya-gupta-205ba9281/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-heading text-sm font-bold tracking-wider text-ink uppercase transition-colors hover:text-orange"
                  >
                    LinkedIn ↗
                  </a>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right column: taped notebook contact form */}
          <motion.div {...revealProps} className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="relative border-2 border-ink bg-cream p-6 shadow-[6px_6px_0px_0px_#120D0B] sm:p-8"
            >
              {/* Masking tape strip */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-2.5 left-1/2 z-10 h-4 w-24 -translate-x-1/2 -rotate-2 border border-ink/12 bg-[#EAD8C0]/90 shadow-2xs"
              />

              {/* Honeypot field — hidden from sighted and assistive-tech users */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
              >
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div className="space-y-5">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-heading text-xs font-bold tracking-widest text-ink uppercase sm:text-sm"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    autoComplete="name"
                    disabled={status === "sending"}
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (status !== "idle" && status !== "sending") {
                        setStatus("idle");
                      }
                    }}
                    placeholder="Your name"
                    className="mt-2 block w-full border-2 border-ink bg-white px-3.5 py-2.5 text-base text-ink placeholder:text-ink/40 disabled:opacity-60"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block font-heading text-xs font-bold tracking-widest text-ink uppercase sm:text-sm"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    maxLength={254}
                    autoComplete="email"
                    disabled={status === "sending"}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (status !== "idle" && status !== "sending") {
                        setStatus("idle");
                      }
                    }}
                    placeholder="you@example.com"
                    className="mt-2 block w-full border-2 border-ink bg-white px-3.5 py-2.5 text-base text-ink placeholder:text-ink/40 disabled:opacity-60"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block font-heading text-xs font-bold tracking-widest text-ink uppercase sm:text-sm"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    required
                    minLength={5}
                    maxLength={4000}
                    disabled={status === "sending"}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (status !== "idle" && status !== "sending") {
                        setStatus("idle");
                      }
                    }}
                    placeholder="Tell me about what you're building or hiring for..."
                    className="mt-2 block w-full resize-y border-2 border-ink bg-white px-3.5 py-2.5 text-base leading-relaxed text-ink placeholder:text-ink/40 disabled:opacity-60"
                  />
                </div>

                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={status === "sending"}
                    className="inline-flex min-h-12 items-center justify-center gap-2 border-2 border-ink bg-ink px-6 py-3 font-heading text-sm font-bold tracking-wider text-cream uppercase shadow-[4px_4px_0px_0px_#D9481C] transition-all duration-150 hover:border-orange hover:bg-orange hover:shadow-[2px_2px_0px_0px_#120D0B] disabled:cursor-not-allowed disabled:opacity-65 sm:text-base"
                  >
                    <span>
                      {status === "sending" ? "Sending…" : "Send message"}
                    </span>
                    {status !== "sending" && <span aria-hidden="true">→</span>}
                  </button>
                </div>

                {/* Live status feedback */}
                <div aria-live="polite">
                  {status === "success" && (
                    <div
                      role="status"
                      className="border-2 border-ink bg-white p-4 text-sm font-medium text-ink sm:text-base"
                    >
                      <span className="font-heading font-bold text-ballpoint uppercase">
                        Sent —{" "}
                      </span>
                      Thanks for reaching out! Your message has been delivered
                      and I&apos;ll reply to your email soon.
                    </div>
                  )}

                  {status === "error" && (
                    <div
                      role="alert"
                      className="border-2 border-orange bg-white p-4 text-sm text-ink sm:text-base"
                    >
                      <p className="font-semibold text-orange">
                        {errorMessage}
                      </p>
                      <p className="mt-1 text-ink/80">
                        You can also email directly at{" "}
                        <a
                          href="mailto:coonect2adityagupta@gmail.com"
                          className="font-semibold text-ballpoint underline"
                        >
                          coonect2adityagupta@gmail.com
                        </a>
                        .
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
