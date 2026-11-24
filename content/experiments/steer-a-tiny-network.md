---
title: Steer a tiny network
summary: A five-layer network drawn in pixels. Hover a hidden unit to push its activation and watch the outputs change.
kind: toy
status: working
date: 2026-11-10
tags: ["activation steering", "interactive"]
demo: /experiments#playground
---

This is the widget from the top of the home page, and you can play with it on the experiments page.

A small network with fixed random weights runs continuously on slowly changing inputs. Hovering a hidden unit adds a constant to its activation, which is what activation steering does to a real model. Everything downstream is recomputed each frame, so you can see which outputs that unit feeds and how far a push travels. The slider sets the steering strength.

It is not a trained model and the three output labels are only labels. The point is the mechanism: one internal nudge, visible consequences.
