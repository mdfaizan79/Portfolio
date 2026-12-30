import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Inter, Space_Grotesk } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { profile, site } from "@/content";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { ScrollEffects } from "@/components/motion/ScrollEffects";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { personJsonLd } from "@/lib/jsonld";
import { themeInitScript } from "@/lib/theme";
import { serializeJsonLd } from "@/lib/utils";
import { CommandPalette } from "@/components/overlays/CommandPalette";
import { ChatWidget } from "@/components/chat/ChatWidget";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.title,
    template: "%s · MD Faizan",
  },
  description: site.description,
  applicationName: "MD Faizan — Portfolio",
  authors: [{ name: profile.name, url: site.url }],
  creator: profile.name,
  publisher: profile.name,
  keywords: [
    "MD Faizan",
    "Software Engineer",
    "Embedded Software Engineer",
    "FADEC",
    "DO-178C",
    "MISRA C",
    "Full-Stack Developer",
    "AI Applications",
    "React",
    "Next.js",
    "Node.js",
    "Gemini API",
    "Bengaluru",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: site.locale,
    url: "/",
    siteName: "MD Faizan",
    title: site.title,
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0E1A2B" },
    { media: "(prefers-color-scheme: light)", color: "#F3F7FB" },
  ],
  colorScheme: "dark light",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${inter.variable} ${spaceGrotesk.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-dvh">
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>

        <div className="site-backdrop" aria-hidden="true" />

        <SmoothScroll />
        <ScrollEffects />
        <Header />

        <div className="relative z-10 flex min-h-dvh flex-col">
          {children}
          <Footer />
        </div>

        <CommandPalette />
        <ChatWidget />
        <ToastProvider />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(personJsonLd()),
          }}
        />

        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
