import { Button, MarkdownText, PageHeader } from "@/components/shared";
import { getPrincipalInvestigator, getWebsiteSection } from "@/lib/data";
import MailOutlineOutlinedIcon from "@mui/icons-material/MailOutlineOutlined";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Apply",
  description:
    "Apply to join the GoenkaLab at Princeton University. We welcome motivated students interested in computer architecture, genomics, and hardware acceleration.",
};

export default function ApplyPage() {
  const principalInvestigator = getPrincipalInvestigator();
  const contactEmail = principalInvestigator?.email;
  const contactLabel = principalInvestigator?.name ?? "Prof. Goenka";
  const intro = getWebsiteSection("apply-intro");
  const applyDetails = intro?.details?.trim();
  const applyTitle = intro?.title?.trim() || "Information for Prospective Students";

  return (
    <div className="animate-fade-in apply-page">
      <PageHeader title={applyTitle} description={intro?.description?.trim()} />

      {applyDetails ? (
        <section className="mt-8 border-t border-border pt-12">
          <MarkdownText markdown={applyDetails} className="text-muted-foreground" preserveLineBreaks />
        </section>
      ) : (
        <section className="mt-8 border-t border-border pt-12 text-muted-foreground">
          <h2 className="text-2xl font-semibold mb-4 text-foreground">Join Us</h2>
        </section>
      )}

      <div className="flex flex-wrap gap-4 mt-12">
        {contactEmail && (
          <Button variant="primary" size="large" href={`mailto:${contactEmail}`}>
            <MailOutlineOutlinedIcon fontSize="inherit" />
            Contact Prof. {contactLabel}
          </Button>
        )}
      </div>
    </div>
  );
}
