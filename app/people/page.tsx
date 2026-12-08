import { MarkdownText, PageHeader, PersonCard, SectionHeading } from "@/components/shared";
import { getPeople, getWebsiteSection } from "@/lib/data";
import { type Person, type PersonPosition } from "@/lib/schema";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "People",
  description:
    "Meet the team at GoenkaLab - researchers working on domain-specific architectures and computational biology.",
};

type PeopleSection = {
  key: string;
  label: string;
  members: Person[];
};

const currentSections: Array<{ key: string; label: string; positions: PersonPosition[] }> = [
  { key: "faculty", label: "Faculty", positions: ["pi"] },
  { key: "postdocs", label: "Postdocs & Research Staff", positions: ["postdoc", "researchScientist"] },
  { key: "graduate", label: "Graduate Students", positions: ["phd", "masters"] },
  { key: "undergraduate", label: "Undergraduate Researchers", positions: ["undergrad"] },
  { key: "visiting", label: "Visiting Researchers", positions: ["visiting"] },
  { key: "collaborators", label: "Collaborators", positions: ["collaborator"] },
];

const peopleGridItemClassName =
  "w-full min-w-0 basis-full max-w-sm sm:basis-[calc((100%-1rem)/2)] lg:max-w-[calc((100%-2rem)/3)] lg:basis-[calc((100%-2rem)/3)] xl:max-w-[calc((100%-3rem)/4)] xl:basis-[calc((100%-3rem)/4)]";

function PeopleGrid({ members }: { members: Person[] }) {
  return (
    <div className="flex flex-wrap items-start gap-4">
      {members.map((person) => (
        <div key={person.id} className={peopleGridItemClassName}>
          <PersonCard person={person} />
        </div>
      ))}
    </div>
  );
}

function PrincipalInvestigatorFeature({ person }: { person: Person }) {
  const bio = person.bio?.trim();

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(16rem,22rem)_minmax(0,1fr)] lg:items-start">
      <div className="person-photo-large max-w-sm lg:max-w-none">
        <PersonCard person={person} showBio={false} />
      </div>

      {bio && (
        <div className="border-t border-border pt-5 lg:border-t-0 lg:border-l lg:pl-8">
          <MarkdownText
            markdown={bio}
            className="max-w-3xl text-base leading-7 text-muted-foreground md:text-lg md:leading-8"
            preserveLineBreaks
          />
        </div>
      )}
    </div>
  );
}

function PeopleSectionContent({ sectionKey, members }: { sectionKey: string; members: Person[] }) {
  if (sectionKey !== "faculty") return <PeopleGrid members={members} />;

  const principalInvestigators = members.filter((person) => person.position === "pi");
  const otherFaculty = members.filter((person) => person.position !== "pi");

  return (
    <div className="flex flex-col gap-8">
      {principalInvestigators.map((person) => (
        <PrincipalInvestigatorFeature key={person.id} person={person} />
      ))}
      {otherFaculty.length > 0 && <PeopleGrid members={otherFaculty} />}
    </div>
  );
}

export default function PeoplePage() {
  const people = getPeople();
  const intro = getWebsiteSection("people-intro");
  const incoming = people.filter((person) => person.status === "incoming");
  const alumni = people.filter((person) => person.status === "alumni");
  const currentPeople = people.filter((person) => person.status === "current");
  const peopleSections: PeopleSection[] = [
    { key: "incoming", label: "Incoming Members", members: incoming },
    ...currentSections.map((section) => ({
      key: section.key,
      label: section.label,
      members: currentPeople.filter((person) => section.positions.includes(person.position)),
    })),
  ].filter((section) => section.members.length > 0);

  return (
    <div className="animate-fade-in">
      <PageHeader title={intro?.title?.trim() || "Team"} description={intro?.description?.trim() || "GoenkaLab"} />

      <div className="flex flex-col gap-8 lg:gap-10">
        {peopleSections.map(({ key, label, members }) => (
          <section key={key}>
            <SectionHeading>{label}</SectionHeading>
            <PeopleSectionContent sectionKey={key} members={members} />
          </section>
        ))}
      </div>

      {alumni.length > 0 && (
        <section className="mt-20 pt-12">
          <SectionHeading>Alumni</SectionHeading>
          <PeopleGrid members={alumni} />
        </section>
      )}
    </div>
  );
}
