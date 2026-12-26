---
title: "What free API limits taught me"
summary: "Building a study app when every call counts."
date: "2026-12-25"
project: "study-insight-suite"
---

I had three study tools living separately: one for lecture recordings, one for questions on course files, and a tutor that gives hints instead of answers. Putting them in one app sounded like the easy part.

Then the free limits showed up.

![Study & Insight Suite architecture diagram](/blog/study-insight-suite-diagram.jpg)

## A two-hour lecture, 15 calls
Small audio chunks were eating my Whisper quota. Switching to 30-minute chunks brought a two-hour lecture down to 4 calls. I also save every transcript by its fingerprint, so the same file never costs me twice.

## Big PDFs, hard stop
Large documents ran into Gemini's per-minute cap. The app now paces itself, and if it gets interrupted, it continues from where it stopped.

## Waiting for nothing
When one provider hit its limit, the app could just sit there retrying. Now it gives up quickly and asks the other one, Groq or Gemini.

## What stayed with me
Users never see any of this, and that's the point. A demo has to work once. An app has to keep working.

[Live demo](https://student-tool-frontend.vercel.app/) | [Code](https://github.com/ag22042008/STUDENT-TOOL)
