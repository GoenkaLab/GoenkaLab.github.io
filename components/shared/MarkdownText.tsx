/* eslint-disable @next/next/no-img-element */
import type { CSSProperties, ElementType, ReactNode } from "react";
import { Children } from "react";
import ReactMarkdown from "react-markdown";
import type { Components } from "react-markdown";

type MarkdownTextProps = {
  markdown: string;
  inline?: boolean;
  className?: string;
  style?: CSSProperties;
  preserveLineBreaks?: boolean;
};

export function cx(...values: Array<string | undefined | false>): string {
  return values.filter(Boolean).join(" ");
}

function isExternalHref(href?: string): boolean {
  return Boolean(href && /^https?:\/\//.test(href));
}

export function normalizeImageSrc(src: unknown): string | undefined {
  if (typeof src !== "string" || !src) return undefined;

  try {
    const url = new URL(src);
    if (url.hostname === "github.com") {
      const match = url.pathname.match(/^\/([^/]+)\/([^/]+)\/blob\/([^/]+)\/(.+)$/);
      if (match) {
        const [, owner, repo, branch, filePath] = match;
        return `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${filePath}`;
      }
    }
  } catch {
    return src;
  }

  return src;
}

function normalizeBreakTags(markdown: string): string {
  return markdown.replace(/<br\s*\/?>/gi, BREAK_MARKER);
}

function isFencedCodeDelimiter(line: string): boolean {
  const trimmed = line.trim();
  return trimmed.startsWith("```") || trimmed.startsWith("~~~");
}

function isParagraphLikeLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed) return false;
  if (trimmed === BREAK_MARKER) return false;
  if (/^#{1,6}\s/.test(trimmed)) return false;
  if (/^>\s?/.test(trimmed)) return false;
  if (/^[-+*]\s/.test(trimmed)) return false;
  if (/^\d+\.\s/.test(trimmed)) return false;
  if (/^([-*_])\1{2,}\s*$/.test(trimmed)) return false;
  return true;
}

const INDENT_MARKER = "[[indent:";
const INDENT_MARKER_PATTERN = /^\[\[indent:(\d+)]]/;
const BREAK_MARKER = "[[br]]";
const LIST_MARKER_PATTERN = /^((?:[-+*])|(?:\d+\.))(\s+)(.*)$/;

function isListLine(line: string): boolean {
  const trimmed = line.trim();
  return /^[-+*]\s/.test(trimmed) || /^\d+\.\s/.test(trimmed);
}

function isIndentedParagraphLine(line: string): boolean {
  return line.trim().startsWith(INDENT_MARKER);
}

function normalizeLeadingTabIndent(markdown: string): string {
  const lines = normalizeBreakTags(markdown).split("\n");
  const output: string[] = [];
  let inFencedCodeBlock = false;

  for (const line of lines) {
    if (isFencedCodeDelimiter(line)) {
      inFencedCodeBlock = !inFencedCodeBlock;
      output.push(line);
      continue;
    }

    if (inFencedCodeBlock) {
      output.push(line);
      continue;
    }

    const match = line.match(/^\t+/);
    if (!match) {
      output.push(line);
      continue;
    }

    const indentLevel = match[0].length;
    const content = line.slice(indentLevel);
    const trimmed = content.trimStart();

    if (!trimmed || trimmed === BREAK_MARKER || /^#{1,6}\s/.test(trimmed) || /^>\s?/.test(trimmed)) {
      output.push(line);
      continue;
    }

    const listMatch = trimmed.match(LIST_MARKER_PATTERN);
    if (listMatch) {
      const [, marker, spacing, rest] = listMatch;
      const listIndent = " ".repeat(Math.min(indentLevel, 3));
      output.push(`${listIndent}${marker}${spacing}${INDENT_MARKER}${indentLevel}]]${rest}`);
      continue;
    }

    output.push(`${INDENT_MARKER}${indentLevel}]]${content}`);
  }

  return output.join("\n");
}

export function preserveMarkdownParagraphs(markdown: string): string {
  const lines = normalizeLeadingTabIndent(markdown).split("\n");
  const output: string[] = [];
  let inFencedCodeBlock = false;

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const nextLine = lines[index + 1];

    if (line.trim() === BREAK_MARKER) {
      if (output.at(-1) !== "") output.push("");
      output.push(line);
      if (nextLine !== undefined && nextLine.trim() !== "") output.push("");
      continue;
    }

    output.push(line);

    if (isFencedCodeDelimiter(line)) {
      inFencedCodeBlock = !inFencedCodeBlock;
      continue;
    }

    if (inFencedCodeBlock || nextLine === undefined) continue;
    if (!line.trim() || !nextLine.trim()) continue;
    if (
      (isListLine(line) && isIndentedParagraphLine(nextLine)) ||
      (isIndentedParagraphLine(line) && isListLine(nextLine)) ||
      (isParagraphLikeLine(line) && isListLine(nextLine)) ||
      (isListLine(line) && isParagraphLikeLine(nextLine))
    ) {
      output.push("");
      continue;
    }
    if (isParagraphLikeLine(line) && isParagraphLikeLine(nextLine)) {
      output.push("");
    }
  }

  return output.join("\n");
}

function extractParagraphIndent(children: ReactNode): { indentLevel: number; children: ReactNode[] } {
  const nodes = Children.toArray(children);
  if (nodes.length === 0) return { indentLevel: 0, children: nodes };

  const [first, ...rest] = nodes;
  if (typeof first !== "string" || !first.startsWith(INDENT_MARKER)) {
    return { indentLevel: 0, children: nodes };
  }

  const match = first.match(INDENT_MARKER_PATTERN);
  if (!match) return { indentLevel: 0, children: nodes };

  const indentLevel = Number(match[1]);
  const strippedFirst = first.replace(INDENT_MARKER_PATTERN, "");
  const nextChildren = strippedFirst ? [strippedFirst, ...rest] : rest;
  return { indentLevel, children: nextChildren };
}

function isBreakOnlyChildren(children: ReactNode): boolean {
  const nodes = Children.toArray(children);
  return nodes.length === 1 && typeof nodes[0] === "string" && nodes[0].trim() === BREAK_MARKER;
}

const sharedComponents: Components = {
  a: ({ href, rel, target, ...props }) => (
    <a
      {...props}
      href={href}
      rel={isExternalHref(href) ? "noopener noreferrer" : rel}
      target={isExternalHref(href) ? "_blank" : target}
    />
  ),
  img: ({ src, alt, ...props }) => {
    const normalizedSrc = normalizeImageSrc(src);
    if (!normalizedSrc) return null;

    return (
      <img
        {...props}
        src={normalizedSrc}
        alt={alt ?? ""}
        loading="lazy"
        decoding="async"
      />
    );
  },
};

const inlineComponents: Components = {
  ...sharedComponents,
  p: ({ children }) => <>{children}</>,
};

const blockComponents: Components = {
  ...sharedComponents,
  p: ({ children }) => {
    if (isBreakOnlyChildren(children)) return <br />;

    const { indentLevel, children: nextChildren } = extractParagraphIndent(children);
    return (
      <p
        className={indentLevel > 0 ? "markdown-indent" : undefined}
        style={
          indentLevel > 0
            ? ({ "--markdown-indent-level": String(indentLevel) } as CSSProperties)
            : undefined
        }
      >
        {nextChildren}
      </p>
    );
  },
  li: ({ children }) => {
    const { indentLevel, children: nextChildren } = extractParagraphIndent(children);
    return (
      <li
        className={indentLevel > 0 ? "markdown-indent" : undefined}
        style={
          indentLevel > 0
            ? ({ "--markdown-indent-level": String(indentLevel) } as CSSProperties)
            : undefined
        }
      >
        {nextChildren}
      </li>
    );
  },
};

export function MarkdownText({
  markdown,
  inline = false,
  className,
  style,
  preserveLineBreaks = false,
}: MarkdownTextProps) {
  if (!markdown.trim()) return null;

  const Wrapper: ElementType = inline ? "span" : "div";
  const normalizedMarkdown = normalizeLeadingTabIndent(markdown);
  const renderedMarkdown = preserveLineBreaks ? preserveMarkdownParagraphs(normalizedMarkdown) : normalizedMarkdown;

  return (
    <Wrapper
      className={cx(
        "markdown-content",
        inline ? "markdown-inline" : "markdown-block",
        preserveLineBreaks && "markdown-preserve-breaks",
        className,
      )}
      style={style}
    >
      <ReactMarkdown components={inline ? inlineComponents : blockComponents}>
        {renderedMarkdown}
      </ReactMarkdown>
    </Wrapper>
  );
}
