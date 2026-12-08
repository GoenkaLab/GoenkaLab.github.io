import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import Image from "next/image";
import { Button } from "./Button";
import { MarkdownText } from "./MarkdownText";

// How the top of Home is laid out:
// - "banner": the band holds the title, opener, buttons and the group photo.
// - "buttons-below": the band holds the title, opener and photo; the buttons follow the intro.
// - "wide-band": a full-width band with the title, opener and buttons each on one line; the photo sits
//   beside the intro below it.
export type HomeHeroLayout = "banner" | "buttons-below" | "wide-band";

interface HomeHeroProps {
  layout?: HomeHeroLayout;
  title: string;
  introMarkdown: string;
  joinUsMarkdown: string;
  photoSrc: string;
  titleId?: string;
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

function HeroButtons({ onDark }: { onDark?: boolean }) {
  return (
    <div className="home-button-group flex flex-wrap gap-4">
      <Button href="/people/" size="large" className={onDark ? "btn-on-dark" : undefined}>
        Meet the Team
        <ArrowForwardIcon fontSize="inherit" />
      </Button>
      <Button href="/apply/" variant="primary" size="large" className={onDark ? "btn-on-dark-primary" : undefined}>
        Apply Now
        <ArrowForwardIcon fontSize="inherit" />
      </Button>
    </div>
  );
}

function GroupPhoto({ src }: { src: string }) {
  return (
    <div className="home-group-photo-wrapper">
      <Image src={src} alt="GoenkaLab group photo" loading="eager" fill style={{ objectFit: "cover" }} />
    </div>
  );
}

// The top of Home: a steel-blue band with the title and opening line, then the rest of the intro and
// the recruiting line. Where the buttons and photo go depends on the layout.
export function HomeHero({
  layout = "banner",
  title,
  introMarkdown,
  joinUsMarkdown,
  photoSrc,
  titleId,
}: HomeHeroProps) {
  const { opener, rest } = splitIntro(introMarkdown);
  const isWide = layout === "wide-band";

  const introBelow = (
    <div className="grid grid-cols-1 gap-6 h-fit">
      {rest && <MarkdownText markdown={rest} className="home-intro-text home-intro-rest" />}
      <MarkdownText markdown={joinUsMarkdown} className="home-join-us" preserveLineBreaks />
      {layout === "buttons-below" && <HeroButtons />}
    </div>
  );

  return (
    <div className="home-hero">
      <div className={isWide ? "home-hero-band home-hero-band-wide" : "home-hero-band"}>
        <div className="home-hero-band-copy">
          <h1
            id={titleId}
            className={`font-display text-4xl md:text-5xl lg:text-6xl tracking-tight leading-[1.05]${
              isWide ? " lg:whitespace-nowrap" : ""
            }`}
          >
            {title}
          </h1>
          {opener && <MarkdownText markdown={opener} className="home-hero-opener" />}
          {layout !== "buttons-below" && <HeroButtons onDark />}
        </div>
        {!isWide && <GroupPhoto src={photoSrc} />}
      </div>

      {isWide ? (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
          {introBelow}
          <div>
            <GroupPhoto src={photoSrc} />
          </div>
        </div>
      ) : (
        <div className="mt-8 max-w-3xl">{introBelow}</div>
      )}
    </div>
  );
}
