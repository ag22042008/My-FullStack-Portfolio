---
title: "What free API limits taught me"
summary: "From silent FFmpeg bugs, decommissioned models, and rate limits in the early MinuteMind build to a resilient three-mode study suite."
date: "2026-12-25"
project: "study-insight-suite"
---

I had three study tools living separately: one for lecture recordings, one for questions on course files, and a tutor that gives hints instead of answers. Putting them in one app sounded like the easy part.

Then real 150 MB+ recordings and free-tier API limits showed up. Most of what shaped the final architecture actually came from stabilizing the very first version of MinuteMind.

![Study & Insight Suite architecture diagram](/blog/study-insight-suite-diagram.jpg)

## Phase 1: Initial development — stabilizing MinuteMind

On a whiteboard, a pipeline that turns long meeting videos into transcripts, summaries, action items, and open questions looks simple:

```text
Video -> Audio Chunks -> Whisper API -> Map-Reduce LLM Summary -> Structured Extraction
```

In practice, once I threw a real 150 MB+ recording at the early Streamlit Cloud version, every layer of that chain found a different way to break.

### 1. The opaque 500 error that wasn't the API's fault

The first wall I hit was brutal: every single video failed during transcription with zero useful feedback:

```text
Groq transcription failed after 3 attempts:
Error code: 500 - {'error': {'message': 'Internal Server Error', 'type': 'internal_server_error'}}
```

At first glance, a `500` looks like an upstream server outage. Retrying didn't help. Every video failed in the exact same way.

The bug wasn't Groq — it was how I was splitting audio with FFmpeg. Originally, I used `ffmpeg -f segment` (and initially `-c copy` on WAV files) to slice audio into chunks. That created two compounding issues:

- **Malformed, headerless segments:** Subsequent chunks emitted by `-f segment` can have incomplete or missing container headers, which Whisper's audio decoder rejects with an unhelpful `500`.
- **Oversized payloads and LPU limits:** Uncompressed WAV chunks easily approached Groq's 25 MB hard upload limit, and long chunks hit backend memory limits.

Instead of letting the segment muxer slice the stream in one pass, I probed the total duration with `ffprobe` and extracted each chunk with its own explicit `ffmpeg -ss / -t` call, freshly encoded as mono 16 kHz 64 kbps MP3:

```python
import math
import os
import subprocess


def chunk_audio(input_path: str, chunk_minutes: int = 4) -> list:
    chunk_secs = chunk_minutes * 60
    base = os.path.splitext(input_path)[0]
    probe = subprocess.run(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            input_path,
        ],
        capture_output=True, text=True,
    )
    if probe.returncode != 0:
        raise RuntimeError(f"ffprobe failed: {probe.stderr}")
    total_duration = float(probe.stdout.strip())
    total_chunks = math.ceil(total_duration / chunk_secs)
    chunks = []
    for i in range(total_chunks):
        start_time = i * chunk_secs
        out_file = f"{base}_chunk_{i:03d}.mp3"
        res = subprocess.run(
            [
                "ffmpeg", "-y",
                "-ss", str(start_time),
                "-t", str(chunk_secs),
                "-i", input_path,
                "-c:a", "libmp3lame",
                "-b:a", "64k",
                "-ar", "16000",
                "-ac", "1",
                out_file,
            ],
            capture_output=True, text=True,
        )
        if res.returncode != 0:
            raise RuntimeError(f"Chunk {i} failed: {res.stderr[-500:]}")
        chunks.append(out_file)
    return chunks
```

On the transcription side (`core/transcriber.py`), three small changes sealed the fix:

- Guard the 25 MB cap early before uploading.
- Pass the raw file object (`file=file`) directly to the Groq SDK instead of manually constructing MIME-type tuples.
- Switch to `whisper-large-v3-turbo` with exponential backoff retries (`1s`, `2s`, `4s`).

The `500` errors vanished immediately.

### 2. Never guess model IDs — query the live catalog

Once transcription started completing reliably, the pipeline stalled in summarization (`core/summarise.py`) and extraction (`core/extractor.py`) due to Mistral free-tier rate limits. Moving the LLM calls onto Groq seemed like the obvious simplification, until I hit a string of model errors back-to-back:

- `llama-3.1-8b-instant` -> `404 model_not_found`
- `llama3-8b-8192` -> `400 model_decommissioned`
- `mixtral-8x7b-32768` -> `400 model_decommissioned`

Model catalogs change fast, and relying on memorized names or outdated tutorials wastes deployment cycles. A 5-line script settled it in two seconds:

```python
from dotenv import load_dotenv
from groq import Groq

load_dotenv()
client = Groq()
print(sorted([m.id for m in client.models.list().data]))
```

That immediately returned the exact active models available to my API key (`whisper-large-v3-turbo`, `openai/gpt-oss-20b`, `openai/gpt-oss-120b`, and others) — no more guessing and no more blind redeploys.

### 3. Surviving free-tier rate limits (RPM and TPM)

With valid models wired up, long transcripts exposed the final boss of free-tier LLM pipelines: requests per minute (RPM) and tokens per minute (TPM).

**Pitfall A — Inverted text-splitter parameters:** When experimenting with chunk sizes in `RecursiveCharacterTextSplitter`, I accidentally ended up with `chunk_overlap` larger than `chunk_size`:

```python
# Don't do this: overlap > chunk_size
splitter = RecursiveCharacterTextSplitter(
    chunk_size=1000,
    chunk_overlap=8900,
)
```

When chunks are way too small or overlap exceeds chunk size, a long transcript explodes into far too many tiny requests and instantly triggers `429 Too Many Requests`. Making chunks large enough to use the context window cut down total API calls immediately:

```python
splitter = RecursiveCharacterTextSplitter(
    chunk_size=15000,
    chunk_overlap=1000,
)
```

**Pitfall B — List comprehensions as accidental DDoS loops:** This looks clean and idiomatic in Python:

```python
chunk_summaries = [map_chain.invoke({"text": chunk}) for chunk in chunks]
```

Against a free-tier LLM API, it fires requests back-to-back with zero breathing room and trips burst caps almost instantly. Replacing it with an explicit loop, a deliberate cooldown pause, and LangChain's `.with_retry()` wrapper made long recordings reliable:

```python
import time

chunk_summaries = []
for chunk in chunks:
    result = map_chain.invoke({"text": chunk})
    chunk_summaries.append(result)
    time.sleep(4)  # Let free-tier RPM/TPM buckets recover
```

Combining that pacing with `.with_retry(stop_after_attempt=3, wait_exponential_jitter=True)` and a recursive map-reduce loop for the final summary turned a fragile demo into a pipeline that can chew through long recordings without blowing up.

## Phase 2: How we adopted these lessons in Study & Insight Suite

When MinuteMind moved out of the early Streamlit build into the unified **Study & Insight Suite** (FastAPI + Next.js on Render and Vercel alongside CourseMate and Socratic Tutor), every debugging lesson from Phase 1 became a core design rule for the new architecture.

### A two-hour lecture: from 15 calls down to 4

The `ffprobe` + discrete `ffmpeg -ss / -t` MP3 chunking stayed, because every chunk is guaranteed to have valid headers and stay under the 25 MB upload cap. From there, we pushed chunk sizing further: moving from small chunks to 30-minute chunks brought a two-hour lecture down from 15 Whisper calls to 4 — cutting daily Whisper quota use by about 75% — while parallel transcription and map-reduce summaries kept turnaround fast. We also added SHA-256 fingerprint caching so the same file never costs quota twice.

### Live model selection and fail-fast provider fallback

The `client.models.list()` check is why the new build runs `openai/gpt-oss-120b` directly from Groq's active catalog instead of guessing legacy model names. And instead of sitting there retrying endlessly when one free-tier provider hits its limit, the FastAPI backend now uses fail-fast timeouts and falls back automatically between Groq and Gemini.

### Paced, resumable pipelines for big PDFs too

We carried the exact same chunk-sizing and pacing discipline over to CourseMate. Large PDFs used to run into a hard stop against Gemini's per-minute caps; now the app paces itself, and if processing gets interrupted, it resumes right from where it stopped.

## What stayed with me

- A `500` from an audio API often means malformed input. Re-encode chunks independently with `ffprobe` + `ffmpeg -ss / -t` rather than trusting `-f segment` with stream copy.
- Enforce upload size caps in your own code before sending bytes over the wire.
- Never hardcode LLM IDs from memory. Run `client.models.list()` against your actual key first.
- Fewer, larger chunks and explicit pacing beat aggressive parallelism on free-tier APIs.
- Pair deliberate throttling with jittered exponential retries and provider fallback so transient spikes don't kill a 10-minute job on chunk 9 of 10.

Users never see any of this, and that's the point. A demo has to work once. An app has to keep working.

[Live demo](https://student-tool-frontend.vercel.app/) | [Code](https://github.com/ag22042008/STUDENT-TOOL)
