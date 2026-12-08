import { Button, MarkdownText } from "@/components/shared";
import { getWebsiteSection } from "@/lib/data";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { Box } from "@mui/material";
import Image from "next/image";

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
  const groupPhotoSrc = groupPhotoSection?.files || "https://storage.googleapis.com/lab-website/lab.jpg";

  return (
    <div className="animate-fade-in">
      <section aria-labelledby="home-intro-title" className="home-section home-section-first home-section-last">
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
              <Button href="/people/">
                Meet the Team
                <ArrowForwardIcon fontSize="inherit" />
              </Button>
              <Button href="/apply/" variant="primary">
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
    </div>
  );
}
