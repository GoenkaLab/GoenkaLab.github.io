import { PageHeader, ResearchCard, SectionHeading } from "@/components/shared";
import { getResearch, getWebsiteSection } from "@/lib/data";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Research",
  description:
    "Research projects and open-source tools at Goenka Lab focusing on domain-specific architectures for genomics and bioinformatics.",
};

export default function ResearchPage() {
  const allResearch = getResearch();
  const intro = getWebsiteSection("research-intro");
  const active = allResearch.filter((r) => r.status === "active" || r.status === "planned");
  const completed = allResearch.filter((r) => r.status === "completed");
  const paused = allResearch.filter((r) => r.status === "paused");

  return (
    <div className="animate-fade-in">
      <PageHeader
        title={intro?.title?.trim() || "Research & Tools"}
        description={intro?.description?.trim() || "We build specialized hardware and co-designed algorithms ..."}
      />

      {active.length > 0 && (
        <section className="mb-16">
          <SectionHeading>Active</SectionHeading>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {active.map((item) => (
              <ResearchCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}

      {paused.length > 0 && (
        <section className="mb-16">
          <SectionHeading>Paused</SectionHeading>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {paused.map((item) => (
              <ResearchCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}

      {completed.length > 0 && (
        <section className="mb-16">
          <SectionHeading>Completed</SectionHeading>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {completed.map((item) => (
              <ResearchCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
