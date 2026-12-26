import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-ink text-cream">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-12">
        <div className="flex items-baseline gap-4">
          <Link
            href="/"
            aria-label="AG. — Aditya Gupta Home"
            className="font-heading text-2xl font-bold tracking-tight text-cream uppercase transition-colors hover:text-orange"
          >
            AG<span className="text-orange">.</span>
          </Link>
          <span className="font-heading text-xs tracking-widest text-cream/75 uppercase">
            Aditya Gupta — AI Engineer
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm sm:text-base">
          <a
            href="https://github.com/ag22042008"
            target="_blank"
            rel="noopener noreferrer"
            className="text-cream transition-colors hover:text-orange"
          >
            GitHub
          </a>
          <a
            href="https://www.linkedin.com/in/aditya-gupta-205ba9281/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-cream transition-colors hover:text-orange"
          >
            LinkedIn
          </a>
          <a
            href="mailto:coonect2adityagupta@gmail.com"
            className="text-cream transition-colors hover:text-orange"
          >
            coonect2adityagupta@gmail.com
          </a>
        </div>
      </div>
    </footer>
  );
}
