"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { HandDrawnUnderline } from "./HandDrawnUnderline";

type NavItem = {
  number: string;
  label: string;
  href: string;
  hash?: string;
};

const DESKTOP_HEADER_ITEMS: NavItem[] = [
  { number: "01", label: "Home", href: "/", hash: "" },
  { number: "02", label: "About", href: "/#about", hash: "#about" },
  { number: "03", label: "Projects", href: "/#projects", hash: "#projects" },
  { number: "05", label: "Contact", href: "/#contact", hash: "#contact" },
];

const MENU_ITEMS: NavItem[] = [
  { number: "01", label: "Home", href: "/", hash: "" },
  { number: "02", label: "About", href: "/#about", hash: "#about" },
  { number: "03", label: "Projects", href: "/#projects", hash: "#projects" },
  { number: "04", label: "Blog", href: "/blog" },
  { number: "05", label: "Contact", href: "/#contact", hash: "#contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);
  const [activeHash, setActiveHash] = useState("");

  const wrapperRef = useRef<HTMLDivElement>(null);
  const toggleButtonRef = useRef<HTMLButtonElement>(null);
  const firstMenuLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const syncHash = () => {
      setActiveHash(window.location.hash || "");
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [pathname]);

  useEffect(() => {
    if (!isOpen) {
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => {
      firstMenuLinkRef.current?.focus();
    }, 20);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsOpen(false);
        toggleButtonRef.current?.focus();
        return;
      }

      if (event.key === "Tab" && wrapperRef.current) {
        const focusables = Array.from(
          wrapperRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const isItemActive = (item: NavItem) => {
    if (item.href === "/blog") {
      return pathname === "/blog" || pathname.startsWith("/blog/");
    }
    if (pathname !== "/") return false;
    if (item.hash === undefined) return false;
    return activeHash === item.hash;
  };

  const handleLinkClick = (item: NavItem) => {
    if (item.hash !== undefined) {
      setActiveHash(item.hash);
    }
    setIsOpen(false);
  };

  return (
    <div ref={wrapperRef}>
      <header
        className={`sticky top-0 z-50 transition-colors duration-200 ${
          isOpen
            ? "bg-ink text-cream notebook-rule-dark-b"
            : "surface-orange border-b border-cream/20 bg-orange text-cream"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link
            href="/"
            onClick={() => {
              setActiveHash("");
              setIsOpen(false);
            }}
            aria-label="AG. — Aditya Gupta Home"
            className={`font-heading text-2xl font-bold tracking-tight uppercase transition-colors sm:text-3xl ${
              isOpen
                ? "text-cream hover:text-orange"
                : "text-cream hover:text-ink"
            }`}
          >
            AG<span className={isOpen ? "text-orange" : "text-cream"}>.</span>
          </Link>

          <div className="flex items-center gap-6 lg:gap-8">
            {!isOpen && (
              <nav
                aria-label="Desktop quick links"
                className="hidden items-center gap-6 md:flex lg:gap-8"
              >
                {DESKTOP_HEADER_ITEMS.map((item) => {
                  const active = isItemActive(item);
                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => handleLinkClick(item)}
                      className={`relative py-1 font-heading text-[1.1875rem] font-bold tracking-wider uppercase transition-colors ${
                        active
                          ? "text-cream underline decoration-cream decoration-2 underline-offset-6"
                          : "text-cream hover:text-ink"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            )}

            <button
              ref={toggleButtonRef}
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              aria-expanded={isOpen}
              aria-controls="fullscreen-menu"
              aria-label={
                isOpen ? "Close navigation menu" : "Open navigation menu"
              }
              className={`group inline-flex min-h-11 items-center gap-2.5 px-2 py-2 font-heading text-[1.1875rem] font-bold tracking-widest uppercase transition-colors ${
                isOpen
                  ? "text-cream hover:text-orange"
                  : "border-cream/25 text-cream hover:text-ink md:border-l md:pl-6 lg:pl-8"
              }`}
            >
              <span>{isOpen ? "Close" : "Menu"}</span>
              <span
                aria-hidden="true"
                className="relative flex h-4 w-6 flex-col justify-center"
              >
                <span
                  className={`block h-0.5 w-6 bg-current transition-transform duration-200 ${
                    isOpen ? "translate-y-[1px] rotate-45" : "-translate-y-1.5"
                  }`}
                />
                <span
                  className={`block h-0.5 w-6 bg-current transition-transform duration-200 ${
                    isOpen ? "-translate-y-[1px] -rotate-45" : "translate-y-1.5"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="fullscreen-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.22,
              ease: "easeOut",
            }}
            className="fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto bg-ink pt-16 text-cream"
          >
            <nav
              aria-label="Primary"
              className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 py-6 sm:px-8 sm:py-10"
            >
              <motion.ul
                initial="hidden"
                animate="visible"
                exit="hidden"
                variants={{
                  hidden: {},
                  visible: {
                    transition: {
                      staggerChildren: prefersReducedMotion ? 0 : 0.06,
                      delayChildren: prefersReducedMotion ? 0 : 0.04,
                    },
                  },
                }}
                className="notebook-rule-dark-t"
              >
                {MENU_ITEMS.map((item, idx) => {
                  const active = isItemActive(item);

                  return (
                    <motion.li
                      key={item.label}
                      variants={{
                        hidden: prefersReducedMotion
                          ? { opacity: 1, y: 0 }
                          : { opacity: 0, y: 20 },
                        visible: {
                          opacity: 1,
                          y: 0,
                          transition: {
                            duration: prefersReducedMotion ? 0 : 0.28,
                            ease: [0.22, 1, 0.36, 1],
                          },
                        },
                      }}
                      className="notebook-rule-dark-b"
                    >
                      <Link
                        ref={idx === 0 ? firstMenuLinkRef : undefined}
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        onClick={() => handleLinkClick(item)}
                        className={`group flex items-baseline justify-between py-3.5 transition-colors sm:py-5 ${
                          active ? "text-orange" : "text-cream hover:text-orange"
                        }`}
                      >
                        <span className="flex items-baseline gap-4 sm:gap-7">
                          <span
                            className={`font-heading text-xs font-medium tracking-widest sm:text-sm ${
                              active
                                ? "text-orange"
                                : "text-cream/70 group-hover:text-orange"
                            }`}
                          >
                            {item.number}
                          </span>
                          <span className="relative inline-block font-heading text-4xl font-bold tracking-tight uppercase sm:text-6xl md:text-7xl">
                            {item.label}
                            {active && (
                              <HandDrawnUnderline className="mt-0.5" />
                            )}
                          </span>
                        </span>

                        <span
                          aria-hidden="true"
                          className={`font-heading text-xl transition-transform duration-200 sm:text-3xl ${
                            active
                              ? "translate-x-0 text-orange"
                              : "text-cream/60 group-hover:translate-x-1 group-hover:text-orange"
                          }`}
                        >
                          ↗
                        </span>
                      </Link>
                    </motion.li>
                  );
                })}
              </motion.ul>
            </nav>

            <footer className="mx-auto w-full max-w-6xl px-5 pb-6 sm:px-8 sm:pb-8">
              <div className="notebook-rule-dark-t flex flex-col gap-3 pt-5 text-sm sm:flex-row sm:items-center sm:justify-between">
                <p className="font-heading text-xs tracking-widest text-cream/75 uppercase">
                  Aditya Gupta — AI Engineer
                </p>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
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
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
