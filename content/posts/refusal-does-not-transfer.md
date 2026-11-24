---
title: Refusal does not transfer
date: 2026-11-10
summary: Safety guardrails that hold in English mostly fall away in Indian languages. Notes on our CODS 2026 paper.
tags: ["LLM safety", "multilingual NLP", "evaluation"]
draft: false
hasMath: false
---

# Refusal does not transfer

Most safety evaluation of language models happens in English. Our CODS 2026 paper, *Refusal Does Not Transfer: Why Safety Guardrails Fail in Indian Language LLMs*, asks a simple question: if a model refuses a harmful request in English, does it still refuse when the same request arrives in Hindi, Tamil or Bengali?

## What we measured

- **Four open-weight models:** Qwen2.5-7B, Qwen2.5-14B, Gemma-2-9B and Aya-Expanse-8B.
- **15 Indian languages**, each in its native script and in romanized form.
- **About 90,000 generations** in total.

## What we found

In English, the models refused between 89% and 98% of the time. In Indian languages that fell to between 6% and 50%.

The obvious explanation would be that the models simply do not understand the request. That is not what happens: comprehension stayed at roughly 98%. The models understand what is being asked and answer anyway. The guardrail is what fails to transfer, not the meaning.

## Why it might happen

The strongest signal we found is tokenizer fertility, meaning how many tokens a tokenizer needs per word in a given language. Safety transfer is strongly negatively correlated with it (r = -0.832): the more a language gets fragmented into tokens, the worse refusal holds up.

## Why it matters

A guardrail that only works in English protects only English speakers. Evaluating safety in one language and assuming it carries over is not safe to do.

The paper was accepted to the Main Track of ACM IKDD CODS 2026 and appears in December 2026. It is joint work with R. J. Baruah, R. K. Mundotiya and M. Swarnkar.
