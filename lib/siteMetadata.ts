// Shared link-preview settings. A page that sets openGraph replaces the layout's whole openGraph
// object, so pages spread this in rather than repeating it.
export const SITE_DESCRIPTION =
  "GoenkaLab at Princeton University co-designs algorithms, software and hardware to make large-scale and time-sensitive omics analysis faster and more energy-efficient.";

export const BASE_OPEN_GRAPH = {
  type: "website",
  locale: "en_US",
  siteName: "GoenkaLab",
  description: SITE_DESCRIPTION,
} as const;
