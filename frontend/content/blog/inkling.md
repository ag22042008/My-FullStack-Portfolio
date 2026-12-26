---
title: "One topic, four agents"
summary: "Why Inkling splits research into four jobs."
date: "2026-12-25"
project: "inkling"
---

Researching a topic is really four jobs: finding sources, reading them, writing, and then being honest about what's weak. Asking one prompt to do all four hides where things go wrong.

So Inkling gives each job to its own agent.

![Inkling multi-agent research pipeline diagram](/blog/inkling-diagram.jpg)

## The team
- **Search** finds recent sources.
- **Read** picks one and scrapes it.
- **Write** turns the material into a report.
- **Critique** scores it out of 10 and says what's missing.

The last one is my favourite idea here. A report that tells you its own gaps is more useful than one that only sounds confident.

## Where it falls short
To save tokens, I trim what each agent receives, and the report leans on a single scraped page. So a good source can get missed. Reading two or three and comparing them is the next thing I'd try.

[Live demo](https://multi-agent-resarch-pipeline-6n4dy7ebqkrkkxnbbse7hw.streamlit.app/) | [Code](https://github.com/ag22042008/multi-agent-resarch-pipeline)
