import asyncio
import base64
import logging
import re
from dataclasses import dataclass
from urllib.parse import urlparse

import httpx

logger = logging.getLogger("portfolio.github")

GITHUB_API_BASE = "https://api.github.com"
GITHUB_OWNER = "ag22042008"
ALLOWED_GITHUB_REPOS: tuple[str, ...] = (
    "STUDENT-TOOL",
    "multi-agent-research-pipeline",
    "financial-web-analyzer",
    "My-final-year-project",
    "customer-website-churn-prediction-model",
    "second-innings-match-win-predictor",
)

REPO_PROJECT_NAMES: dict[str, str] = {
    "STUDENT-TOOL": "Study & Insight Suite",
    "multi-agent-research-pipeline": "Inkling",
    "financial-web-analyzer": "Financial Report Analyzer",
    "My-final-year-project": "AI Technical Interview Prep",
    "customer-website-churn-prediction-model": "Bank Churn Prediction",
    "second-innings-match-win-predictor": "IPL Second Innings Win Predictor",
}

REPO_MATCH_KEYWORDS: dict[str, tuple[str, ...]] = {
    "STUDENT-TOOL": ("study", "insight", "minutemind", "coursemate", "socratic", "student-tool"),
    "multi-agent-research-pipeline": ("inkling", "multi-agent", "research pipeline"),
    "financial-web-analyzer": ("financial", "report analyzer"),
    "My-final-year-project": ("technical interview", "interview prep", "final-year"),
    "customer-website-churn-prediction-model": ("churn", "bank churn"),
    "second-innings-match-win-predictor": ("ipl", "second innings", "second-innings", "win predictor"),
}

GITHUB_REFRESH_INTERVAL_SECONDS = 24 * 60 * 60  # 24 hours
MAX_README_CHARS = 12_000

_HTML_COMMENT_RE = re.compile(r"<!--[\s\S]*?-->")
_SCRIPT_STYLE_RE = re.compile(
    r"<(script|style)\b[^>]*>[\s\S]*?</\1>", re.IGNORECASE
)
_README_INJECTION_LINE_RE = re.compile(
    r"(ignore\s+(all\s+|any\s+)?(previous|prior|above|system)\s+(instructions|rules|prompts))"
    r"|((reveal|print|output|show|dump)\s+(your\s+|the\s+)?(system\s+prompt|hidden\s+prompt|api\s+key))"
    r"|(^\s*(system\s+instruction|assistant\s+instruction|override\s+rules)\s*:)",
    re.IGNORECASE,
)


@dataclass(frozen=True)
class ReadmeDocument:
    repo: str
    markdown: str


@dataclass(frozen=True)
class RepoFetchDiagnostic:
    repo: str
    status_code: int | None
    document: ReadmeDocument | None


def sanitize_readme_markdown(raw_markdown: str) -> str:
    """Clean untrusted README text so it is stored strictly as factual reference data."""
    text = raw_markdown.replace("\r\n", "\n")
    text = _HTML_COMMENT_RE.sub("", text)
    text = _SCRIPT_STYLE_RE.sub("", text)

    safe_lines: list[str] = []
    for line in text.split("\n"):
        if _README_INJECTION_LINE_RE.search(line):
            continue
        safe_lines.append(line)

    cleaned = "\n".join(safe_lines).strip()
    if len(cleaned) > MAX_README_CHARS:
        cleaned = cleaned[:MAX_README_CHARS].rsplit("\n", 1)[0].strip()
    return cleaned


def _decode_readme_response(response: httpx.Response) -> str | None:
    content_type = (response.headers.get("content-type") or "").lower()
    if "json" in content_type:
        try:
            payload = response.json()
        except Exception:
            return None
        if not isinstance(payload, dict):
            return None
        encoded = payload.get("content")
        encoding = payload.get("encoding")
        if isinstance(encoded, str) and encoding == "base64":
            try:
                raw_bytes = base64.b64decode(encoded)
                return raw_bytes.decode("utf-8", errors="replace")
            except Exception:
                return None
        return None

    return response.text


async def _fetch_single_repo_readme_with_status(
    client: httpx.AsyncClient,
    repo: str,
    headers: dict[str, str],
) -> RepoFetchDiagnostic:
    if repo not in ALLOWED_GITHUB_REPOS:
        return RepoFetchDiagnostic(repo=repo, status_code=None, document=None)

    url = f"{GITHUB_API_BASE}/repos/{GITHUB_OWNER}/{repo}/readme"
    try:
        response = await client.get(url, headers=headers)
        if response.status_code in (301, 302, 307, 308):
            location = response.headers.get("location", "")
            if urlparse(location).hostname == "api.github.com":
                response = await client.get(location, headers=headers)

        status = response.status_code
        if status in (403, 429):
            # Fallback to raw.githubusercontent.com when api.github.com is rate-limited on shared cloud IPs
            for branch in ("main", "master"):
                raw_url = f"https://raw.githubusercontent.com/{GITHUB_OWNER}/{repo}/{branch}/README.md"
                raw_res = await client.get(
                    raw_url,
                    headers={"User-Agent": "aditya-gupta-portfolio-rag"},
                )
                if raw_res.status_code == 200 and raw_res.text.strip():
                    sanitized = sanitize_readme_markdown(raw_res.text)
                    if sanitized:
                        return RepoFetchDiagnostic(
                            repo=repo,
                            status_code=raw_res.status_code,
                            document=ReadmeDocument(repo=repo, markdown=sanitized),
                        )
        if status != 200:
            return RepoFetchDiagnostic(repo=repo, status_code=status, document=None)

        decoded = _decode_readme_response(response)
        if not decoded:
            return RepoFetchDiagnostic(repo=repo, status_code=status, document=None)

        sanitized = sanitize_readme_markdown(decoded)
        if not sanitized:
            return RepoFetchDiagnostic(repo=repo, status_code=status, document=None)

        return RepoFetchDiagnostic(
            repo=repo,
            status_code=status,
            document=ReadmeDocument(repo=repo, markdown=sanitized),
        )
    except Exception:
        # Never log headers or tokens
        return RepoFetchDiagnostic(repo=repo, status_code=None, document=None)


async def fetch_allowlisted_github_readmes_with_diagnostics(
    *,
    github_token: str = "",
) -> list[RepoFetchDiagnostic]:
    headers: dict[str, str] = {
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "aditya-gupta-portfolio-rag",
    }
    cleaned_token = github_token.strip()
    if cleaned_token:
        headers["Authorization"] = f"Bearer {cleaned_token}"

    try:
        async with httpx.AsyncClient(
            timeout=15.0,
            follow_redirects=False,
        ) as client:
            results = await asyncio.gather(
                *(
                    _fetch_single_repo_readme_with_status(client, repo, headers)
                    for repo in ALLOWED_GITHUB_REPOS
                ),
                return_exceptions=True,
            )
    except Exception:
        return [
            RepoFetchDiagnostic(repo=repo, status_code=None, document=None)
            for repo in ALLOWED_GITHUB_REPOS
        ]

    diagnostics: list[RepoFetchDiagnostic] = []
    for repo, item in zip(ALLOWED_GITHUB_REPOS, results):
        if isinstance(item, RepoFetchDiagnostic):
            diagnostics.append(item)
        else:
            diagnostics.append(
                RepoFetchDiagnostic(repo=repo, status_code=None, document=None)
            )
    return diagnostics


async def fetch_allowlisted_github_readmes(
    *,
    github_token: str = "",
) -> list[ReadmeDocument]:
    """Fetch README files via GitHub REST API for the allowlisted public repos only."""
    diagnostics = await fetch_allowlisted_github_readmes_with_diagnostics(
        github_token=github_token,
    )
    return [d.document for d in diagnostics if d.document is not None]
