"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

type ChatMessage = {
  id: string;
  role: "assistant" | "user";
  text: string;
};

const STARTER_QUESTIONS = [
  "What did Aditya build in Varta AI?",
  "Tell me about his work at Cognify Systems.",
  "What are his core AI and RAG skills?",
];

const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  text: "Hi! Ask me anything about Aditya's AI projects, experience at Cognify Systems, skills, or education.",
};

export function ChatWidget() {
  const prefersReducedMotion = useReducedMotion();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isWakingServer, setIsWakingServer] = useState(false);
  const [errorText, setErrorText] = useState("");

  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const bottomAnchorRef = useRef<HTMLDivElement>(null);
  const hasWarmedUpRef = useRef(false);
  const nextMsgIdRef = useRef(1);

  const apiBase = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
  ).replace(/\/$/, "");

  // Scroll transcript to latest message
  useEffect(() => {
    if (!isOpen) return;
    bottomAnchorRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "end",
    });
  }, [messages, isLoading, isWakingServer, isOpen, prefersReducedMotion]);

  // Focus input & Escape handler when panel opens, plus background server warm-up check
  useEffect(() => {
    if (!isOpen) return;

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 30);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsOpen(false);
        launcherRef.current?.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);

    // Proactive Render cold-start detection on first open
    let wakeBannerTimer: number | undefined;
    let isCancelled = false;

    if (!hasWarmedUpRef.current) {
      hasWarmedUpRef.current = true;
      wakeBannerTimer = window.setTimeout(() => {
        if (!isCancelled) {
          setIsWakingServer(true);
        }
      }, 1500);

      fetch(`${apiBase}/health`)
        .catch(() => undefined)
        .finally(() => {
          if (wakeBannerTimer) window.clearTimeout(wakeBannerTimer);
          if (!isCancelled) {
            setIsWakingServer(false);
          }
        });
    }

    return () => {
      isCancelled = true;
      window.clearTimeout(focusTimer);
      if (wakeBannerTimer) window.clearTimeout(wakeBannerTimer);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, apiBase]);

  const sendQuestion = async (rawQuestion: string) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${nextMsgIdRef.current++}`,
      role: "user",
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setErrorText("");
    setIsLoading(true);

    // Show "waking up the server" state when first/cold request takes > 2.5s
    const slowRequestTimer = window.setTimeout(() => {
      setIsWakingServer(true);
    }, 2500);

    const controller = new AbortController();
    const abortTimer = window.setTimeout(() => controller.abort(), 65000);

    try {
      const response = await fetch(`${apiBase}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
        signal: controller.signal,
      });

      if (!response.ok) {
        let detail = "Could not get an answer right now. Please try again.";
        try {
          const data = await response.json();
          if (typeof data?.detail === "string") {
            detail = data.detail;
          } else if (Array.isArray(data?.detail) && data.detail[0]?.msg) {
            detail = String(data.detail[0].msg).replace(/^Value error,\s*/i, "");
          }
        } catch {
          // keep default message
        }
        setErrorText(detail);
        return;
      }

      const data = (await response.json()) as { answer?: string };
      const replyText =
        data.answer?.trim() ||
        "I don't have that information in Aditya's portfolio notes.";

      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${nextMsgIdRef.current++}`,
          role: "assistant",
          text: replyText,
        },
      ]);
    } catch {
      setErrorText(
        "The server is still waking up or unreachable. Please wait a few seconds and try again."
      );
    } finally {
      window.clearTimeout(slowRequestTimer);
      window.clearTimeout(abortTimer);
      setIsLoading(false);
      setIsWakingServer(false);
    }
  };

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendQuestion(input);
  };

  return (
    <>
      {/* Floating Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.section
            id="ask-aditya-panel"
            role="dialog"
            aria-modal="false"
            aria-label="Ask about Aditya chatbot"
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: 14, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }
            }
            transition={{
              duration: prefersReducedMotion ? 0 : 0.2,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="surface-cream fixed inset-x-3 bottom-20 z-50 flex max-h-[min(34rem,calc(100svh-6.5rem))] flex-col border-2 border-ink bg-cream text-ink shadow-[6px_6px_0px_0px_#120D0B] sm:inset-x-auto sm:right-6 sm:bottom-22 sm:w-[24.5rem]"
          >
            {/* Burnt-orange notebook header with sitting sketch */}
            <header className="surface-orange flex items-center justify-between gap-3 border-b-2 border-ink bg-orange px-4 py-3 text-cream">
              <div className="flex min-w-0 items-center gap-3">
                <div className="relative h-12 w-10 shrink-0 overflow-hidden border-2 border-ink bg-white shadow-[2px_2px_0px_0px_#120D0B]">
                  <Image
                    src="/sketch-about.jpg"
                    alt="Sitting notebook sketch of Aditya Gupta"
                    fill
                    sizes="48px"
                    className="object-cover object-top select-none"
                  />
                </div>
                <div className="min-w-0">
                  <h2 className="truncate font-heading text-base font-bold tracking-wide text-cream uppercase">
                    Ask about Aditya
                  </h2>
                  <p className="truncate text-xs font-medium text-cream/90">
                    Answers from public portfolio notes
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  launcherRef.current?.focus();
                }}
                aria-label="Close Ask about Aditya chat"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center border-2 border-ink bg-cream font-heading text-sm font-bold text-ink transition-colors hover:bg-ink hover:text-cream"
              >
                ✕
              </button>
            </header>

            {/* Waking up server status bar for Render cold starts */}
            {isWakingServer && (
              <div
                role="status"
                aria-live="polite"
                className="flex items-center gap-2.5 border-b border-ink/20 bg-[#FBF6EE] px-4 py-2 text-xs font-medium text-ink"
              >
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-orange"
                />
                <span>
                  Waking up the server — first request can take ~30s while the
                  knowledge index spins up…
                </span>
              </div>
            )}

            {/* Message transcript */}
            <div
              aria-live="polite"
              aria-relevant="additions"
              className="flex-1 space-y-3.5 overflow-y-auto px-4 py-4"
            >
              {messages.map((msg) =>
                msg.role === "assistant" ? (
                  <div key={msg.id} className="flex items-start gap-2.5">
                    <div className="relative mt-0.5 h-8 w-7 shrink-0 overflow-hidden border border-ink bg-white">
                      <Image
                        src="/sketch-about.jpg"
                        alt="Aditya sitting sketch avatar"
                        fill
                        sizes="32px"
                        className="object-cover object-top select-none"
                      />
                    </div>
                    <div className="max-w-[85%] border border-ink/25 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-ink shadow-[2px_2px_0px_0px_rgba(18,13,11,0.12)]">
                      <p className="whitespace-pre-line">{msg.text}</p>
                    </div>
                  </div>
                ) : (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[85%] border border-ink bg-ink px-3.5 py-2.5 text-sm leading-relaxed text-cream">
                      <p className="whitespace-pre-line">{msg.text}</p>
                    </div>
                  </div>
                )
              )}

              {/* Starter suggestions when only the greeting is shown */}
              {messages.length === 1 && !isLoading && (
                <div className="pt-1">
                  <p className="font-heading text-[11px] font-bold tracking-widest text-ballpoint uppercase">
                    Try asking
                  </p>
                  <div className="mt-2 flex flex-col items-start gap-1.5">
                    {STARTER_QUESTIONS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => void sendQuestion(q)}
                        className="border border-ballpoint/40 bg-cream px-2.5 py-1.5 text-left text-xs font-medium text-ballpoint transition-colors hover:border-orange hover:text-orange"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {isLoading && (
                <div
                  role="status"
                  className="flex items-start gap-2.5"
                >
                  <div className="relative mt-0.5 h-8 w-7 shrink-0 overflow-hidden border border-ink bg-white">
                    <Image
                      src="/sketch-about.jpg"
                      alt=""
                      fill
                      sizes="32px"
                      className="object-cover object-top select-none"
                    />
                  </div>
                  <div className="border border-ink/25 bg-white px-3.5 py-2 text-xs font-semibold text-ballpoint">
                    {isWakingServer
                      ? "Waking up the server & searching notes…"
                      : "Searching portfolio notes…"}
                  </div>
                </div>
              )}

              {errorText && (
                <div
                  role="alert"
                  className="border-2 border-orange bg-white px-3 py-2 text-xs font-medium text-orange"
                >
                  {errorText}
                </div>
              )}

              <div ref={bottomAnchorRef} />
            </div>

            {/* Input form */}
            <form
              onSubmit={handleFormSubmit}
              className="border-t-2 border-ink bg-cream p-3"
            >
              <label htmlFor="ask-aditya-input" className="sr-only">
                Ask a question about Aditya Gupta
              </label>
              <div className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  id="ask-aditya-input"
                  type="text"
                  maxLength={500}
                  disabled={isLoading}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about projects, skills, work…"
                  className="min-w-0 flex-1 border-2 border-ink bg-white px-3 py-2 text-sm text-ink placeholder:text-ink/45 disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={isLoading || !input.trim()}
                  className="inline-flex min-h-10 shrink-0 items-center justify-center border-2 border-ink bg-ink px-3.5 py-2 font-heading text-xs font-bold tracking-wider text-cream uppercase transition-colors hover:border-orange hover:bg-orange disabled:cursor-not-allowed disabled:opacity-55"
                >
                  Send
                </button>
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[11px] text-ink/60">
                <span>Grounded in public Markdown sources</span>
                <span>{input.length}/500</span>
              </div>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Floating Launcher Button with sitting sketch */}
      <button
        ref={launcherRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls="ask-aditya-panel"
        aria-label={
          isOpen
            ? "Close Ask about Aditya chatbot"
            : "Open Ask about Aditya chatbot"
        }
        className="surface-cream fixed right-4 bottom-4 z-50 inline-flex min-h-13 items-center gap-2.5 border-2 border-ink bg-cream px-3.5 py-2 text-ink shadow-[4px_4px_0px_0px_#D9481C] transition-all duration-150 hover:-translate-y-0.5 hover:border-orange sm:right-6 sm:bottom-6 sm:px-4"
      >
        <span className="relative h-9 w-8 shrink-0 overflow-hidden border border-ink bg-white">
          <Image
            src="/sketch-about.jpg"
            alt=""
            fill
            sizes="36px"
            className="object-cover object-top select-none"
          />
        </span>
        <span className="font-heading text-xs font-bold tracking-wider text-ink uppercase sm:text-sm">
          {isOpen ? "Close chat" : "Ask Aditya"}
        </span>
      </button>
    </>
  );
}
