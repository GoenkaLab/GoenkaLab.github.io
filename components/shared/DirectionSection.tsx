/* eslint-disable @next/next/no-img-element */
import type { Direction, Publication, Research } from "@/lib/schema";
import { ExternalLink } from "./ExternalLink";
import { MarkdownText, normalizeImageSrc } from "./MarkdownText";
import { ResearchCard } from "./ResearchCard";

interface DirectionSectionProps {
  direction: Direction;
  projects: Research[];
  papers: Publication[];
}

function paperHref(paper: Publication): string | undefined {
  return paper.doi || paper.pdf || paper.website || paper.project;
}

export function DirectionSection({ direction, projects, papers }: DirectionSectionProps) {
  const heroSrc = normalizeImageSrc(direction.hero);
  const headingId = `direction-${direction.id}`;

  return (
    <section className="mb-16" aria-labelledby={headingId}>
      <div className="mb-8 flex items-start gap-8 max-md:flex-col">
        <div className="min-w-0 flex-1">
          <h2 id={headingId} className="mb-3 text-2xl font-semibold text-foreground">
            {direction.name}
          </h2>
          {direction.summary && (
            <MarkdownText markdown={direction.summary} className="max-w-3xl text-base text-muted-foreground" />
          )}
          {direction.now && (
            <div className="mt-3 max-w-3xl text-base text-muted-foreground">
              <span className="font-semibold text-foreground">Now: </span>
              <MarkdownText markdown={direction.now} inline />
            </div>
          )}
        </div>
        {heroSrc && (
          <img
            src={heroSrc}
            alt=""
            className="block w-full max-w-[16rem] object-contain md:shrink-0"
            loading="lazy"
            decoding="async"
          />
        )}
      </div>

      {projects.length > 0 && (
        <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {projects.map((item) => (
            <ResearchCard key={item.id} item={item} />
          ))}
        </div>
      )}

      {papers.length > 0 && (
        <div>
          <h3 className="mb-3 text-base font-semibold text-foreground">Papers</h3>
          <ul className="flex flex-col gap-2">
            {papers.map((paper) => {
              const href = paperHref(paper);
              return (
                <li key={paper.id} className="text-[0.9375rem] leading-6">
                  {href ? (
                    <ExternalLink href={href} className="hover:underline">
                      <MarkdownText markdown={paper.title} inline />
                    </ExternalLink>
                  ) : (
                    <MarkdownText markdown={paper.title} inline />
                  )}
                  <span className="text-muted-foreground">
                    {" "}
                    · {[paper.venue, paper.year].filter(Boolean).join(" ")}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
