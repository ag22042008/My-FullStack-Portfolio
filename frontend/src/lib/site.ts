export const SITE_NAME = "Aditya Gupta";
export const SITE_TITLE = "Aditya Gupta — AI Engineer";
export const SITE_DESCRIPTION =
  "Machine Learning developer building agentic AI, RAG and LLM apps with Python and FastAPI.";

export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    "https://aditya-gupta-portfolio.vercel.app";
  return raw.replace(/\/$/, "");
}
