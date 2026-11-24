---
title: Agents
summary: Models that plan, call tools and remember: what makes them work, and what makes them go wrong.
icon: agent
tile: 5
status: written
order: 3
papers: ["shrivastava2026kggated"]
projects: ["meridian","blog-writing-agent","ai-system-design"]
---

## What it is

An agent is a model in a loop: it reads the situation, decides on an action, calls a tool, looks at the result, and repeats until the job is done. The interesting engineering is everything around the model: which tools it has, what it remembers between steps and between sessions, and what stops it when it is going in circles.

## What I have built

- **Meridian** is a software engineering agent I built without a framework: my own loop, a namespace sandbox for every command it runs, and a grader that checks its work against tests it never saw.
- **Blog Writing Agent** researches before it writes and pauses twice for a human to review.
- **AI System Design** has my designs for the unglamorous parts: loop detection and recovery, and confidence-gated execution for actions that cannot be undone.

## What I have learned so far

- Tools with narrow, well-described jobs beat one clever general tool.
- Tests are the best feedback signal an agent can get; without them it grades its own homework.
- Most failures are loops and silent wrong turns, not dramatic errors, so detection matters more than raw capability.
