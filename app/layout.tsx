import { AccessMonitor, AppProviders, LayoutShell } from "@/components/layout";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";
import type { Metadata, Viewport } from "next";
import { Fraunces, Inter, JetBrains_Mono } from "next/font/google";
import { Suspense, type ReactNode } from "react";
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
  title: {
    default: "Goenka Lab @ Princeton ECE",
    template: "%s | Goenka Lab",
  },
  description:
    "Domain-Specific Architecture & Genomics Research at Princeton University",
  keywords: [
    "computer architecture",
    "genomics",
    "bioinformatics",
    "FPGA",
    "hardware acceleration",
    "Princeton",
  ],
  authors: [{ name: "Sneha Goenka", url: "https://goenkalab.princeton.edu" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Goenka Lab",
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
            <LayoutShell>{children}</LayoutShell>
          </AppProviders>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
