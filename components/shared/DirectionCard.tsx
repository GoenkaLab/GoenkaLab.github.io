/* eslint-disable @next/next/no-img-element */
import type { Direction, Publication, Research } from "@/lib/schema";
import { Card } from "./Card";
import { ExpandableText } from "./ExpandableText";
import { ExternalLink } from "./ExternalLink";
import { MarkdownText, normalizeImageSrc } from "./MarkdownText";

export interface DirectionProject {
  project: Research;
  papers: Publication[];
}

interface DirectionCardProps {
  direction: Direction;
  projects: DirectionProject[];
}

const projectLinkItems = [
  { key: "github", label: "GitHub" },
  { key: "website", label: "Site" },
  { key: "docs", label: "Docs" },
  { key: "paper", label: "Paper" },
  { key: "demo", label: "Demo" },
  { key: "guinness", label: "Guinness World Record" },
  { key: "ip", label: "IP" },
] as const;

function projectLinks(project: Research) {
  return projectLinkItems.flatMap(({ key, label }) => {
    const href = project[key];
    return href ? [{ href, label }] : [];
  });
}

function paperHref(paper: Publication): string | undefined {
  return paper.doi || paper.pdf || paper.website || paper.project;
}

function paperLine(paper: Publication): string {
  const href = paperHref(paper);
  const title = href ? `[${paper.title}](${href})` : paper.title;
  const venue = [paper.venue, paper.year].filter(Boolean).join(" ");
  // Offer the PDF separately when the title already links somewhere else.
  const pdf = paper.pdf && paper.pdf !== href ? ` · [PDF](${paper.pdf})` : "";
  return `- ${[title, venue].filter(Boolean).join(" · ")}${pdf}`;
}

// Builds the text shown when the card is expanded: the summary, then each project with its own papers.
function expandedMarkdown(direction: Direction, projects: DirectionProject[]): string {
  const parts: string[] = [];
  if (direction.summary) parts.push(direction.summary);
  if (direction.now) parts.push(`**Now:** ${direction.now}`);

  for (const { project, papers } of projects) {
    parts.push(`### ${[project.name, project.title].filter(Boolean).join(": ")}`);
    const body = project.details || project.description;
    if (body) parts.push(body);
    // The papers list already links the paper, so skip the separate Paper link.
    const links = projectLinks(project).filter(({ label }) => !(papers.length && label === "Paper"));
    if (links.length) parts.push(links.map(({ href, label }) => `[${label}](${href})`).join(" · "));
    if (papers.length) parts.push(papers.map(paperLine).join("\n"));
  }

  return parts.join("\n\n");
}

// Links shown on the card: the project's own links, then one link per paper labeled by venue and year.
function cardLinks(project: Research, papers: Publication[]) {
  const own = projectLinks(project).filter(({ label }) => !(papers.length && label === "Paper"));
  const paperLinks = papers.flatMap((paper) => {
    const href = paperHref(paper);
    const label = [paper.venue, paper.year].filter(Boolean).join(" ") || "Paper";
    return href ? [{ href, label }] : [];
  });
  return [...own, ...paperLinks];
}

export function DirectionCard({ direction, projects }: DirectionCardProps) {
  const heroSrc = normalizeImageSrc(direction.hero);
  const summary = direction.summary || "";

  return (
    <Card className="flex h-fit flex-col">
      <div className="flex min-w-0 items-start gap-4 max-sm:gap-3.5">
        {heroSrc && (
          <div
            className="flex aspect-square w-[clamp(5rem,8vw,7rem)] shrink-0 items-center justify-center overflow-hidden max-sm:w-[4.75rem]"
            aria-hidden="true"
          >
            <img
              src={heroSrc}
              alt=""
              className="block max-h-full max-w-full object-contain"
              loading="lazy"
              decoding="async"
            />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <h2 className="mb-3 text-2xl font-semibold leading-tight text-foreground">{direction.name}</h2>

          <ExpandableText
            markdown={expandedMarkdown(direction, projects)}
            previewMarkdown={summary}
            title={direction.name}
            label="Research direction"
            previewLines={4}
            previewClassName="mb-4 text-[0.9375rem] text-muted-foreground"
          />
        </div>
      </div>

      {projects.length > 0 && (
        <ul className="mt-4 flex flex-col gap-3 border-t border-border pt-4">
          {projects.map(({ project, papers }) => (
            <li key={project.id} className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2">
                {project.name && (
                  <span className="font-mono text-base font-extrabold text-accent">{project.name}</span>
                )}
                {project.title && (
                  <span className="text-[0.9375rem] text-foreground">
                    <MarkdownText markdown={project.title} inline />
                  </span>
                )}
              </div>
              {cardLinks(project, papers).length > 0 && (
                <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                  {cardLinks(project, papers).map(({ href, label }) => (
                    <ExternalLink key={href} href={href} className="mono-link">
                      {label}
                    </ExternalLink>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
