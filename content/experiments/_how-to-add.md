---
note: files starting with an underscore are ignored by the site
---

# Adding an experiment or an idea

Copy any file in this folder, rename it (the file name becomes the URL), and edit the block at the top:

- `title`    name of the experiment
- `summary`  one or two sentences, at most 200 characters
- `kind`     experiment | toy | idea
- `status`   idea | tinkering | working | shelved
- `date`     YYYY-MM or YYYY-MM-DD
- `tags`     e.g. ["agents", "rust"]
- `repo`     optional link to the code
- `demo`     optional link to something people can try (a URL, or a path on this site such as /)

Everything below the block is the write-up, in Markdown. For a bare idea, a few lines is enough.

The card gets a flask picture until you give it its own in `src/lib/experiment-art.ts` (one line: picture and colours).
