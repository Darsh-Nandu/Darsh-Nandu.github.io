#!/usr/bin/env node
// normalize-icons.js: ensure every src/icons/*.txt is exactly 16x16 with allowed chars only.
import fs from "node:fs";
import path from "node:path";

const ICONS_DIR = path.join(process.cwd(), "src/icons");
const SIZE = 16;
const ALLOWED = new Set([".", "1", "2", "3", "4"]);

function centerPad(s, len) {
  if (s.length >= len) return s.slice(0, len);
  const pad = len - s.length;
  const left = Math.floor(pad / 2);
  const right = pad - left;
  return ".".repeat(left) + s + ".".repeat(right);
}

function normalize(file) {
  const content = fs.readFileSync(file, "utf8");
  let lines = content.replace(/\r\n/g, "\n").split("\n");
  // Drop trailing empty line(s) from final newline
  while (lines.length > 0 && lines[lines.length - 1] === "") lines.pop();
  // Keep only non-empty-ish rows? No, keep all rows, normalize each to SIZE
  lines = lines.map((l) => {
    // strip any disallowed chars -> dot
    return l
      .split("")
      .map((ch) => (ALLOWED.has(ch) ? ch : "."))
      .join("");
  });
  lines = lines.map((l) => centerPad(l, SIZE));
  // Ensure exactly SIZE rows
  while (lines.length < SIZE) lines.push(".".repeat(SIZE));
  lines = lines.slice(0, SIZE);
  fs.writeFileSync(file, lines.join("\n") + "\n");
  return lines;
}

function main() {
  const files = fs.readdirSync(ICONS_DIR).filter((f) => f.endsWith(".txt")).sort();
  for (const f of files) {
    const lines = normalize(path.join(ICONS_DIR, f));
    // verify allowed chars
    for (let i = 0; i < lines.length; i++) {
      for (const ch of lines[i]) {
        if (!ALLOWED.has(ch)) {
          console.error(`${f}: row ${i + 1} has disallowed char ${JSON.stringify(ch)}`);
          process.exit(1);
        }
      }
    }
  }
  console.log(`Normalized ${files.length} icon files to 16x16`);
}
main();
