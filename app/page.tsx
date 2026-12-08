import { Button, MarkdownText, ResearchStrip } from "@/components/shared";
import { getDirections, getResearch, getWebsiteSection } from "@/lib/data";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { Box } from "@mui/material";
import Image from "next/image";
import Link from "next/link";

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
        <section className="home-section home-section-last" aria-labelledby="home-research-title">
          <div className="flex w-full flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
            <h2 id="home-research-title" className="font-display text-3xl md:text-4xl leading-tight">
              Research
            </h2>
            <Link href="/research/" className="mono-link">
              All research <ArrowForwardIcon fontSize="inherit" />
            </Link>
          </div>
          <ResearchStrip items={researchItems} />
        </section>
      )}
    </div>
  );
}
