---
title: LLM safety
summary: Whether a model reliably refuses harmful requests, and why the guardrails that hold in English can fall away elsewhere.
icon: shield
tile: 2
status: written
order: 1
papers: ["baruah2026refusal"]
projects: []
---

## What it is

Safety work asks a plain question: when someone asks a model for something harmful, does it reliably say no? Refusal is a learned behaviour, not a rule in the code, so it can be strong in one setting and weak in another.

## What I have found

Most safety testing is done in English. In our CODS 2026 paper we ran the same harmful requests through four open-weight models in 15 Indian languages, in native and romanized script, about 90,000 generations in all.

- Refusal fell from 89-98% in English to 6-50% in Indian languages.
- Comprehension stayed near 98%, so the models understood the request and answered anyway.
- How badly safety transfers tracks tokenizer fertility closely (r = -0.832): the more a language is broken into tokens, the weaker the refusal.

## Why I care

A guardrail that only works in English protects only English speakers. I think safety results should be reported per language, the way accuracy is.

## Open questions I keep coming back to

- Is the failure in the refusal direction itself, or in whether a non-English prompt ever reaches it?
- Does safety tuning on a handful of languages transfer to their relatives?
