# Adding an app

Each app is one YAML file in this folder. The file name is its address on the
Apps page: `uci-compute.yaml` is `/apps#uci-compute`. Files that start with an
underscore are skipped.

1. Copy `uci-compute.yaml`, rename it, and change the text. `order` decides which app comes first.
2. Put the pictures in `public/apps/<file name>/`: `icon.svg`, and for each
   picture tab a light and a dark screenshot in WebP, all the same size
   (about 1440 px wide). If the app has only one look, use the same file twice.
3. `terminal` is optional. Paste a real run, one line per entry. `~` at the
   start of a line makes it grey.
4. `facts` are up to four short things to know, each a name and a line.

An app that is not ready goes under "Coming Soon": give it `order`, `name`,
`tagline`, `summary`, `ground` and `soon: true`, and nothing else is needed.
