# Aditya Gupta's projects

## Varta AI (Vocalyze AI)
Varta AI is a final-year team project: a multimodal speech and interview coach, with 3 of 4 modes live.
Aditya's part in Varta AI: the AI Interview and Feynman (ELI5) modes, in-browser MediaPipe video analysis, and the stitcher that aligns gaze, word timestamps and audio events.
Varta AI stack: Python, FastAPI, Next.js, LangGraph, MediaPipe, Groq Whisper, Llama 3.3 70B, Tavily, Docker.
Varta AI live: https://varta-ai-frontend.onrender.com/
Varta AI code: https://github.com/ag22042008/Vocalyze-AI
AI Interview mode: takes a PDF resume, finds real interview questions with Tavily Search, and an adaptive Llama 3.3 70B interviewer on Groq grades answers. MediaPipe video analysis (478 landmarks, 4-8 fps) runs in the browser, so only audio and compact telemetry reach the server.
Feynman mode: a LangGraph pipeline (Whisper transcription, four parallel analysis nodes, LLM coaching) scores an explanation for jargon, analogies, simplicity and vocal energy against audience personas. Scores come from deterministic code, and LLM output not grounded in the transcript is dropped.

## Study & Insight Suite
A three-mode study app: MinuteMind (recordings to summaries), CourseMate (questions over PDFs and web pages with page citations) and Socratic Tutor (hint levels 0-4, weak and strong topics).
Study & Insight Suite stack: Python, FastAPI, LangChain, ChromaDB, Groq, Gemini, FFmpeg, Pandas, HTML/CSS/JS, Docker, Vercel, Render.
Study & Insight Suite live: https://student-tool-frontend.vercel.app/
Study & Insight Suite code: https://github.com/ag22042008/STUDENT-TOOL

### Challenges solved in Study & Insight Suite (free API limits)
- Small audio chunks used up the Whisper quota. With 30-minute chunks, a two-hour lecture takes 4 calls instead of 15. Transcripts are saved by file fingerprint, so a file is transcribed only once.
- Large PDFs hit Gemini's per-minute cap. The app paces itself and resumes where it stopped.
- When Groq or Gemini hits a limit, the app quickly switches to the other.

## Unified AI Student Assistant
A Streamlit dashboard version of the three study tools: MinuteMind, CourseMate-AI and Socratic Tutor.
CourseMate-AI has switchable Gemini and Mistral backends, page-cited answers and voice queries; on 10 manually checked test questions, all 10 answers were satisfactory.
Stack: Python, Streamlit, LangChain, ChromaDB, Groq Whisper, Gemini, Mistral AI, Pandas, gTTS.
Live: https://ai-sudentassistant-cjeybzvunzppshmbucctkj.streamlit.app/

## Inkling
A multi-agent research pipeline with Search, Read, Write and Critique agents. The critic scores each report out of 10.
Inkling turns one topic into a researched report: Tavily finds recent sources, the Reader agent scrapes the most relevant one, Mistral AI drafts the report, and the critic flags gaps and weak claims.
Inkling stack: LangChain, LangGraph, Mistral AI, Tavily, BeautifulSoup, Streamlit.
Inkling live: https://multi-agent-resarch-pipeline-6n4dy7ebqkrkkxnbbse7hw.streamlit.app/
Inkling code: https://github.com/ag22042008/multi-agent-resarch-pipeline

## Other projects
Financial report analyzer (RAG), AI technical interview prep, bank churn prediction, stock news sentiment (FinBERT), IPL win predictor, JEE rank predictor. Code is on GitHub: https://github.com/ag22042008

## More repositories on GitHub
- MinuteMind: turns meeting recordings into summaries, action items, key decisions, open questions and a chatbot, using LangChain with Groq or Gemini and map-reduce for long meetings. https://github.com/ag22042008/Minute_Mind
- CourseMate-AI College Assistant: LangGraph conditional RAG over academic and fee PDFs, with FAISS, page-level citations and a Streamlit UI. https://github.com/ag22042008/Course-mate-AI-College-Assistant
- AI Financial Advisor: RAG analysis of company financial reports using Mistral embeddings, ChromaDB and MMR retrieval. https://github.com/ag22042008/financial-web-analyzer
- AI Technical Interview Prep: FastAPI and Streamlit app that takes a PDF resume, finds interview questions with Tavily and grades answers with Llama 3.3 70B on Groq. https://github.com/ag22042008/My-final-year-project
- IPL Win Predictor: second-innings win probability using Logistic Regression, Scikit-learn and Streamlit. https://github.com/ag22042008/second-innings-match-win-predictor
- AI Code Generator and Explainer: Streamlit app using LangChain and Gemini to write and explain Java code. https://github.com/ag22042008/Ai-code-reviewer-with-explanation-implementation-of-runnablepassthrough
- DSA practice in Java: https://github.com/ag22042008/java-DataStructures-coding-files
