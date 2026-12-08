import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import Image from "next/image";
import { Button } from "./Button";
import { MarkdownText } from "./MarkdownText";

interface HomeHeroProps {
  title: string;
  introMarkdown: string;
  joinUsMarkdown: string;
  photoSrc: string;
  titleId?: string;
  showButtons?: boolean;
}

// Splits the intro into its first paragraph (the one-line opener) and the rest. Notion puts each
// block on its own line and marks empty blocks with <br/>, so every non-empty line is a paragraph.
export function splitIntro(markdown: string): { opener: string; rest: string } {
  const paragraphs = markdown
    .split(/\n+/)
    .map((part) => part.trim())
    .filter((part) => part && !/^(<br\s*\/?>\s*)+$/i.test(part));
  return { opener: paragraphs[0] ?? "", rest: paragraphs.slice(1).join("\n\n") };
}

// The top of Home: a steel-blue band with the title, the opening line, the call-to-action buttons and
// the group photo, followed by the rest of the intro and the recruiting line.
export function HomeHero({
  title,
  introMarkdown,
  joinUsMarkdown,
  photoSrc,
  titleId,
  showButtons = true,
}: HomeHeroProps) {
  const { opener, rest } = splitIntro(introMarkdown);

  return (
    <div className="home-hero">
      <div className="home-hero-band">
        <div className="home-hero-band-copy">
          <h1 id={titleId} className="font-display text-4xl md:text-5xl lg:text-6xl tracking-tight leading-[1.05]">
            {title}
          </h1>
          {opener && <MarkdownText markdown={opener} className="home-hero-opener" />}
          {showButtons && (
            <div className="home-button-group flex flex-wrap gap-4">
              <Button href="/people/" size="large" className="btn-on-dark">
                Meet the Team
                <ArrowForwardIcon fontSize="inherit" />
              </Button>
              <Button href="/apply/" variant="primary" size="large" className="btn-on-dark-primary">
                Apply Now
                <ArrowForwardIcon fontSize="inherit" />
              </Button>
            </div>
          )}
        </div>
        <div className="home-group-photo-wrapper">
          <Image src={photoSrc} alt="GoenkaLab group photo" loading="eager" fill style={{ objectFit: "cover" }} />
        </div>
      </div>

      <div className="mt-8 grid max-w-3xl grid-cols-1 gap-6">
        {rest && <MarkdownText markdown={rest} className="home-intro-text home-intro-rest" />}
        <MarkdownText markdown={joinUsMarkdown} className="home-join-us" preserveLineBreaks />
      </div>
    </div>
  );
}
