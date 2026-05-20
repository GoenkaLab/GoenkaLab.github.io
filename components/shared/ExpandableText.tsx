"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";
import OpenInFullOutlinedIcon from "@mui/icons-material/OpenInFullOutlined";
import { cx, MarkdownText } from "./MarkdownText";

type ExpandableTextProps = {
  markdown: string;
  title: string;
  label: string;
  subtitle?: string;
  previewMarkdown?: string;
  className?: string;
  previewClassName?: string;
  previewLines?: number;
  maxPreviewChars?: number;
  maxPreviewWords?: number;
};

function markdownToText(markdown: string): string {
  return markdown
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<img\b[^>]*>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!\[[^\]]*]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)]\([^)]*\)/g, "$1")
    .replace(/[#>*_~|`-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function stripMarkdownImages(markdown: string): string {
  return markdown
    .replace(/!\[[^\]]*]\([^)]*\)/g, " ")
    .replace(/<img\b[^>]*>/gi, " ");
}

function compactPreviewMarkdown(markdown: string): string {
  return stripMarkdownImages(markdown)
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/[ \t]*\n+[ \t]*/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function isLongMarkdown(
  markdown: string,
  previewLines: number,
  maxPreviewChars: number,
  maxPreviewWords: number,
): boolean {
  const text = markdownToText(markdown);
  const sourceLines = markdown
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean).length;
  const words = text ? text.split(/\s+/).length : 0;

  return (
    text.length > maxPreviewChars ||
    words > maxPreviewWords ||
    sourceLines > previewLines
  );
}

export function ExpandableText({
  markdown,
  title,
  label,
  subtitle,
  previewMarkdown = markdown,
  className,
  previewClassName,
  previewLines = 4,
  maxPreviewChars = 500,
  maxPreviewWords = 90,
}: ExpandableTextProps) {
  const [isOpen, setIsOpen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogId = useId();
  const titleId = `${dialogId}-title`;
  const normalizedTitle = markdownToText(title);
  const hasSeparatePreview = previewMarkdown.trim() !== markdown.trim();
  const shouldClampPreview = isLongMarkdown(
    previewMarkdown,
    previewLines,
    maxPreviewChars,
    maxPreviewWords,
  );
  const isExpandable =
    hasSeparatePreview ||
    shouldClampPreview ||
    isLongMarkdown(markdown, previewLines, maxPreviewChars, maxPreviewWords);
  const previewStyle = {
    "--expandable-preview-lines": previewLines,
  } as CSSProperties;
  const compactPreview = compactPreviewMarkdown(previewMarkdown);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.documentElement.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  if (!markdown.trim() && !previewMarkdown.trim()) return null;

  return (
    <div className={cx("expandable-text", className)}>
      <MarkdownText
        markdown={compactPreview}
        className={cx(
          previewClassName,
          "expandable-text-preview",
          shouldClampPreview && "is-clamped",
        )}
        style={previewStyle}
      />

      {isExpandable && (
        <button
          type="button"
          className="expandable-text-button"
          aria-haspopup="dialog"
          aria-controls={dialogId}
          title={`Expand ${label.toLowerCase()}`}
          onClick={() => setIsOpen(true)}
        >
          <OpenInFullOutlinedIcon fontSize="inherit" />
          <span>Expand</span>
        </button>
      )}

      {isOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="expandable-overlay"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setIsOpen(false);
            }}
          >
            <section
              id={dialogId}
              className="expandable-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
            >
              <header className="expandable-dialog-header">
                <div>
                  <p className="expandable-dialog-kicker">{label}</p>
                  <h2 id={titleId} className="expandable-dialog-title">
                    <MarkdownText markdown={title} inline />
                  </h2>
                  {subtitle && (
                    <p className="expandable-dialog-subtitle">{subtitle}</p>
                  )}
                </div>

                <button
                  ref={closeButtonRef}
                  type="button"
                  className="expandable-dialog-close"
                  aria-label={`Close ${label.toLowerCase()} for ${normalizedTitle}`}
                  title="Close"
                  onClick={() => setIsOpen(false)}
                >
                  <CloseOutlinedIcon fontSize="small" />
                </button>
              </header>

              <div className="expandable-dialog-body">
                <MarkdownText
                  markdown={markdown}
                  className="expandable-dialog-copy"
                  preserveLineBreaks
                />
              </div>
            </section>
          </div>,
          document.body,
        )}
    </div>
  );
}
