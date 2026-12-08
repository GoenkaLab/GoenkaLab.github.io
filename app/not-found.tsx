import { Button, PageHeader } from "@/components/shared";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

// Shown for any address that doesn't exist. The static export writes it to 404.html, which GitHub
// Pages serves for missing pages.
export default function NotFound() {
  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Page not found"
        description="This page doesn't exist or has moved. Try one of these instead:"
      />
      <div className="flex flex-wrap gap-4">
        <Button href="/" variant="primary" size="large">
          Home
          <ArrowForwardIcon fontSize="inherit" />
        </Button>
        <Button href="/research/" size="large">
          Research
          <ArrowForwardIcon fontSize="inherit" />
        </Button>
        <Button href="/people/" size="large">
          Team
          <ArrowForwardIcon fontSize="inherit" />
        </Button>
      </div>
    </div>
  );
}
