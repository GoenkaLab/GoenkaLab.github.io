import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { MarkdownText, preserveMarkdownParagraphs } from "../components/shared/MarkdownText";

describe("preserveMarkdownParagraphs", () => {
  it("turns adjacent text lines into separate markdown paragraphs", () => {
    expect(
      preserveMarkdownParagraphs("First line\nSecond line\n\nThird block"),
    ).toBe("First line\n\nSecond line\n\nThird block");
  });

  it("keeps lists and fenced code blocks intact", () => {
    const input = [
      "Intro line",
      "- item one",
      "- item two",
      "```ts",
      "const x = 1;",
      "const y = 2;",
      "```",
      "Outro line",
    ].join("\n");

    expect(preserveMarkdownParagraphs(input)).toBe([
      "Intro line",
      "",
      "- item one",
      "- item two",
      "",
      "```ts",
      "const x = 1;",
      "const y = 2;",
      "```",
      "Outro line",
    ].join("\n"));
  });

  it("renders leading-tab lines as indented paragraphs instead of code blocks", () => {
    const html = renderToStaticMarkup(
      createElement(MarkdownText, { markdown: "Intro\n\t*Note:* Indented note", preserveLineBreaks: true }),
    );

    expect(html).toContain('class="markdown-indent"');
    expect(html).toContain("<em>Note:</em> Indented note");
    expect(html).not.toContain("<pre>");
  });

  it("renders br markers and tab-indented bullets without turning them into code", () => {
    const html = renderToStaticMarkup(
      createElement(MarkdownText, {
        markdown: "Line one\n<br/>\n\t- Bullet one\n\t- Bullet two",
        preserveLineBreaks: true,
      }),
    );

    expect(html).toMatch(/<br\s*\/?>/);
    expect(html).toContain("<ul>");
    expect(html).toContain("Bullet one");
    expect(html).not.toContain("<pre>");
  });

  it("keeps an indented paragraph after an indented list out of the previous li", () => {
    const html = renderToStaticMarkup(
      createElement(MarkdownText, {
        markdown: "\tIf you choose to email me:\n\t- Read at least one paper\n\t- Attach your CV\n\tWhile I cannot guarantee a response.",
        preserveLineBreaks: true,
      }),
    );

    expect(html).toContain("<li class=\"markdown-indent\"");
    expect(html).toContain("Attach your CV</li>");
    expect(html).toContain("<p class=\"markdown-indent\"");
    expect(html).toContain("While I cannot guarantee a response.");
    expect(html).not.toContain("Attach your CVWhile I cannot");
  });
});
