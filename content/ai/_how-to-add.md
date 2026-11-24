---
note: files starting with an underscore are ignored by the site
---

# Adding an AI note

Copy any file in this folder, rename it (the file name becomes the URL), and edit the block at the top:

- `title`     shown on the tile and the page
- `summary`   one or two sentences, at most 180 characters
- `icon`      one of: shield, steer, agent, search, flask, chat, erase, code, graph, eye, doc, server, ladder, chart
- `tile`      colour, 1 to 8
- `status`    written | drafting | planned
- `order`     position on the page (lower comes first)
- `papers`    keys from content/research/publications.bib, e.g. ["baruah2026refusal"]
- `projects`  slugs from content/projects/index.json, e.g. ["meridian"]

Everything below the block is the note itself, in Markdown.
