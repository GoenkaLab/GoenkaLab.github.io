/* eslint-disable @next/next/no-img-element */
import type { Direction, Publication, Research } from "@/lib/schema";
import { Card } from "./Card";
import { ExpandableText } from "./ExpandableText";
import { ExternalLink } from "./ExternalLink";
import { MarkdownText, normalizeImageSrc } from "./MarkdownText";

interface DirectionCardProps {
  direction: Direction;
  projects: Research[];
  papers: Publication[];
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

// Builds the text shown when the card is expanded: summary, each project in full, then the papers.
function expandedMarkdown(direction: Direction, projects: Research[], papers: Publication[]): string {
  const parts: string[] = [];
  if (direction.summary) parts.push(direction.summary);
  if (direction.now) parts.push(`**Now:** ${direction.now}`);

  for (const project of projects) {
    parts.push(`### ${[project.name, project.title].filter(Boolean).join(": ")}`);
    const body = project.details || project.description;
    if (body) parts.push(body);
    const links = projectLinks(project);
    if (links.length) parts.push(links.map(({ href, label }) => `[${label}](${href})`).join(" · "));
  }

  if (papers.length) {
    parts.push("### Papers");
    parts.push(
      papers
        .map((paper) => {
          const href = paperHref(paper);
          const title = href ? `[${paper.title}](${href})` : paper.title;
          const venue = [paper.venue, paper.year].filter(Boolean).join(" ");
          return venue ? `- ${title} · ${venue}` : `- ${title}`;
        })
        .join("\n"),
    );
  }

  return parts.join("\n\n");
}

export function DirectionCard({ direction, projects, papers }: DirectionCardProps) {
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
            markdown={expandedMarkdown(direction, projects, papers)}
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
          {projects.map((project) => (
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
              {projectLinks(project).length > 0 && (
                <div className="mt-1 flex flex-wrap gap-4">
                  {projectLinks(project).map(({ href, label }) => (
                    <ExternalLink key={label} href={href} className="mono-link">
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
