---
title: An agent with graph memory, in Rust
summary: A Rust agent that keeps its long-term memory in one graph-vector database: similar memories, ordered conversations and facts together.
kind: experiment
status: working
date: 2026-06-22
tags: ["agents", "memory", "rust"]
repo: https://github.com/Darsh-Nandu/helix-agent
---

A testbed for one question: what happens if an agent's memory is a single store that is both a vector index and a graph?

Each turn follows a recall, respond, remember loop. Memories are found by vector search, conversation turns are chained in order with edges, and facts are stored as a small knowledge graph of entities and statements. It is written in Rust on HelixDB.
