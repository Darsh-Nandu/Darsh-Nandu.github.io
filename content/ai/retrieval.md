---
title: Retrieval
summary: Getting the right context in front of a model: chunking, indexing, and keeping an index fresh as the source changes.
icon: search
tile: 3
status: drafting
order: 4
papers: []
projects: ["ast-surgeon","ai-system-design"]
---

Notes in progress.

The short version of what I will write up: retrieval quality is decided mostly before the model is involved, by how the source is split and indexed. AST Surgeon is my take on that for code. It chunks along the syntax tree instead of by line count, and re-embeds only the chunks that changed.
