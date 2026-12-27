# Aditya Gupta — AI Engineer Portfolio

Personal portfolio built with **Next.js (App Router, TypeScript, Tailwind CSS, Framer Motion)** in `frontend/` and **FastAPI (Python, ChromaDB, Groq, Gemini, Resend)** in `backend/`.

## Structure Diagram

```mermaid
flowchart TB
    subgraph PAGES["Portfolio Pages"]
        Visitor(["Visitor"])
        Home["Home page\n(page.tsx)"]
        ProjectDetail["Project detail\n(page.tsx)"]
        BlogArticle["Blog article\n(page.tsx)"]
        BlogListing["Blog listing\n(page.tsx)"]
    end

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

    subgraph AICHAT["AI Chat (Backend)"]
        APIRoutes["API routes\n(main.py)"]
        RAG["Retrieval pipeline\n(rag.py)"]
        RateLimiter["Rate limiter\n(rate_limit.py)"]
        Config["App configuration\n(config.py)"]
        GitHubKnowledge["GitHub knowledge\n(github_knowledge.py)"]
    end

    subgraph CONTACT["Contact"]
        EmailService["Email service\n(email_service.py)"]
    end

    Gemini["Gemini"]
    GitHub["GitHub"]
    Groq["Groq"]
    Resend["Resend"]

    Visitor -->|browses portfolio| Home
    Home -->|presents skills| Skills
    Home -->|highlights projects| SelectedWork
    Home -->|presents background| About
    Home -->|lists posts| LatestPosts
    Home -->|introduces portfolio| Hero
    Home -.->|opens chat| ChatWidget

    ProjectDetail -->|loads project| ProjectContent
    BlogArticle -->|loads article| BlogContent
    BlogArticle -.->|loads related project data| ProjectContent
    BlogListing -->|lists posts| BlogContent

    ChatWidget -->|sends questions| APIRoutes
    APIRoutes -->|retrieves context| RAG
    APIRoutes -->|limits requests| RateLimiter
    APIRoutes -->|generates answer| Gemini
    APIRoutes -->|generates answer| Groq
    APIRoutes -->|sends contact email| EmailService

    RAG -->|fetches GitHub knowledge| GitHubKnowledge
    RAG --> Config
    GitHubKnowledge -->|fetches repositories| GitHub
    EmailService -->|sends email| Resend
