---
title: arXiv papers as editorial reviews
summary: A reading app that turns arXiv papers into short, readable reviews, with a fallback that works without the model.
kind: toy
status: working
date: 2026-06-08
tags: ["reading", "arxiv"]
repo: https://github.com/Darsh-Nandu/scientific-ledger
---

I wanted paper summaries I would actually read. This app fetches arXiv papers and has a model rewrite each as a short editorial review, with a reading mode and filters. If the model is unavailable, a client-side parser builds a plainer review from the abstract.
