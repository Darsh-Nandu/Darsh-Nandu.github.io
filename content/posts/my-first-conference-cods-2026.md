---
title: "My first conference: CODS 2026"
date: 2026-12-23
summary: Four days at Dhirubhai Ambani University in Gandhinagar, one poster, and what I learned from explaining our work to people seeing it for the first time.
tags: ["CODS 2026", "conference", "LLM safety"]
draft: false
hasMath: false
---

# My first conference: CODS 2026

From 13 to 16 December I was at CODS 2026, the 14th ACM IKDD International Conference on Data Science, held at Dhirubhai Ambani University in Gandhinagar. It was my first conference, and I was there with a paper of our own. It was a very good first experience, and all the keynote talks were very insightful and inspiring.

![My certificate of participation from CODS 2026](/photos/cods-2026-certificate.webp)
![Explaining our poster to two visitors at CODS 2026](/photos/cods-2026-poster.webp)

## What we presented

Our paper is called [Refusal Does Not Transfer: Why Safety Guardrails Fail in Indian Language LLMs](/papers/baruah2026refusal/). The question behind it is simple. If a language model refuses a harmful request in English, does it still refuse when the same request comes in Hindi or Tamil?

Mostly, it does not. The four open models we tested refused 89 to 98% of harmful requests in English, but only 6 to 50% across 15 Indian languages. They understood the languages well enough to answer harmless questions, so understanding was not the problem. The main results, with charts, are on [the paper's research page](/papers/baruah2026refusal/).

## Explaining it in person

Writing a paper and explaining it to someone standing in front of you are two different skills. On paper, you have pages to build up an idea. At a poster, you have a minute or two, and the other person may not work on your topic at all.

So I learned to start with the result and not the method. "The model says no in English and yes in Tamil" is easy to follow. The benign twins, the wrappers and the tokenizers can come after that, once someone wants to know why.

## What I am taking back

- **Say the main result first.** If one sentence does not make sense to a visitor, more detail will not help.
- **Be clear about the limits.** We found a strong correlation between how much a language is split into tokens and how badly refusal holds up. That is not proof of a cause, and it is better to say so before someone asks.
- **Know the basics of your own work best.** How we labelled a response, or why every harmful prompt has a harmless twin, matters more in a conversation than the most complicated part of the analysis.
- **Look at other people's work.** Walking past a row of posters is a quick way to see how many different problems people are working on.

## Thank you

Thank you to my co-authors, Rup Jyoti Baruah, Rajesh Kumar Mundotiya and Mayank Swarnkar, for their guidance through this work. Thank you also to the CODS 2026 organisers and sponsors for the student travel grant that supported my trip, and to everyone who stopped at our poster.

If you are a student wondering whether to submit to a conference or apply for a travel grant, I would say go for it. Attending CODS 2026 has only increased my interest, and I want to go to many more events like this.
