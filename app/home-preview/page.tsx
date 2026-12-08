import { HomeContent } from "@/components/home/HomeContent";
import type { Metadata } from "next";

// A second version of Home for comparing layouts: the buttons follow the intro instead of sitting in the
// banner. It is not linked from the site and is hidden from search.
export const metadata: Metadata = {
  title: "Home preview",
  robots: { index: false, follow: false },
};

export default function HomePreviewPage() {
  return <HomeContent layout="buttons-below" />;
}
