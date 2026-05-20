import React from "react";
import { formatIsoDateLiteral } from "@/lib/date";
import type { News } from "@/lib/schema";
import { ExternalLink } from "./ExternalLink";
import { MarkdownText } from "./MarkdownText";
import { Chip } from "@mui/material";

interface NewsTimelineProps {
  items: News[];
}

const newsTypeChips: Partial<Record<string, React.ReactElement>> = {
  member: <Chip className="news-chip" label="Member" variant="outlined" size="small" color="primary" />,
  paper: <Chip className="news-chip" label="Publication" variant="outlined" size="small" color="secondary" />,
  award: <Chip className="news-chip" label="Award" variant="outlined" size="small" color="success" />,
  talk: <Chip className="news-chip" label="Talk" variant="outlined" size="small" color="info" />,
};

export function NewsTimeline({ items }: NewsTimelineProps) {
  return (
    <div className="relative ml-3 md:ml-6 space-y-12 pb-12 border-l border-border">
      {items.map((item) => (
        <div key={item.id} className="relative pl-10 md:pl-16 group">
          <div className="absolute top-1.5 -left-[5px] w-2.5 h-2.5 rounded-full bg-border" />

          <time className="news-timeline-date font-mono text-xs uppercase tracking-widest block mb-2 text-muted-foreground group-hover:text-accent">
            {formatIsoDateLiteral(item.date ?? "")}
          </time>

          <h2 className="text-xl font-medium mb-2">
            {item.link ? (
              <ExternalLink href={item.link} className="news-with-link">
                <MarkdownText markdown={item.title} inline />
              </ExternalLink>
            ) : (
              <MarkdownText markdown={item.title} inline />
            )}
            {newsTypeChips[item.type]}
          </h2>
          
          {item.description && item.description.length > 1 && (
            <MarkdownText
              markdown={item.description}
              className="leading-relaxed text-muted-foreground"
            />
          )}
        </div>
      ))}
    </div>
  );
}
