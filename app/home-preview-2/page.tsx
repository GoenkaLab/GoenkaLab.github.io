import { HomeContent } from "@/components/home/HomeContent";
import type { Metadata } from "next";

// A third version of Home for comparing layouts: a full-width band with the title, opener and buttons
// each on one line, and the photo below it beside the intro. Not linked from the site; hidden from search.
export const metadata: Metadata = {
  title: "Home preview 2",
  robots: { index: false, follow: false },
};

export default function HomePreview2Page() {
  return <HomeContent layout="wide-band" />;
}
