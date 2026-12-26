import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const FRONTEND_DIR = path.resolve(import.meta.dirname, "..");
const REPO_ROOT = path.resolve(FRONTEND_DIR, "..");
const PUBLIC_DIR = path.join(FRONTEND_DIR, "public");
const CONTENT_DIR = path.join(FRONTEND_DIR, "content");
const SRC_DIR = path.join(FRONTEND_DIR, "src");

function collectFiles(dir, extFilter) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(full, extFilter));
    } else if (!extFilter || extFilter(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

test("all featured project markdown files have valid links and existing screenshots", () => {
  const projDir = path.join(CONTENT_DIR, "projects");
  const files = fs.readdirSync(projDir).filter((f) => f.endsWith(".md"));
  assert.equal(files.length, 3);

  for (const file of files) {
    const text = fs.readFileSync(path.join(projDir, file), "utf8");
    assert.ok(!/\bTODO\b/i.test(text), `Unresolved TODO in ${file}`);

    const imgMatch = text.match(/^image:\s*(.+)$/m);
    assert.ok(imgMatch, `Missing image field in ${file}`);
    const imgRel = imgMatch[1].trim().replace(/^\//, "");
    assert.ok(
      fs.existsSync(path.join(PUBLIC_DIR, imgRel)),
      `Missing screenshot on disk: public/${imgRel}`
    );

    const liveMatch = text.match(/^liveUrl:\s*(.+)$/m);
    const codeMatch = text.match(/^codeUrl:\s*(.+)$/m);
    assert.ok(liveMatch && liveMatch[1].trim().startsWith("https://"));
    assert.ok(codeMatch && codeMatch[1].trim().startsWith("https://github.com/"));
  }
});

test("all more-projects entries link cleanly to GitHub", () => {
  const raw = fs
    .readFileSync(path.join(CONTENT_DIR, "more-projects.md"), "utf8")
    .trim();
  const blocks = raw.split(/\n\s*\n/).filter(Boolean);
  assert.equal(blocks.length, 6);
  for (const block of blocks) {
    assert.match(block, /title:\s*.+/);
    assert.match(block, /summary:\s*.+/);
    assert.match(block, /codeUrl:\s*https:\/\/github\.com\/ag22042008\/.+/);
  }
});

test("all blog posts have valid project links and existing diagram assets", () => {
  const blogDir = path.join(CONTENT_DIR, "blog");
  const files = fs.readdirSync(blogDir).filter((f) => f.endsWith(".md"));
  assert.equal(files.length, 3);

  const validProjects = new Set(["varta-ai", "study-insight-suite", "inkling"]);

  for (const file of files) {
    const text = fs.readFileSync(path.join(blogDir, file), "utf8");
    const projMatch = text.match(/^project:\s*"?([^"\r\n]+)"?$/m);
    assert.ok(projMatch, `Missing project field in ${file}`);
    assert.ok(
      validProjects.has(projMatch[1].trim()),
      `Invalid project slug ${projMatch[1]} in ${file}`
    );

    const imgRegex = /!\[[^\]]*\]\(([^)]+)\)/g;
    let m;
    while ((m = imgRegex.exec(text)) !== null) {
      const src = m[1].trim();
      if (src.startsWith("/")) {
        assert.ok(
          fs.existsSync(path.join(PUBLIC_DIR, src.slice(1))),
          `Missing blog image public/${src.slice(1)} referenced in ${file}`
        );
      }
    }
  }
});

test("internal links, anchors, and static public assets in TSX components are unbroken", () => {
  const tsxFiles = collectFiles(SRC_DIR, (n) => n.endsWith(".tsx"));
  const validStaticRoutes = new Set(["/", "/blog"]);
  const validAnchors = new Set([
    "#main-content",
    "#projects",
    "#about",
    "#skills",
    "#blog",
    "#contact",
  ]);

  // Verify anchor IDs actually exist in rendered markup sources
  const allSource = tsxFiles
    .map((f) => fs.readFileSync(f, "utf8"))
    .join("\n");
  for (const anchor of validAnchors) {
    const id = anchor.slice(1);
    assert.ok(
      allSource.includes(`id="${id}"`),
      `Anchor ${anchor} has no matching id="${id}" in frontend/src`
    );
  }

  const literalHrefOrSrc = /\b(?:href|src)="([^"]+)"/g;
  for (const file of tsxFiles) {
    const content = fs.readFileSync(file, "utf8");
    let m;
    while ((m = literalHrefOrSrc.exec(content)) !== null) {
      const target = m[1];
      if (
        target.startsWith("https://") ||
        target.startsWith("mailto:")
      ) {
        continue;
      }
      if (target.startsWith("#")) {
        assert.ok(
          validAnchors.has(target),
          `Unknown anchor ${target} in ${path.relative(FRONTEND_DIR, file)}`
        );
        continue;
      }
      if (target.startsWith("/#")) {
        assert.ok(
          validAnchors.has(target.slice(1)),
          `Unknown hash route ${target} in ${path.relative(FRONTEND_DIR, file)}`
        );
        continue;
      }
      if (target.startsWith("/")) {
        if (validStaticRoutes.has(target)) continue;
        const assetPath = path.join(PUBLIC_DIR, target.slice(1));
        assert.ok(
          fs.existsSync(assetPath),
          `Broken internal route or missing public asset ${target} in ${path.relative(FRONTEND_DIR, file)}`
        );
      }
    }
  }
});

test("accessibility, reduced-motion, and SEO route files are present", () => {
  const globalsCss = fs.readFileSync(
    path.join(SRC_DIR, "app", "globals.css"),
    "utf8"
  );
  assert.match(globalsCss, /prefers-reduced-motion:\s*reduce/);
  assert.match(globalsCss, /:focus-visible/);

  // Every top-level page exposes #main-content for the Skip-to-content link
  const pageFiles = [
    path.join(SRC_DIR, "app", "page.tsx"),
    path.join(SRC_DIR, "app", "blog", "page.tsx"),
    path.join(SRC_DIR, "app", "blog", "[slug]", "page.tsx"),
    path.join(SRC_DIR, "app", "projects", "[slug]", "page.tsx"),
    path.join(SRC_DIR, "app", "not-found.tsx"),
  ];
  for (const pf of pageFiles) {
    assert.ok(fs.existsSync(pf), `Missing page ${pf}`);
    assert.match(
      fs.readFileSync(pf, "utf8"),
      /id="main-content"/,
      `Missing id="main-content" in ${path.relative(FRONTEND_DIR, pf)}`
    );
  }

  // SEO & social files exist
  assert.ok(fs.existsSync(path.join(SRC_DIR, "app", "sitemap.ts")));
  assert.ok(fs.existsSync(path.join(SRC_DIR, "app", "robots.ts")));
  assert.ok(fs.existsSync(path.join(SRC_DIR, "app", "opengraph-image.tsx")));
  assert.ok(fs.existsSync(path.join(SRC_DIR, "app", "twitter-image.tsx")));
  assert.ok(fs.existsSync(path.join(SRC_DIR, "app", "not-found.tsx")));
});

test("git ignores all .env files and zero secrets exist in committable text files", () => {
  for (const secretFile of [".env", "backend/.env", "frontend/.env.local"]) {
    const full = path.join(REPO_ROOT, secretFile);
    if (fs.existsSync(full)) {
      const out = execFileSync("git", ["check-ignore", secretFile], {
        cwd: REPO_ROOT,
        encoding: "utf8",
      }).trim();
      assert.equal(out, secretFile);
    }
  }

  const trackedAndUntracked = execFileSync(
    "git",
    ["ls-files", "--cached", "--others", "--exclude-standard"],
    { cwd: REPO_ROOT, encoding: "utf8" }
  )
    .split(/\r?\n/)
    .filter(Boolean);

  const secretPattern =
    /\b(gsk_[A-Za-z0-9]{15,}|AIza[0-9A-Za-z_-]{20,}|re_[A-Za-z0-9_]{15,}|sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/;
  const binaryExts = new Set([".png", ".jpg", ".jpeg", ".ico", ".pdf", ".webp"]);

  for (const rel of trackedAndUntracked) {
    const ext = path.extname(rel).toLowerCase();
    if (binaryExts.has(ext)) continue;
    const text = fs.readFileSync(path.join(REPO_ROOT, rel), "utf8");
    assert.ok(
      !secretPattern.test(text),
      `Potential secret key found in committable file: ${rel}`
    );
  }
});
