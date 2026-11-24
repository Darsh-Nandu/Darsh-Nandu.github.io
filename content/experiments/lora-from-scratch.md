---
title: LoRA in one notebook
summary: Low-rank adaptation written from scratch and tested by teaching an MNIST classifier one extra digit.
kind: experiment
status: working
date: 2026-04-21
tags: ["fine-tuning", "from scratch"]
repo: https://github.com/Darsh-Nandu/Low-Rank-Adaptation-From-Scratch
---

LoRA adds a small low-rank update to frozen weights instead of retraining them. This notebook implements it directly in PyTorch, with a switch to turn the adapters on and off and checks that the original weights never change, then trains only the adapters on a single digit.
