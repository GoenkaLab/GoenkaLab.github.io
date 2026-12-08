import type { Person, PersonPosition } from "@/lib/schema";
import Image from "next/image";
import GitHubIcon from "@mui/icons-material/GitHub";
import LanguageOutlinedIcon from "@mui/icons-material/LanguageOutlined";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import MailOutlineOutlinedIcon from "@mui/icons-material/MailOutlineOutlined";
import TwitterIcon from "@mui/icons-material/Twitter";
import { SiGooglescholar } from "react-icons/si";
import { ExternalLink } from "./ExternalLink";
import { MarkdownText } from "./MarkdownText";

interface PersonCardProps {
  person: Person;
  showBio?: boolean;
}

const personPositionLabels: Record<PersonPosition, string> = {
  pi: "Principal Investigator",
  researchScientist: "Research Scientist",
  phd: "Ph.D. Student",
  postdoc: "Postdoctoral Researcher",
  masters: "Master's Student",
  undergrad: "Undergraduate Researcher",
  visiting: "Visiting Researcher",
  collaborator: "Collaborator",
};

export function displayPosition(person: Person): string {
  const label = personPositionLabels[person.position];
  if (person.status === "incoming") return `Incoming ${label}`;
  if (person.status === "alumni") return `Former ${label}`;
  return label;
}

function displayEducationOrYears(person: Person): { text: string; ariaLabel: string } | null {
  if (person.position === "undergrad") {
    const graduation = person.graduation?.trim();
    return graduation ? { text: graduation, ariaLabel: `${person.name} graduation` } : null;
  }

  if (!person.startYear) return null;

  return {
    text: person.endYear ? `${person.startYear}–${person.endYear}` : `Since ${person.startYear}`,
    ariaLabel: `${person.name} affiliation years`,
  };
}

export function PersonCard({ person, showBio = true }: PersonCardProps) {
  const {
    name,
    photo,
    bio,
    currentPosition,
    email,
    website,
    twitter,
    linkedin,
    github,
    googleScholar,
  } = person;
  const formerPositions = person.formerPositions?.filter((position) => position !== person.position) ?? [];
  const educationOrYears = displayEducationOrYears(person);

  const socialLinks = [
    { key: "email", icon: <MailOutlineOutlinedIcon fontSize="inherit" />, href: email ? `mailto:${email}` : undefined },
    { key: "website", icon: <LanguageOutlinedIcon fontSize="inherit" />, href: website },
    { key: "twitter", icon: <TwitterIcon fontSize="inherit" />, href: twitter },
    { key: "linkedin", icon: <LinkedInIcon fontSize="inherit" />, href: linkedin },
    { key: "github", icon: <GitHubIcon fontSize="inherit" />, href: github },
    { key: "googleScholar", icon: <SiGooglescholar />, href: googleScholar },
  ];

  return (
    <div className="person-group">
      <div className="person-photo">
        {photo ? (
          <Image
            src={photo}
            alt={name}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1536px) 33vw, 25vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center font-bold text-4xl text-muted-foreground">
            {name.charAt(0)}
          </div>
        )}
        <div className="absolute inset-0 pointer-events-none border border-border" />
      </div>

      <div className="person-content">
        <h3 className="font-semibold mb-1 text-xl leading-none">{name}</h3>

        <div className="person-meta">
          <div className="meta-chip-list" aria-label={`${name} position`}>
            <span className="meta-chip">{displayPosition(person)}</span>
          </div>
          {educationOrYears && (
            <span className="person-years" aria-label={educationOrYears.ariaLabel}>
              <span className="person-meta-dot bg-accent" />
              <span>{educationOrYears.text}</span>
            </span>
          )}
        </div>

        {formerPositions.length > 0 && (
          <p className="person-history">
            Former: {formerPositions.map((position) => personPositionLabels[position]).join(", ")}
          </p>
        )}

        {currentPosition && <p className="text-sm mb-3 text-muted-foreground">Now: {currentPosition}</p>}

        {showBio && bio && <MarkdownText markdown={bio} className="person-bio-preview mb-4 text-sm text-muted-foreground" />}

        <div className="flex items-center gap-4 text-muted-foreground">
          {socialLinks.map(({ key, icon, href }) => {
            if (!href) return null;
            return (
              <ExternalLink key={key} href={href} className="hover:text-accent" aria-label={key}>
                {icon}
              </ExternalLink>
            );
          })}
        </div>
      </div>
    </div>
  );
}
