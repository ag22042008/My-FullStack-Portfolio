import type { Metadata } from "next";
import Link from "next/link";
import { HandDrawnUnderline } from "@/components/HandDrawnUnderline";

export const metadata: Metadata = {
  title: "404 — Page Not Found",
  description: "The page you are looking for could not be found.",
};

export default function NotFoundPage() {
  return (
    <main
      id="main-content"
      className="surface-cream flex min-h-[calc(100svh-4rem)] items-center bg-cream text-ink"
    >
      <div className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
        <div className="relative border-2 border-ink bg-cream p-8 shadow-[6px_6px_0px_0px_#120D0B] sm:p-12">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-2.5 left-1/2 z-10 h-4 w-24 -translate-x-1/2 -rotate-2 border border-ink/12 bg-[#EAD8C0]/90 shadow-2xs"
          />

          <p className="font-heading text-xs font-bold tracking-widest text-ballpoint uppercase sm:text-sm">
            Error 404
          </p>

          <h1 className="mt-2 inline-block font-heading text-4xl font-bold tracking-tight text-ink uppercase sm:text-6xl">
            Page not found
            <HandDrawnUnderline className="mt-1" />
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-ink/85 sm:text-lg">
            That notebook page doesn&apos;t exist or may have moved. Head back
            to the portfolio home page or browse selected projects.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center justify-center gap-2 border-2 border-ink bg-ink px-5 py-2.5 font-heading text-xs font-bold tracking-wider text-cream uppercase shadow-[4px_4px_0px_0px_#D9481C] transition-all duration-150 hover:border-orange hover:bg-orange hover:shadow-[2px_2px_0px_0px_#120D0B] sm:text-sm"
            >
              <span>Back to home</span>
              <span aria-hidden="true">→</span>
            </Link>

            <Link
              href="/#projects"
              className="inline-flex min-h-11 items-center justify-center gap-2 border-2 border-ballpoint bg-cream px-5 py-2.5 font-heading text-xs font-bold tracking-wider text-ballpoint uppercase transition-colors duration-150 hover:border-orange hover:text-orange sm:text-sm"
            >
              <span>Selected work</span>
            </Link>

            <Link
              href="/blog"
              className="inline-flex min-h-11 items-center justify-center gap-2 border-2 border-ink bg-cream px-5 py-2.5 font-heading text-xs font-bold tracking-wider text-ink uppercase transition-colors duration-150 hover:border-orange hover:text-orange sm:text-sm"
            >
              <span>Blog</span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
