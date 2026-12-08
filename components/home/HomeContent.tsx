import { Button, ExternalLink, HomeHero, MarkdownText, ResearchStrip } from "@/components/shared";
import { getDirections, getNews, getResearch, getWebsiteSection } from "@/lib/data";
import { formatIsoDateLiteral } from "@/lib/date";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import Link from "next/link";

const HOME_NEWS_COUNT = 4;

function SectionHeader({ id, title, href, linkLabel }: { id: string; title: string; href: string; linkLabel: string }) {
  return (
    <div className="flex w-full flex-wrap items-baseline gap-x-5 gap-y-2">
      <h2 id={id} className="font-display text-3xl md:text-4xl leading-tight">
        {title}
      </h2>
      <Link href={href} className="mono-link">
        {linkLabel} <ArrowForwardIcon fontSize="inherit" />
      </Link>
    </div>
  );
}

// Plain text for the strip cards, which are links themselves and so can't contain links.
function plainText(markdown?: string): string {
  return (markdown || "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_`#>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// Where the Meet the Team and Apply Now buttons go: in the banner, or in a section at the bottom.
export type HomeCtaPlacement = "banner" | "bottom";

export function HomeContent({ ctaPlacement = "banner" }: { ctaPlacement?: HomeCtaPlacement }) {
  const introSection = getWebsiteSection("main-intro");
  const joinUsSection = getWebsiteSection("main-join-us");
  const groupPhotoSection = getWebsiteSection("main-group-photo");
  const introTitle = introSection?.title?.trim() || "GoenkaLab @ Princeton";
  const introMarkdown =
    introSection?.details?.trim() ||
    introSection?.description?.trim() ||
    "GoenkaLab builds specialized computing systems for genomic analysis.";
  const joinUsMarkdown =
    joinUsSection?.details?.trim() ||
    joinUsSection?.description?.trim() ||
    "We are looking for multiple motivated Ph.D. students in the 2026-2027 cycle interested in computer systems, AI and omics.";
  const projects = getResearch();
  const researchItems = getDirections().map((direction) => ({
    id: direction.id,
    name: direction.name,
    summary: plainText(direction.summary),
    projects: projects
      .filter((project) => project.directions?.includes(direction.id))
      .map((project) => project.name || project.title),
  }));
  const latestNews = getNews().slice(0, HOME_NEWS_COUNT);
  const groupPhotoSrc = groupPhotoSection?.files || "https://storage.googleapis.com/lab-website/lab.jpg";

  return (
    <div className="animate-fade-in">
      <section aria-labelledby="home-intro-title" className="home-section home-section-first">
        <HomeHero
          titleId="home-intro-title"
          title={introTitle}
          introMarkdown={introMarkdown}
          joinUsMarkdown={joinUsMarkdown}
          photoSrc={groupPhotoSrc}
          showButtons={ctaPlacement === "banner"}
        />
      </section>

      {researchItems.length > 0 && (
        <section className="home-section" aria-labelledby="home-research-title">
          <SectionHeader id="home-research-title" title="Research" href="/research/" linkLabel="All research" />
          <ResearchStrip items={researchItems} />
        </section>
      )}

      {latestNews.length > 0 && (
        <section
          className={ctaPlacement === "bottom" ? "home-section" : "home-section home-section-last"}
          aria-labelledby="home-news-title"
        >
          <SectionHeader id="home-news-title" title="Latest News" href="/news/" linkLabel="All news" />
          <ul className="home-news-list">
            {latestNews.map((item) => (
              <li key={item.id} className="home-news-item">
                <time className="home-news-date" dateTime={item.date}>
                  {formatIsoDateLiteral(item.date ?? "")}
                </time>
                <span className="home-news-title">
                  {item.link ? (
                    <ExternalLink href={item.link} className="news-with-link">
                      <MarkdownText markdown={item.title} inline />
                    </ExternalLink>
                  ) : (
                    <MarkdownText markdown={item.title} inline />
                  )}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {ctaPlacement === "bottom" && (
        <section className="home-section home-section-last" aria-labelledby="home-join-title">
          <h2 id="home-join-title" className="font-display text-3xl md:text-4xl leading-tight">
            Join the lab
          </h2>
          <div className="flex flex-wrap gap-4">
            <Button href="/people/" size="large">
              Meet the Team
              <ArrowForwardIcon fontSize="inherit" />
            </Button>
            <Button href="/apply/" variant="primary" size="large">
              Apply Now
              <ArrowForwardIcon fontSize="inherit" />
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
