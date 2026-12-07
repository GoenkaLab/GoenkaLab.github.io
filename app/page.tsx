import { Button, MarkdownText, ResearchNarrative } from "@/components/shared";
import { getWebsiteSection } from "@/lib/data";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { Box } from "@mui/material";
import Image from "next/image";

const researchFocusAreas = [
  {
    title: "Clinical genomic pipelines",
    description:
      "Near-real-time nanopore sequencing, basecalling, alignment, variant calling, and prioritization for rapid diagnosis.",
  },
  {
    title: "Evolutionary genomics at scale",
    description:
      "Whole-genome comparison methods that combine sensitive algorithms with GPU and distributed execution.",
  },
  {
    title: "Accelerator architecture",
    description:
      "Domain-specific FPGA, ASIC, GPU, and microarchitectural designs for genomics workloads and data movement.",
  },
  {
    title: "Full-stack co-design",
    description:
      "Algorithms, programming models, HPC systems, and hardware shaped together around genomic bottlenecks.",
  },
] as const;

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
    "We welcome students and collaborators interested in computer systems for genomics.";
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
            <MarkdownText markdown={joinUsMarkdown} className="home-join-us text-foreground" preserveLineBreaks />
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

      <section className="home-section" aria-labelledby="research-narrative-title">
        <p className="home-subtitle">From Data to Systems</p>
        <h2 id="research-narrative-title" className="font-display text-3xl md:text-4xl leading-tight">
          Genomic data becomes co-designed computation.
        </h2>
        <p className="text-muted-foreground leading-relaxed">
          We build full-stack computational systems that transform rapidly growing genomic data into fast, scalable, and
          energy-efficient analysis pipelines.
        </p>
        <ResearchNarrative />
      </section>

      <section className="home-section home-section-last" aria-labelledby="research-focus-title">
        <p className="home-subtitle">Research Focus Areas</p>
        <h2 id="research-focus-title" className="font-display text-3xl md:text-4xl leading-tight">
          Architecture-aware genomics from signal to silicon.
        </h2>
        <div className="research-focus-grid">
          {researchFocusAreas.map((area) => (
            <article key={area.title} className="research-focus-card">
              <h3>{area.title}</h3>
              <p>{area.description}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
