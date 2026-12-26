import fs from "node:fs";
import path from "node:path";
import { getAllProjects } from "./projects";

export type ImageDimension = {
  width: number;
  height: number;
};

export type BlogPost = {
  order: number;
  numberLabel: string;
  slug: string;
  projectSlug: string | null;
  projectTitle: string | null;
  date: string | null;
  title: string;
  summary: string;
  tags: string[];
  content: string;
  imageDimensions: Record<string, ImageDimension>;
};

let cachedPosts: BlogPost[] | null = null;

function cleanValue(raw: string | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim().replace(/^["']|["']$/g, "");
  return trimmed || null;
}

function readPublicImageDimensions(src: string): ImageDimension | null {
  if (!src.startsWith("/")) return null;
  const diskPath = path.join(
    process.cwd(),
    "public",
    src.replace(/^\//, "")
  );
  if (!fs.existsSync(diskPath)) return null;

  try {
    const buf = fs.readFileSync(diskPath);

    // PNG IHDR
    if (
      buf.length >= 24 &&
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    ) {
      return {
        width: buf.readUInt32BE(16),
        height: buf.readUInt32BE(20),
      };
    }

    // JPEG SOF0 / SOF2
    if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
      let offset = 2;
      while (offset + 9 < buf.length) {
        if (buf[offset] !== 0xff) {
          offset += 1;
          continue;
        }
        const marker = buf[offset + 1];
        if (marker === 0xc0 || marker === 0xc2) {
          return {
            height: buf.readUInt16BE(offset + 5),
            width: buf.readUInt16BE(offset + 7),
          };
        }
        const blockLength = buf.readUInt16BE(offset + 2);
        if (blockLength < 2) break;
        offset += 2 + blockLength;
      }
    }
  } catch {
    return null;
  }

  return null;
}

function extractBodyImageDimensions(
  markdownBody: string
): Record<string, ImageDimension> {
  const map: Record<string, ImageDimension> = {};
  const regex = /!\[[^\]]*\]\(([^)]+)\)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(markdownBody)) !== null) {
    const src = match[1].trim();
    if (!map[src]) {
      const dims = readPublicImageDimensions(src);
      if (dims) {
        map[src] = dims;
      }
    }
  }
  return map;
}

function parseBlogMarkdown(
  rawContent: string,
  fileName: string,
  projectOrderMap: Map<string, { order: number; title: string }>
): BlogPost | null {
  const normalized = rawContent.replace(/\r\n/g, "\n").trim();
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);

  if (!match) {
    return null;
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

  const fallbackSlug = fileName.replace(/\.md$/i, "").replace(/^\d+-/, "");
  const slug = cleanValue(meta.slug) ?? fallbackSlug;
  const projectSlug =
    cleanValue(meta.project) ?? cleanValue(meta.projectSlug) ?? null;

  const matchedProject = projectSlug
    ? projectOrderMap.get(projectSlug)
    : undefined;

  const order = Number(meta.order) || matchedProject?.order || 99;

  const title = cleanValue(meta.title) ?? slug;
  const summary = cleanValue(meta.summary) ?? "";
  const projectTitle =
    cleanValue(meta.projectTitle) ?? matchedProject?.title ?? null;
  const date = cleanValue(meta.date) ?? cleanValue(meta.year) ?? null;
  const tags = (cleanValue(meta.tags) ?? "")
    .split(/,(?![^()]*\))/)
    .map((item) => item.trim())
    .filter(Boolean);

  const content = bodyBlock.trim();

  return {
    order,
    numberLabel: String(order).padStart(2, "0"),
    slug,
    projectSlug,
    projectTitle,
    date,
    title,
    summary,
    tags,
    content,
    imageDimensions: extractBodyImageDimensions(content),
  };
}

export function getAllPosts(): BlogPost[] {
  if (process.env.NODE_ENV === "production" && cachedPosts) {
    return cachedPosts;
  }

  const blogDir = path.join(process.cwd(), "content", "blog");
  if (!fs.existsSync(blogDir)) {
    return [];
  }

  const projectOrderMap = new Map<string, { order: number; title: string }>();
  for (const project of getAllProjects()) {
    projectOrderMap.set(project.slug, {
      order: project.order,
      title: project.title,
    });
  }

  const files = fs
    .readdirSync(blogDir)
    .filter((file) => file.endsWith(".md"))
    .sort();

  const parsed = files
    .map((file) => {
      const fullPath = path.join(blogDir, file);
      return parseBlogMarkdown(
        fs.readFileSync(fullPath, "utf8"),
        file,
        projectOrderMap
      );
    })
    .filter((post): post is BlogPost => post !== null)
    .sort((a, b) => a.order - b.order)
    .map((post, idx) => ({
      ...post,
      numberLabel: String(idx + 1).padStart(2, "0"),
    }));

  if (process.env.NODE_ENV === "production") {
    cachedPosts = parsed;
  }

  return parsed;
}

export function getPostBySlug(slug: string): BlogPost | undefined {
  const posts = getAllPosts();
  return (
    posts.find((post) => post.slug === slug) ??
    posts.find((post) => `building-${post.slug}` === slug)
  );
}

export function getPostByProjectSlug(projectSlug: string): BlogPost | undefined {
  return getAllPosts().find((post) => post.projectSlug === projectSlug);
}
