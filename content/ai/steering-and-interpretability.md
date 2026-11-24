---
title: Steering and interpretability
summary: Reading what a model represents inside, and nudging those internals to change how it behaves without retraining it.
icon: steer
tile: 6
status: written
order: 2
papers: ["shrivastava2026kggated"]
projects: ["neural-network-debugger"]
---

## What it is

Interpretability tries to work out what a network has learned by looking inside it: which layers encode which concepts, and which components cause which outputs. Activation steering goes one step further. Once you have a direction in the hidden states that corresponds to a behaviour, you add it during generation and the behaviour shifts, with no fine-tuning.

The little network on the home page is this idea in miniature: push one hidden unit and watch the outputs move.

## What I have worked on

**Steering without bending the facts.** Steering a model's tone can also change the facts in its answer, because the steering vector does not know which is which. Our preprint proposes Defactualize-Steer-Rehydrate: pull the facts out into a knowledge graph, steer the placeholder text, then put the verified values back. Across six LLaMA-family models it recovered significantly more verified entities than steering alone, though the absolute rate is still modest.

**Tooling.** Neural Network Debugger wraps a PyTorch or HuggingFace model so you can probe layers, run attribution, patch activations and train sparse autoencoders from one place.

## Open questions

- How much of a steering vector is the behaviour you wanted, and how much is something else riding along?
- Can you tell in advance which layer a concept will be easiest to steer at?
