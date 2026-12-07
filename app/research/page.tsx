import { DirectionCard, PageHeader, ResearchCard, SectionHeading } from "@/components/shared";
import { getDirections, getPublications, getResearch, getWebsiteSection } from "@/lib/data";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Research",
  description:
    "Research directions at GoenkaLab: clinical sequencing, whole genome alignment, and languages and hardware for genomics.",
};

export default function ResearchPage() {
  const intro = getWebsiteSection("research-intro");
  const directions = getDirections();
  const projects = getResearch();
  const publications = getPublications();
  const directionIds = new Set(directions.map((direction) => direction.id));

  const papersFor = (projectId: string) =>
    publications.filter((paper) => paper.research?.includes(projectId)).sort((a, b) => b.year - a.year);

  const sections = directions.map((direction) => ({
    direction,
    projects: projects
      .filter((item) => item.directions?.includes(direction.id))
      .map((project) => ({ project, papers: papersFor(project.id) })),
  }));

  // Projects not yet tagged with a direction still appear, after the directions.
  const otherProjects = projects.filter((item) => !item.directions?.some((id) => directionIds.has(id)));

  return (
    <div className="animate-fade-in">
      <PageHeader
        title={intro?.title?.trim() || "Research"}
        description={intro?.description?.trim() || "We build specialized hardware and co-designed algorithms ..."}
      />

      {sections.length > 0 && (
        <section className="mb-16 grid grid-cols-1 gap-6 md:grid-cols-2">
          {sections.map(({ direction, projects: directionProjects }) => (
            <DirectionCard key={direction.id} direction={direction} projects={directionProjects} />
          ))}
        </section>
      )}

      {otherProjects.length > 0 && (
        <section className="mb-16">
          {sections.length > 0 && <SectionHeading>Other projects</SectionHeading>}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {otherProjects.map((item) => (
              <ResearchCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
