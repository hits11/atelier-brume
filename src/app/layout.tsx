import type { Metadata, Viewport } from "next";
import { Fraunces, Instrument_Sans } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/providers/AppProviders";
import { PublicChrome } from "@/components/layout/PublicChrome";

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz", "SOFT"],
  variable: "--font-fraunces",
  display: "swap",
});

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#211711",
};

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "Atelier Brume | Specialty Coffee Roastery & Slow Bar",
    template: "%s | Atelier Brume",
  },
  description:
    "Small-batch specialty coffee roastery and slow bar. Follow the bean from green harvest to espresso cup, order ahead, or reserve a tasting seat.",
  keywords: [
    "specialty coffee",
    "coffee roastery",
    "slow bar",
    "single origin espresso",
    "pour over coffee",
    "Atelier Brume",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Atelier Brume | Specialty Coffee Roastery & Slow Bar",
    description:
      "Small-batch roasting, single-origin extraction, and calm slow-bar hospitality.",
    url: "/",
    type: "website",
    locale: "en_US",
    siteName: "Atelier Brume",
    images: [
      {
        url: "/images/hero-espresso.jpg",
        width: 1376,
        height: 768,
        alt: "Atelier Brume specialty espresso extraction",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Atelier Brume | Specialty Coffee Roastery & Slow Bar",
    description:
      "Small-batch roasting, single-origin extraction, and calm slow-bar hospitality.",
    images: ["/images/hero-espresso.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${instrumentSans.variable}`}
    >
      <body className="bg-cream text-espresso-ink font-sans antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:bg-espresso focus:text-cream focus:text-xs focus:uppercase focus:tracking-widest"
        >
          Skip to content
        </a>
        <AppProviders>
          <PublicChrome>{children}</PublicChrome>
        </AppProviders>
      </body>
    </html>
  );
}
