import { Button, ExternalLink, MarkdownText, ResearchStrip, displayPosition } from "@/components/shared";
import { getDirections, getNews, getPeople, getResearch, getWebsiteSection } from "@/lib/data";
import { formatIsoDateLiteral } from "@/lib/date";
import type { PersonPosition } from "@/lib/schema";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { Box } from "@mui/material";
import Image from "next/image";
import Link from "next/link";

const HOME_NEWS_COUNT = 4;

// Order current members on Home by role, then as the People page orders them.
const positionOrder: PersonPosition[] = [
  "pi",
  "postdoc",
  "researchScientist",
  "phd",
  "masters",
  "undergrad",
  "visiting",
  "collaborator",
];

function SectionHeader({ id, title, href, linkLabel }: { id: string; title: string; href: string; linkLabel: string }) {
  return (
    <div className="flex w-full flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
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

export default function HomePage() {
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
  const currentMembers = getPeople()
    .filter((person) => person.status === "current")
    .map((person, index) => ({ person, index }))
    .sort(
      (a, b) =>
        positionOrder.indexOf(a.person.position) - positionOrder.indexOf(b.person.position) || a.index - b.index,
    )
    .map(({ person }) => person);
  const groupPhotoSrc = groupPhotoSection?.files || "https://storage.googleapis.com/lab-website/lab.jpg";

  return (
    <div className="animate-fade-in">
      <section aria-labelledby="home-intro-title" className="home-section home-section-first">
        <h1
          id="home-intro-title"
          className="font-display text-4xl md:text-5xl lg:text-6xl xl:text-7xl tracking-tight leading-[1.05] mb-6 text-accent"
        >
          {introTitle}
        </h1>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-12 leading-relaxed text-muted-foreground">
          <div className="grid grid-cols-1 gap-6 h-fit">
            <MarkdownText markdown={introMarkdown} className="home-intro-text" preserveLineBreaks />
            <MarkdownText markdown={joinUsMarkdown} className="home-join-us" preserveLineBreaks />
            <div className="flex flex-wrap gap-4 my-4 home-button-group">
              <Button href="/people/" size="large">
                Meet the Team
                <ArrowForwardIcon fontSize="inherit" />
              </Button>
              <Button href="/apply/" variant="primary" size="large">
                Apply Now
                <ArrowForwardIcon fontSize="inherit" />
              </Button>
            </div>
          </div>

          <div>
            <Box className="home-group-photo-wrapper max-w-2xl lg:max-w-none">
              <Image
                src={groupPhotoSrc}
                alt="GoenkaLab group photo"
                loading="eager"
                fill
                style={{ objectFit: "cover" }}
              />
            </Box>
          </div>
        </div>
      </section>

      {researchItems.length > 0 && (
        <section className="home-section" aria-labelledby="home-research-title">
          <SectionHeader id="home-research-title" title="Research" href="/research/" linkLabel="All research" />
          <ResearchStrip items={researchItems} />
        </section>
      )}

      {latestNews.length > 0 && (
        <section className="home-section" aria-labelledby="home-news-title">
          <SectionHeader id="home-news-title" title="News" href="/news/" linkLabel="All news" />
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

      {currentMembers.length > 0 && (
        <section className="home-section home-section-last" aria-labelledby="home-team-title">
          <SectionHeader id="home-team-title" title="Team" href="/people/" linkLabel="Meet the team" />
          <ul className="home-team-grid">
            {currentMembers.map((person) => (
              <li key={person.id}>
                <Link href="/people/" className="home-team-member">
                  <span className="home-team-photo">
                    {person.photo ? (
                      <Image src={person.photo} alt="" fill className="object-cover" sizes="12rem" />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-3xl font-bold text-muted-foreground">
                        {person.name.charAt(0)}
                      </span>
                    )}
                  </span>
                  <span className="home-team-name">{person.name}</span>
                  <span className="home-team-role">{displayPosition(person)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
