---
title: "Teaching an app to listen like an interviewer"
summary: "My part of Varta AI, our final-year project."
date: "2026-12-25"
project: "varta-ai"
---

Knowing an answer and saying it well are different skills. You can understand something completely and still ramble when someone asks. That gap is what our final-year team project, Varta AI, is for: you practise out loud and get feedback.

I built two of its modes.

## The interview that reads your resume
Generic questions don't prepare you for much. So you upload your resume, the app searches the web for real interview questions, and an AI interviewer asks them and grades your answers.

## Explain it like I'm five
In Feynman mode you pick an audience, from a five-year-old to a non-technical adult, and explain a topic to them. It points out jargon, weak analogies and long sentences. Then you try again and compare.

I didn't want the score to depend on a model's mood, so plain code calculates it. The model only coaches, and anything it says that isn't backed by your words is thrown away.

## The part that took some thought
Good feedback needs to know what you did, not just what you said. But uploading video is heavy and personal. So face tracking runs inside your browser, and only small signals leave your device.

Then everything had to line up: where you looked, when each word was spoken, what your voice was doing. I built a stitcher that puts all of it on one timeline.

[Live demo](https://varta-ai-frontend.onrender.com/) | [Code](https://github.com/ag22042008/Vocalyze-AI)
