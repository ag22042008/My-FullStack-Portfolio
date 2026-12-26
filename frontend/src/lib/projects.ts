import fs from "node:fs";
import path from "node:path";

export type Project = {
  order: number;
  numberLabel: string;
  slug: string;
  title: string;
  subtitle: string | null;
  badge: string | null;
  summary: string;
  stack: string[];
  image: string | null;
  imageWidth: number;
  imageHeight: number;
  liveUrl: string | null;
  codeUrl: string | null;
  highlights: string[];
};

const IMAGE_EXTENSIONS = [".png", ".jpg", ".jpeg", ".webp"];

function cleanOptionalValue(raw: string | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim().replace(/^["']|["']$/g, "");
  if (!trimmed || trimmed.toUpperCase() === "TODO") {
    return null;
  }
  return trimmed;
}

function resolveProjectImage(
  slug: string,
  declaredImage: string | undefined
): string | null {
  const publicDir = path.join(process.cwd(), "public");

  const declared = cleanOptionalValue(declaredImage);
  if (declared) {
    const normalized = declared.startsWith("/") ? declared : `/${declared}`;
    const diskPath = path.join(publicDir, normalized.replace(/^\//, ""));
    if (fs.existsSync(diskPath)) {
      return normalized;
    }
  }

  for (const ext of IMAGE_EXTENSIONS) {
    const candidateRel = `/projects/${slug}${ext}`;
    const candidateDisk = path.join(publicDir, "projects", `${slug}${ext}`);
    if (fs.existsSync(candidateDisk)) {
      return candidateRel;
    }
  }

  return null;
}

function parseProjectMarkdown(rawContent: string): Project {
  const normalized = rawContent.replace(/\r\n/g, "\n").trim();
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);

  if (!match) {
    throw new Error("Invalid project markdown format: missing frontmatter");
  }

  const [, frontmatterBlock, bodyBlock] = match;
  const meta: Record<string, string> = {};

  for (const line of frontmatterBlock.split("\n")) {
    const colonIdx = line.indexOf(":");
    if (colonIdx === -1) continue;
    const key = line.slice(0, colonIdx).trim();
    const value = line.slice(colonIdx + 1).trim();
    meta[key] = value;
  }

  const order = Number(meta.order || 0);
  const slug = cleanOptionalValue(meta.slug) ?? "";
  const title = cleanOptionalValue(meta.title) ?? slug;
  const subtitle = cleanOptionalValue(meta.subtitle);
  const badge = cleanOptionalValue(meta.badge);
  const summary = cleanOptionalValue(meta.summary) ?? "";
  const stack = (cleanOptionalValue(meta.stack) ?? "")
    .split(/,(?![^()]*\))/)
    .map((item) => item.trim())
    .filter(Boolean);

  const highlights = bodyBlock
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.startsWith("- "))
    .map((line) => line.slice(2).trim())
    .filter(Boolean);

  const imageWidth = Number(meta.imageWidth) || 1600;
  const imageHeight = Number(meta.imageHeight) || 900;

  return {
    order,
    numberLabel: String(order).padStart(2, "0"),
    slug,
    title,
    subtitle,
    badge,
    summary,
    stack,
    image: resolveProjectImage(slug, meta.image),
    imageWidth,
    imageHeight,
    liveUrl: cleanOptionalValue(meta.liveUrl),
    codeUrl: cleanOptionalValue(meta.codeUrl),
    highlights,
  };
}

let cachedProjects: Project[] | null = null;

export function getAllProjects(): Project[] {
  if (process.env.NODE_ENV === "production" && cachedProjects) {
    return cachedProjects;
  }

  const projectsDir = path.join(process.cwd(), "content", "projects");
  if (!fs.existsSync(projectsDir)) {
    return [];
  }

  const files = fs
    .readdirSync(projectsDir)
    .filter((file) => file.endsWith(".md"))
    .sort();

  const parsed = files
    .map((file) => {
      const fullPath = path.join(projectsDir, file);
      return parseProjectMarkdown(fs.readFileSync(fullPath, "utf8"));
    })
    .sort((a, b) => a.order - b.order);

  if (process.env.NODE_ENV === "production") {
    cachedProjects = parsed;
  }

  return parsed;
}

export type MoreProject = {
  numberLabel: string;
  title: string;
  summary: string;
  codeUrl: string;
};

export function getMoreProjects(): MoreProject[] {
  const filePath = path.join(process.cwd(), "content", "more-projects.md");
  if (!fs.existsSync(filePath)) {
    return [];
  }

  const raw = fs.readFileSync(filePath, "utf8").replace(/\r\n/g, "\n").trim();
  const blocks = raw.split(/\n\s*\n/).filter(Boolean);

  return blocks.map((block, index) => {
    const entry: Record<string, string> = {};
    for (const line of block.split("\n")) {
      const cleaned = line.trim().replace(/^-\s*/, "");
      const colonIdx = cleaned.indexOf(":");
      if (colonIdx === -1) continue;
      const key = cleaned.slice(0, colonIdx).trim();
      const val = cleaned.slice(colonIdx + 1).trim();
      entry[key] = val;
    }

    return {
      numberLabel: String(index + 1).padStart(2, "0"),
      title: entry.title ?? "",
      summary: entry.summary ?? "",
      codeUrl: entry.codeUrl ?? "",
    };
  });
}

export function getProjectBySlug(slug: string): Project | undefined {
  return getAllProjects().find((project) => project.slug === slug);
}
