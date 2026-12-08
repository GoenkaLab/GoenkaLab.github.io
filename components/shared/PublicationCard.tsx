import type { Publication } from "@/lib/schema";
import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import CodeOutlinedIcon from "@mui/icons-material/CodeOutlined";
import LinkOutlinedIcon from "@mui/icons-material/LinkOutlined";
import LanguageOutlinedIcon from "@mui/icons-material/LanguageOutlined";
import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import VideocamOutlinedIcon from "@mui/icons-material/VideocamOutlined";
import { Card } from "./Card";
import { ExternalLink } from "./ExternalLink";
import { MarkdownText } from "./MarkdownText";

interface PublicationCardProps {
  publication: Publication;
}

const publicationLinkItems = [
  { key: "website", Icon: LanguageOutlinedIcon, label: "Site" },
  { key: "pdf", Icon: PictureAsPdfOutlinedIcon, label: "PDF" },
  { key: "code", Icon: CodeOutlinedIcon, label: "Code" },
  { key: "project", Icon: LinkOutlinedIcon, label: "Project" },
  { key: "video", Icon: VideocamOutlinedIcon, label: "Video" },
] as const;

const visibleLinkItems = [{ key: "doi", Icon: ArticleOutlinedIcon, label: "DOI" }] as const;

function optionalMarkdown(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed || trimmed.toLowerCase() === "undefined") return undefined;
  return trimmed;
}

export function PublicationCard({ publication }: PublicationCardProps) {
  const { title, authors, venue, description, details } = publication;
  const abstractMarkdown = optionalMarkdown(description);
  const detailsMarkdown = optionalMarkdown(details);
  const abstract = detailsMarkdown || abstractMarkdown;

  return (
    <Card className="flex flex-col gap-2 p-4">
      <h3 className="text-xl font-medium leading-tight text-foreground">
        <MarkdownText markdown={title} inline />
      </h3>

      <div className="text-[0.9375rem] text-muted-foreground pub-authors">
        {authors.map((author, index) => (
          <span key={author.name}>
            <span className={author.isLabMember ? "font-semibold text-foreground" : undefined}>{author.name}</span>
            {index < authors.length - 1 ? ", " : ""}
          </span>
        ))}
      </div>

      {/* Collapsed by default so the list reads as titles; the browser handles open and close. */}
      {abstract && (
        <details className="pub-abstract">
          <summary className="pub-abstract-toggle">Abstract</summary>
          <MarkdownText
            markdown={abstract}
            className="pub-abstract-body text-[0.9375rem] leading-6 text-muted-foreground"
            preserveLineBreaks
          />
        </details>
      )}

      <div className="flex flex-wrap items-center gap-4 min-w-0">
        <div className="flex flex-wrap gap-2 min-w-0">
          {venue && (
            <span className="inline-flex items-center bg-muted px-2 py-1 font-mono text-xs tracking-[0.02em] text-foreground min-w-0">
              {venue}
            </span>
          )}
          {publicationLinkItems.map(({ key, Icon, label }) => {
            const url = publication[key];
            if (!url) return null;

            return (
              <ExternalLink key={key} href={url} className="mono-link min-w-0">
                <Icon fontSize="inherit" /> <span>{label}</span>
              </ExternalLink>
            );
          })}
          {visibleLinkItems.map(({ key, Icon, label }) => {
            const url = publication[key];
            if (!url) return null;

            return (
              <ExternalLink key={key} href={url} className="mono-link pub-visible-link min-w-0">
                <Icon fontSize="inherit" /> <span>{label}</span>
                <span className="pub-visible-link-url min-w-0">{url}</span>
              </ExternalLink>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
