# Aditya Gupta — AI Engineer Portfolio

Personal full-stack portfolio for **Aditya Gupta** (AI/ML Engineer building agentic AI, RAG systems, and FastAPI backends), featuring a notebook-inspired **Next.js** frontend and a **FastAPI** backend with a Resend contact form and an **"Ask about Aditya"** RAG chatbot.

- **Live Site:** https://my-full-stack-portfolio-nine.vercel.app
- **Backend API:** https://my-fullstack-portfolio-zxto.onrender.com

---

## Architecture & Tech Stack

![Portfolio Architecture Diagram](docs/architecture-diagram.jpg)

| Layer | Technologies | Hosting |
| :--- | :--- | :--- |
| **Frontend (`frontend/`)** | Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion | Vercel |
| **Backend (`backend/`)** | Python 3.12, FastAPI, Uvicorn, Pydantic, ChromaDB, httpx, Docker | Render |
| **AI & RAG** | Gemini (`EMBED_MODEL`) embeddings, ChromaDB in-memory vector store, Groq (`GROQ_MODEL`) chat completions | — |
| **Email** | Resend (`onboarding@resend.dev` sender, visitor `reply_to`) | — |
| **Content** | File-based Markdown in `frontend/content/` (projects & blog) and `backend/knowledge/` + allowlisted GitHub READMEs (RAG) | No database |

---

## Key Features

- **Hero & Navigation:** Burnt-orange (`#D9481C`) and cream (`#F6EFE7`) notebook aesthetic with ballpoint-blue (`#2B3A8C`) details, `Space Grotesk` + `Inter` typography, taped sketch portraits, and a full-screen staggered menu (`AG.`).
- **Featured & Open-Source Projects:** Dedicated `/projects/[slug]` pages and Markdown-driven cards for **Varta AI**, **Study & Insight Suite**, and **Inkling**, plus **More projects** GitHub cards.
- **Markdown Blog (`/blog`, `/blog/[slug]`):** Static-generated (`SSG`) technical write-ups with `next/image` WebP optimization and cross-links to project pages.
- **Contact Form (`#contact` → `POST /api/contact`):** Field validation, hidden honeypot spam trap, per-IP sliding-window rate limiting (5 requests / 10 min), and email delivery via Resend.
- **"Ask about Aditya" RAG Chatbot (`POST /api/chat`):**
  - Indexes public Markdown files from `backend/knowledge/` plus READMEs fetched via the GitHub REST API from an explicit allowlist of public repos (`STUDENT-TOOL`, `multi-agent-research-pipeline`, `financial-web-analyzer`, `My-final-year-project`, `customer-website-churn-prediction-model`, `second-innings-match-win-predictor`), with `raw.githubusercontent.com` fallback on `403`/`429`.
  - Built at startup and refreshed every 24 hours in the background (never fetched per chat message).
  - Prompt-injection guardrails, data-only README framing, message-length validation (1–500 chars), per-IP rate limiting (15 requests / 10 min), and a `"Waking up the server…"` cold-start indicator in the UI.
  - Fault-tolerant startup: if the RAG index fails to initialize, `GET /health` and `POST /api/contact` continue working normally.
- **SEO & Accessibility:** Dynamic `1200×630` OpenGraph/Twitter social preview images, `sitemap.xml`, `robots.txt`, custom `404` page, skip-to-content links, keyboard focus management, and `prefers-reduced-motion` support.

---

## Project Structure

```text
.
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app, CORS, lifespan startup, /health, /api/contact, /api/chat
│   │   ├── config.py            # Environment settings loader
│   │   ├── rag.py               # Chunking, Gemini embeddings, ChromaDB retrieval, Groq answers, 24h refresh
│   │   ├── github_knowledge.py  # Allowlisted GitHub REST README fetcher + sanitization
│   │   ├── email_service.py     # Resend contact email delivery
│   │   └── rate_limit.py        # Thread-safe per-IP sliding-window rate limiter
│   ├── knowledge/               # Public Markdown knowledge base for the chatbot
│   ├── tests/                   # 27 pytest tests (contact, chat, GitHub RAG, deployment checks)
│   ├── Dockerfile               # Render-ready Python 3.12 non-root container
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── content/
│   │   ├── projects/            # Featured project Markdown files
│   │   ├── blog/                # Blog post Markdown files
│   │   └── more-projects.md     # Additional GitHub project cards
│   ├── public/                  # Sketches, project screenshots, blog diagrams, resume.pdf
│   ├── src/
│   │   ├── app/                 # App Router pages, SEO routes (sitemap, robots, opengraph-image, not-found)
│   │   ├── components/          # Hero, Navbar, SelectedWork, AboutSection, SkillsSection, LatestPosts, ContactSection, ChatWidget, Footer
│   │   └── lib/                 # Markdown loaders & site config
│   ├── tests/site.test.mjs      # 6 Node tests (links, assets, accessibility, SEO, gitignore/secret scan)
│   └── .env.example
├── PORTFOLIO_SPEC.md
├── LOCAL_SETUP.md
└── .env.example
```

---

## Environment Variables

Copy [`backend/.env.example`](backend/.env.example) to `backend/.env` and [`frontend/.env.example`](frontend/.env.example) to `frontend/.env.local` (never commit `.env` or `.env.local`).

### Backend (`backend/.env`)

| Variable | Required | Description |
| :--- | :--- | :--- |
| `GROQ_API_KEY` | Yes (chat) | Groq API key for chat completions |
| `GROQ_MODEL` | Yes (chat) | Groq model name (e.g., `openai/gpt-oss-120b`) |
| `GEMINI_API_KEY` | Yes (chat) | Google Gemini API key for embeddings |
| `EMBED_MODEL` | Yes (chat) | Gemini embedding model (e.g., `models/gemini-embedding-001`) |
| `RESEND_API_KEY` | Yes (contact) | Resend API key for contact form emails |
| `CONTACT_TO` | Yes (contact) | Destination inbox email address |
| `FRONTEND_ORIGIN` | Yes | Allowed CORS origin (no trailing slash, e.g., `http://localhost:3000`) |
| `GITHUB_TOKEN` | Optional | GitHub read-only token to raise GitHub REST API rate limits |

### Frontend (`frontend/.env.local`)

| Variable | Required | Description |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | Yes | Backend API base URL (e.g., `http://localhost:8000`) |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Canonical site URL for `sitemap.xml`, `robots.txt`, and OpenGraph tags |

---

## Running Locally

### Start the Backend (Single Command)

From the repository root (after creating `backend/.env` and installing `backend/requirements.txt`):

    subgraph CONTENT["Portfolio Content"]
        Skills["Skills section\n(SkillsSection.tsx)"]
        SelectedWork["Selected work\n(SelectedWork.tsx)"]
        About["About section\n(AboutSection.tsx)"]
        LatestPosts["Latest posts\n(LatestPosts.tsx)"]
        Hero["Hero section\n(Hero.tsx)"]
        ChatWidget["Chat widget\n(ChatWidget.tsx)"]
        ProjectContent["Project content\n(projects.ts)"]
        BlogContent["Blog content\n(blog.ts)"]
    end

Or with Docker (`backend/Dockerfile`):

    subgraph CONTACT["Contact"]
        EmailService["Email service\n(email_service.py)"]
    end

Verify health: `GET http://localhost:8000/health` → `{"status":"ok"}`.

### Start the Frontend

From the repository root (after creating `frontend/.env.local`):

    ChatWidget -->|sends questions| APIRoutes
    APIRoutes -->|retrieves context| RAG
    APIRoutes -->|limits requests| RateLimiter
    APIRoutes -->|generates answer| Gemini
    APIRoutes -->|generates answer| Groq
    APIRoutes -->|sends contact email| EmailService

For development hot-reload, run `npm --prefix frontend run dev`. Open `http://localhost:3000`.

---

## Tests & Verification

```bash
# Backend: 27 pytest tests (Resend, Gemini, Groq, and GitHub mocked)
PYTHONPATH=backend backend/.venv/Scripts/pytest.exe backend/tests -v

# Frontend: 6 link/asset/SEO/secret checks, ESLint, and TypeScript check
npm --prefix frontend test
npm --prefix frontend run lint
npx --prefix frontend tsc --noEmit -p frontend/tsconfig.json
```

---

## Deployment

- **Backend (Render):** Connect the repo with **Root Directory** = `backend`, **Runtime** = `Docker`, **Health Check Path** = `/health`, and configure the backend environment variables (`FRONTEND_ORIGIN` set to your Vercel URL with no trailing slash).
- **Frontend (Vercel):** Connect the repo with **Root Directory** = `frontend`, **Framework Preset** = `Next.js`, and set `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_SITE_URL` as **Config** variables.
