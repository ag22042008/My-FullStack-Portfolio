# Aditya Gupta — AI Engineer Portfolio

Personal portfolio built with **Next.js (App Router, TypeScript, Tailwind CSS, Framer Motion)** in `frontend/` and **FastAPI (Python, ChromaDB, Groq, Gemini, Resend)** in `backend/`.

## Start the Backend (Single Command)

From the repository root (after creating `backend/.env` from [`backend/.env.example`](backend/.env.example) and installing [`backend/requirements.txt`](backend/requirements.txt)):

```bash
uvicorn app.main:app --app-dir backend --host 0.0.0.0 --port 8000
```

Or inside Docker (`backend/Dockerfile`):

```bash
docker build -t portfolio-backend ./backend
docker run -p 8000:8000 --env-file backend/.env portfolio-backend
```

The backend exposes:
- `GET /health`
- `POST /api/contact` (validated contact form via Resend)
- `POST /api/chat` ("Ask about Aditya" RAG chatbot grounded in `backend/knowledge/` and allowlisted GitHub READMEs)

## Start the Frontend

From the repository root (after creating `frontend/.env.local` from [`frontend/.env.example`](frontend/.env.example)):

```bash
npm --prefix frontend install
npm --prefix frontend run build
npm --prefix frontend run start
```

Open `http://localhost:3000`.

## Tests & Checks

```bash
# Backend (26 pytest tests with Resend, Gemini, Groq, and GitHub mocked)
PYTHONPATH=backend backend/.venv/Scripts/pytest.exe backend/tests -v

# Frontend (link, asset, secret-scan, accessibility, and SEO checks + lint + types)
npm --prefix frontend test
npm --prefix frontend run lint
npx --prefix frontend tsc --noEmit -p frontend/tsconfig.json
```
