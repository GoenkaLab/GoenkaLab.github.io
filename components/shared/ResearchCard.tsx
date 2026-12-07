/* eslint-disable @next/next/no-img-element */
import type { Research } from "@/lib/schema";
import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import EmojiEventsOutlinedIcon from "@mui/icons-material/EmojiEventsOutlined";
import GavelOutlinedIcon from "@mui/icons-material/GavelOutlined";
import GitHubIcon from "@mui/icons-material/GitHub";
import LanguageOutlinedIcon from "@mui/icons-material/LanguageOutlined";
import MenuBookOutlinedIcon from "@mui/icons-material/MenuBookOutlined";
import RocketLaunchOutlinedIcon from "@mui/icons-material/RocketLaunchOutlined";
import { Card } from "./Card";
import { ExpandableText } from "./ExpandableText";
import { ExternalLink } from "./ExternalLink";
import { MarkdownText, normalizeImageSrc } from "./MarkdownText";

interface ResearchCardProps {
  item: Research;
}

const researchLinkItems = [
  { key: "github", Icon: GitHubIcon, label: "GitHub" },
  { key: "website", Icon: LanguageOutlinedIcon, label: "Site" },
  { key: "docs", Icon: MenuBookOutlinedIcon, label: "Docs" },
  { key: "paper", Icon: ArticleOutlinedIcon, label: "Paper" },
  { key: "demo", Icon: RocketLaunchOutlinedIcon, label: "Demo" },
  { key: "guinness", Icon: EmojiEventsOutlinedIcon, label: "Record" },
  { key: "ip", Icon: GavelOutlinedIcon, label: "IP" },
] as const;

function isRenderableImageSrc(src: string | undefined): src is string {
  return Boolean(src && (/^https?:\/\//.test(src) || src.startsWith("/")));
}

export function ResearchCard({ item }: ResearchCardProps) {
  const { title, name, status, description, details, language, hero } = item;
  const heroSrc = normalizeImageSrc(hero);
  const validHeroSrc = isRenderableImageSrc(heroSrc) ? heroSrc : undefined;
  const hasLinks = researchLinkItems.some(({ key }) => item[key]);

  return (
    <Card className="flex h-fit flex-col">
      <div className="flex-1">
        <div className="flex min-w-0 items-start gap-4 max-sm:gap-3.5">
          {validHeroSrc && (
            <div
              className="flex aspect-square w-[clamp(5rem,8vw,7rem)] shrink-0 items-center justify-center overflow-hidden bg-transparent max-sm:w-[4.75rem]"
              aria-hidden="true"
            >
              <img
                src={validHeroSrc}
                alt=""
                className="block max-h-full max-w-full object-contain"
                loading="lazy"
                decoding="async"
              />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="mb-4 flex items-start justify-between gap-4 max-sm:flex-col max-sm:gap-3">
              <div>
                <div className="flex flex-wrap items-baseline gap-2">
                  {name && (
                    <div className="mb-1 font-mono text-[1.2rem] font-extrabold leading-tight text-accent">
                      {name}
                    </div>
                  )}
                  <div className="mb-[0.8em] font-mono text-[0.625rem] font-extrabold capitalize tracking-[0.02em] text-muted-foreground">
                    [ {status} ]
                  </div>
                </div>
                <h3 className="mb-3 text-xl font-semibold text-foreground">
                  <MarkdownText markdown={title} inline />
                </h3>
              </div>

              {language && language.length > 0 && (
                <div
                  className="flex max-w-full flex-wrap justify-start gap-1.5 sm:max-w-[42%] sm:justify-end"
                  aria-label={`${title} languages`}
                >
                  {language.map((lang) => (
                    <span
                      key={lang}
                      className="inline-flex items-center bg-muted px-2 py-1 font-mono text-[0.6875rem] leading-none text-muted-foreground"
                    >
                      {lang}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <ExpandableText
              markdown={details || description}
              previewMarkdown={description}
              title={title}
              subtitle={name}
              label="Research Description"
              previewClassName="mb-4 text-sm text-muted-foreground"
            />
          </div>
        </div>
      </div>

      {hasLinks && (
        <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-border">
          {researchLinkItems.map(({ key, Icon, label }) => {
            const href = item[key];
            if (!href) return null;
            return (
              <ExternalLink key={key} href={href} className="mono-link">
                <Icon fontSize="inherit" /> {label}
              </ExternalLink>
            );
          })}
        </div>
      )}
    </Card>
  );
}
