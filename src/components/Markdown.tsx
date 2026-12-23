import { Fragment } from "react";
import { PhotoRow, type Photo } from "./PhotoRow";
import { FIGURES } from "./RefusalFigures";

const IMAGE = /^!\[([^\]]+)\]\((\/[^)\s]+)\)\s*$/;

/* A small Markdown renderer for posts: headings, paragraphs, lists, quotes,
   fenced code, images and {{figure name}} on their own line, and inline code / bold / italic /
   links. No dependencies. */
function inline(text: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  const re = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*]+\*)|(\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const t = m[0];
    if (m[1]) out.push(<code key={k++}>{t.slice(1, -1)}</code>);
    else if (m[2]) out.push(<strong key={k++}>{t.slice(2, -2)}</strong>);
    else if (m[3]) out.push(<em key={k++}>{t.slice(1, -1)}</em>);
    else {
      const [, label, href] = /\[([^\]]+)\]\(([^)]+)\)/.exec(t)!;
      const safe = /^(https?:|mailto:|\/|#)/.test(href) ? href : "#";
      out.push(
        <a key={k++} href={safe} {...(safe.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {label}
        </a>,
      );
    }
    last = m.index + t.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function Markdown({ source, skipTitle }: { source: string; skipTitle?: string }) {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let k = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    const fig = /^\{\{figure ([a-z-]+)\}\}\s*$/.exec(line);
    if (fig) {
      const Figure = FIGURES[fig[1]];
      if (!Figure) throw new Error(`Unknown figure "${fig[1]}" in a Markdown file`);
      i++;
      blocks.push(<Figure key={k++} />);
      continue;
    }
    if (IMAGE.test(line)) {
      // images on consecutive lines share a row
      const photos: Photo[] = [];
      for (let img; i < lines.length && (img = IMAGE.exec(lines[i])); i++) photos.push({ alt: img[1], src: img[2] });
      blocks.push(<PhotoRow key={k++} photos={photos} />);
      continue;
    }
    if (line.startsWith("```")) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) code.push(lines[i++]);
      i++;
      blocks.push(
        <pre key={k++}>
          <code>{code.join("\n")}</code>
        </pre>,
      );
      continue;
    }
    const h = /^(#{1,4})\s+(.*)$/.exec(line);
    if (h) {
      i++;
      if (h[1].length === 1 && skipTitle && h[2].trim() === skipTitle.trim()) continue;
      const Tag = h[1].length <= 2 ? "h2" : "h3";
      blocks.push(<Tag key={k++}>{inline(h[2])}</Tag>);
      continue;
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const items: string[] = [];
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*([-*]|\d+\.)\s+/, ""));
      const Tag = ordered ? "ol" : "ul";
      blocks.push(
        <Tag key={k++}>
          {items.map((it, j) => (
            <li key={j}>{inline(it)}</li>
          ))}
        </Tag>,
      );
      continue;
    }
    if (line.startsWith(">")) {
      const q: string[] = [];
      while (i < lines.length && lines[i].startsWith(">")) q.push(lines[i++].replace(/^>\s?/, ""));
      blocks.push(<blockquote key={k++}>{inline(q.join(" "))}</blockquote>);
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|```|>|\s*([-*]|\d+\.)\s+)/.test(lines[i])) para.push(lines[i++]);
    blocks.push(<p key={k++}>{inline(para.join(" "))}</p>);
  }
  return <Fragment>{blocks}</Fragment>;
}
