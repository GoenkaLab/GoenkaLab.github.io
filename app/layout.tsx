import { AccessMonitor, AppProviders, LayoutShell } from "@/components/layout";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";
import type { Metadata, Viewport } from "next";
import { Fraunces, Inter, JetBrains_Mono } from "next/font/google";
import { Suspense, type ReactNode } from "react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { getPrincipalInvestigator } from "@/lib/data";
import { BASE_OPEN_GRAPH, SITE_DESCRIPTION } from "@/lib/siteMetadata";
import { SITE_URL } from "@/lib/siteUrl";
import "../styles/globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600"],
  variable: "--font-mono",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  display: "swap",
  axes: ["opsz"],
  variable: "--font-serif",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "GoenkaLab @ Princeton ECE",
    template: "%s | GoenkaLab",
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "computer architecture",
    "genomics",
    "bioinformatics",
    "FPGA",
    "hardware acceleration",
    "Princeton",
  ],
  authors: [{ name: "Sneha Goenka", url: "https://www.snehagoenka.com/" }],
  openGraph: BASE_OPEN_GRAPH,
  twitter: {
    card: "summary_large_image",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAF9F5" },
    { media: "(prefers-color-scheme: dark)", color: "#111111" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable} ${fraunces.variable}`}
    >
      <body suppressHydrationWarning>
        <InitColorSchemeScript
          attribute="class"
          defaultMode="system"
          modeStorageKey="theme"
        />
        <AppRouterCacheProvider options={{ enableCssLayer: true }}>
          <AppProviders>
            <Suspense fallback={null}>
              <AccessMonitor />
            </Suspense>
            <LayoutShell footer={<SiteFooter />} contactEmail={getPrincipalInvestigator()?.email}>
              {children}
            </LayoutShell>
          </AppProviders>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
