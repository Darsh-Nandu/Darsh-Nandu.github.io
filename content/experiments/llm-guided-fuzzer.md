---
title: A fuzzer that asks an LLM where to poke
summary: Instead of mutating inputs by fixed rules, ask a model which inputs are most likely to break the program.
kind: experiment
status: tinkering
date: 2026-08-22
tags: ["security", "fuzzing"]
repo: https://github.com/Darsh-Nandu/Fuzzer-guided-by-an-LLM
---

Classic fuzzers mutate inputs with simple rules and rely on volume. This experiment swaps the rule-based mutator for a model that proposes inputs, to see whether guidance beats brute force.

Early days: there is a first implementation and no measurements yet.
