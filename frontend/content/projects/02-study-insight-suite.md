---
order: 2
slug: study-insight-suite
title: Study & Insight Suite
subtitle: ""
badge: Vercel + Render
summary: Three-mode AI study platform across MinuteMind, CourseMate and Socratic Tutor.
stack: Python, FastAPI, LangChain, ChromaDB, Groq Whisper, GPT-OSS-120B, Gemini, FFmpeg, Pandas, Docker, Vercel, Render
image: /projects/study-insight-suite.png
imageWidth: 1877
imageHeight: 878
liveUrl: https://student-tool-frontend.vercel.app/
codeUrl: https://github.com/ag22042008/STUDENT-TOOL
---
- Groq and Gemini fall back to each other, with fail-fast timeouts.
- MinuteMind: FFmpeg chunking and SHA-256 caching cut daily Whisper quota use by about 75%; parallel transcription and map-reduce summaries.
- CourseMate: PDF and web Q&A with page citations and voice.
- Socratic Tutor: hint levels 0-4 with weak and strong topic tracking.
