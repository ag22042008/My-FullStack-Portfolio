import React from "react";
import Image from "next/image";
import Link from "next/link";
import type { ImageDimension } from "@/lib/blog";

type MarkdownRendererProps = {
  content: string;
  imageDimensions?: Record<string, ImageDimension>;
};

function renderInline(text: string): React.ReactNode[] {
  const tokenRegex =
    /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={index} className="font-semibold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={index}
          className="border border-ink/20 bg-white/80 px-1.5 py-0.5 font-mono text-[0.9em] text-ink"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const label = linkMatch[1].trim();
      const href = linkMatch[2].trim();

      if (href.startsWith("/")) {
        return (
          <Link
            key={index}
            href={href}
            className="font-semibold text-ballpoint underline decoration-orange decoration-2 underline-offset-4 transition-colors hover:text-orange"
          >
            {label}
          </Link>
        );
      }

      return (
        <a
          key={index}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-ballpoint underline decoration-orange decoration-2 underline-offset-4 transition-colors hover:text-orange"
        >
          {label}
        </a>
      );
    }

    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
}

export function MarkdownRenderer({
  content,
  imageDimensions = {},
}: MarkdownRendererProps) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];

  let i = 0;
  let keyCounter = 0;

  while (i < lines.length) {
    const trimmed = lines[i].trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith("```")) {
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1;

      blocks.push(
        <pre
          key={`code-${keyCounter++}`}
          className="my-6 overflow-x-auto border-2 border-ink bg-ink p-4 font-mono text-xs leading-relaxed text-cream shadow-[4px_4px_0px_0px_#D9481C] sm:p-5 sm:text-sm"
        >
          <code>{codeLines.join("\n")}</code>
        </pre>
      );
      continue;
    }

    // Standalone Markdown image: ![alt](src) — optimized via next/image
    const imageMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imageMatch) {
      const alt = imageMatch[1].trim();
      const src = imageMatch[2].trim();
      const dims = imageDimensions[src] ?? { width: 1600, height: 1600 };

      blocks.push(
        <figure
          key={`img-${keyCounter++}`}
          className="my-7 border-2 border-ink bg-white p-2 shadow-[4px_4px_0px_0px_#120D0B] sm:p-2.5"
        >
          <a
            href={src}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={alt ? `${alt} (open full size)` : "Open diagram full size"}
            className="block overflow-hidden border border-ink/12"
          >
            <Image
              src={src}
              alt={alt}
              width={dims.width}
              height={dims.height}
              sizes="(min-width: 672px) 608px, calc(100vw - 56px)"
              quality={75}
              className="block h-auto w-full"
            />
          </a>
        </figure>
      );
      i += 1;
      continue;
    }

    // H2 — preserve exact sentence case written by author
    if (trimmed.startsWith("## ")) {
      blocks.push(
        <h2
          key={`h2-${keyCounter++}`}
          className="mt-9 mb-3 font-heading text-xl font-bold tracking-tight text-ink first:mt-0 sm:text-2xl"
        >
          {renderInline(trimmed.slice(3).trim())}
        </h2>
      );
      i += 1;
      continue;
    }

    // H3 — preserve exact sentence case written by author
    if (trimmed.startsWith("### ")) {
      blocks.push(
        <h3
          key={`h3-${keyCounter++}`}
          className="mt-7 mb-2 font-heading text-lg font-bold tracking-tight text-ink sm:text-xl"
        >
          {renderInline(trimmed.slice(4).trim())}
        </h3>
      );
      i += 1;
      continue;
    }

    // Unordered list
    if (trimmed.startsWith("- ")) {
      const items: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("- ")) {
        items.push(lines[i].trim().slice(2).trim());
        i += 1;
      }

      blocks.push(
        <ul
          key={`ul-${keyCounter++}`}
          className="my-4 space-y-2.5 text-base leading-relaxed text-ink/90 sm:text-[1.0625rem]"
        >
          {items.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className="mt-0.5 shrink-0 font-heading font-bold text-orange"
              >
                —
              </span>
              <span>{renderInline(item)}</span>
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i += 1;
      }

      blocks.push(
        <ol
          key={`ol-${keyCounter++}`}
          className="my-4 space-y-2.5 text-base leading-relaxed text-ink/90 sm:text-[1.0625rem]"
        >
          {items.map((item, idx) => (
            <li key={idx} className="flex items-start gap-3">
              <span className="mt-0.5 shrink-0 font-heading text-xs font-bold tracking-widest text-orange sm:text-sm">
                {idx + 1}.
              </span>
              <span>{renderInline(item)}</span>
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph — each non-empty paragraph block rendered faithfully
    const paragraphLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith("```") &&
      !/^!\[([^\]]*)\]\(([^)]+)\)$/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith("## ") &&
      !lines[i].trim().startsWith("### ") &&
      !lines[i].trim().startsWith("- ") &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paragraphLines.push(lines[i].trim());
      i += 1;
    }

    blocks.push(
      <p
        key={`p-${keyCounter++}`}
        className="my-4 text-base leading-relaxed text-ink/90 sm:text-[1.0625rem]"
      >
        {renderInline(paragraphLines.join(" "))}
      </p>
    );
  }

  return <div>{blocks}</div>;
}
