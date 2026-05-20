import {
  ExternalLink,
  PageHeader,
  PublicationCard,
  SectionHeading,
} from "@/components/shared";
import { getPrincipalInvestigator, getPublicationsByYear, getWebsiteSection } from "@/lib/data";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Publications",
  description:
    "Selected publications from Goenka Lab in top-tier computer architecture and bioinformatics venues.",
};

export default function PublicationsPage() {
  const publicationsByYear = getPublicationsByYear();
  const scholarUrl = getPrincipalInvestigator()?.googleScholar;
  const intro = getWebsiteSection("publication-intro");

  return (
    <div className="animate-fade-in">
      <PageHeader
        title={intro?.title?.trim() || "Selected Publications"}
        description={intro?.description?.trim() || "Recent work published in top-tier computer architecture and bioinformatics venues."}
      />

      {scholarUrl && (
        <div className="mb-8">
          <ExternalLink href={scholarUrl} className="mono-link">
            <span className="text-accent">[</span>
            View Full List on Google Scholar
            <span className="text-accent">]</span>
          </ExternalLink>
        </div>
      )}

      <div className="space-y-16">
        {publicationsByYear.map((section) => (
          <section key={section.year} className="relative">
            <SectionHeading size="lg">{section.year}</SectionHeading>

            <div className="space-y-8 pl-0 md:pl-16">
              {section.papers.map((paper) => (
                <PublicationCard key={paper.id} publication={paper} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
