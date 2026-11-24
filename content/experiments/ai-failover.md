---
title: A router that fails over under load
summary: Send requests to a backup model provider when traffic passes a threshold or the main one starts erroring. Includes a load simulator.
kind: toy
status: working
date: 2026-06-09
tags: ["routing", "reliability"]
repo: https://github.com/Darsh-Nandu/ai-failover
demo: https://darsh-nandu.github.io/ai-failover/
---

A small router that watches concurrent load and switches to a fallback key when the count crosses a threshold, or when the primary returns rate-limit or server errors. The demo page has "ghost users" you can add to push it over the edge and watch it switch.
