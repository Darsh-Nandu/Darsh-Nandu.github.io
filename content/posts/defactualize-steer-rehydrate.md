---
title: Defactualize, steer, rehydrate
date: 2026-07-01
summary: Activation steering can change a model's tone, but it can also bend the facts. A knowledge graph can keep them fixed.
tags: ["activation steering", "knowledge graphs", "agentic AI"]
draft: false
hasMath: false
---

# Defactualize, steer, rehydrate

Activation steering is an appealing way to control how a model writes. You add a direction to its hidden states and the output becomes more formal, or warmer, or more concise, with no fine-tuning. The problem is that the steering vector does not know which parts of a response are style and which are facts. Push hard enough on tone and an order number or a refund amount can change with it.

For an agent doing customer support, that is not acceptable. Our preprint, *Knowledge-Graph-Gated Defactualization*, proposes a way around it called **Defactualize-Steer-Rehydrate (DSR)**.

## The idea in three steps

1. **Defactualize.** Before steering, extract the salient entities with a layered pipeline (regex, NER, then a lexical classifier) and replace each with a typed placeholder. The facts are stored in a typed, salience-weighted knowledge graph.
2. **Steer.** Apply activation steering to the placeholder version. The model can change register freely because there are no facts left for it to distort.
3. **Rehydrate.** After generation, restore the verified values from the knowledge graph deterministically, guided by salience.

## How it did

We evaluated DSR on six LLaMA-family models, from 1B to 13B parameters, over 600 agent-to-agent customer-support cases (1,200 generations), with a separate knowledge-graph ablation.

DSR significantly increased verified-entity recovery compared with steering alone (Cohen's d = 0.225), while style control stayed effective. The absolute recovery rate is still modest, so this is a step and not a solution.

## Read more

The paper is on [arXiv](https://arxiv.org/abs/2608.20393), and the code, cached steering vectors and evaluation scripts are [public](https://github.com/Tanmay-IITDSAI/KG-Gated-Defactualization). It is joint work with Tanmay Kumar Shrivastava and Rajesh Kumar Mundotiya.
