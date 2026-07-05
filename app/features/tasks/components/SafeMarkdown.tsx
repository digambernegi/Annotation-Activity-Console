"use client";

import type { ReactNode } from "react";

type MarkdownBlock =
  | { type: "heading"; level: 1 | 2 | 3 | 4 | 5 | 6; text: string }
  | { type: "paragraph"; text: string }
  | { type: "code"; language: string | null; lines: string[] }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "blockquote"; lines: string[] };

function normalizeUrl(value: string) {
  try {
    const url = new URL(value, "https://example.com");
    if (url.protocol === "http:" || url.protocol === "https:" || url.protocol === "mailto:") {
      return value;
    }
  } catch {
    return null;
  }

  return null;
}

function parseInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let cursor = 0;
  let key = 0;

  const pushText = (segment: string) => {
    if (segment.length > 0) {
      nodes.push(<span key={`text-${key++}`}>{segment}</span>);
    }
  };

  while (cursor < text.length) {
    const remaining = text.slice(cursor);

    const codeMatch = remaining.match(/^`([^`]+)`/);
    if (codeMatch) {
      nodes.push(
        <code key={`code-${key++}`} className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.92em] text-slate-900">
          {codeMatch[1]}
        </code>,
      );
      cursor += codeMatch[0].length;
      continue;
    }

    const strongMatch = remaining.match(/^\*\*([^*]+)\*\*/);
    if (strongMatch) {
      nodes.push(
        <strong key={`strong-${key++}`} className="font-semibold text-slate-950">
          {parseInline(strongMatch[1])}
        </strong>,
      );
      cursor += strongMatch[0].length;
      continue;
    }

    const emphasisMatch = remaining.match(/^\*([^*]+)\*/);
    if (emphasisMatch) {
      nodes.push(
        <em key={`em-${key++}`} className="italic text-slate-900">
          {parseInline(emphasisMatch[1])}
        </em>,
      );
      cursor += emphasisMatch[0].length;
      continue;
    }

    const linkMatch = remaining.match(/^\[([^\]]+)\]\(([^)]+)\)/);
    if (linkMatch) {
      const href = normalizeUrl(linkMatch[2]);
      nodes.push(
        href ? (
          <a key={`link-${key++}`} href={href} target="_blank" rel="noreferrer" className="text-sky-700 underline">
            {parseInline(linkMatch[1])}
          </a>
        ) : (
          <span key={`link-${key++}`}>{linkMatch[0]}</span>
        ),
      );
      cursor += linkMatch[0].length;
      continue;
    }

    const nextSpecial = remaining.search(/[`*\[]/);
    if (nextSpecial === -1) {
      pushText(remaining);
      break;
    }

    pushText(remaining.slice(0, nextSpecial));
    cursor += nextSpecial;
  }

  return nodes;
}

function parseMarkdown(source: string): MarkdownBlock[] {
  const lines = source.replaceAll("\r\n", "\n").split("\n");
  const blocks: MarkdownBlock[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    const trimmed = line.trim();

    if (trimmed.length === 0) {
      index += 1;
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,6})\s+(.*)$/);
    if (headingMatch) {
      blocks.push({
        type: "heading",
        level: headingMatch[1].length as 1 | 2 | 3 | 4 | 5 | 6,
        text: headingMatch[2],
      });
      index += 1;
      continue;
    }

    if (trimmed.startsWith("```")) {
      const language = trimmed.slice(3).trim() || null;
      const codeLines: string[] = [];
      index += 1;
      while (index < lines.length && !lines[index].trim().startsWith("```")) {
        codeLines.push(lines[index]);
        index += 1;
      }
      if (index < lines.length) {
        index += 1;
      }
      blocks.push({ type: "code", language, lines: codeLines });
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (index < lines.length && /^[-*]\s+/.test(lines[index].trim())) {
        items.push(lines[index].trim().replace(/^[-*]\s+/, ""));
        index += 1;
      }
      blocks.push({ type: "list", ordered: false, items });
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (index < lines.length && /^\d+\.\s+/.test(lines[index].trim())) {
        items.push(lines[index].trim().replace(/^\d+\.\s+/, ""));
        index += 1;
      }
      blocks.push({ type: "list", ordered: true, items });
      continue;
    }

    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (index < lines.length && lines[index].trim().startsWith(">")) {
        quoteLines.push(lines[index].trim().replace(/^>\s?/, ""));
        index += 1;
      }
      blocks.push({ type: "blockquote", lines: quoteLines });
      continue;
    }

    const paragraphLines: string[] = [trimmed];
    index += 1;
    while (
      index < lines.length &&
      lines[index].trim().length > 0 &&
      !/^(#{1,6})\s+/.test(lines[index].trim()) &&
      !lines[index].trim().startsWith("```") &&
      !/^[-*]\s+/.test(lines[index].trim()) &&
      !/^\d+\.\s+/.test(lines[index].trim()) &&
      !lines[index].trim().startsWith(">")
    ) {
      paragraphLines.push(lines[index].trim());
      index += 1;
    }
    blocks.push({ type: "paragraph", text: paragraphLines.join(" ") });
  }

  return blocks;
}

export function SafeMarkdown({ content }: Readonly<{ content: string }>) {
  const blocks = parseMarkdown(content);
  let blockKey = 0;

  return (
    <div className="space-y-4">
      {blocks.map((block) => {
        const key = `block-${blockKey++}`;

        if (block.type === "heading") {
          const HeadingTag = `h${block.level}` as const;
          const headingClasses = {
            1: "text-2xl font-semibold text-slate-950",
            2: "text-xl font-semibold text-slate-950",
            3: "text-lg font-semibold text-slate-950",
            4: "text-base font-semibold text-slate-950",
            5: "text-sm font-semibold text-slate-950",
            6: "text-sm font-semibold uppercase tracking-[0.12em] text-slate-700",
          }[block.level];

          return (
            <HeadingTag key={key} className={headingClasses}>
              {parseInline(block.text)}
            </HeadingTag>
          );
        }

        if (block.type === "code") {
          return (
            <pre key={key} className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-950 p-4 text-sm text-slate-100">
              <code>
                {block.language ? (
                  <span className="mb-2 block text-xs uppercase tracking-[0.18em] text-slate-400">{block.language}</span>
                ) : null}
                {block.lines.join("\n")}
              </code>
            </pre>
          );
        }

        if (block.type === "list") {
          const ListTag = block.ordered ? "ol" : "ul";
          return (
            <ListTag key={key} className={block.ordered ? "list-decimal space-y-1 pl-5" : "list-disc space-y-1 pl-5"}>
              {block.items.map((item, itemIndex) => (
                <li key={`${key}-item-${itemIndex}`}>{parseInline(item)}</li>
              ))}
            </ListTag>
          );
        }

        if (block.type === "blockquote") {
          return (
            <blockquote key={key} className="border-l-4 border-slate-300 bg-slate-50 px-4 py-3 text-slate-700">
              {block.lines.map((line, lineIndex) => (
                <p key={`${key}-quote-${lineIndex}`}>{parseInline(line)}</p>
              ))}
            </blockquote>
          );
        }

        return <p key={key}>{parseInline(block.text)}</p>;
      })}
    </div>
  );
}
