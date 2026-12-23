import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/layouts/Header";
import Footer from "@/components/layouts/Footer";
import Ticker from "@/components/layouts/Ticker";
import NewsletterSubscribe from "@/components/NewsletterSubscribe";
import NewsletterPopup from "@/components/features/NewsletterPopup";
import ConditionalNewsTicker from "@/components/features/ConditionalNewsTicker";
import TrustedBrands from "@/components/features/TrustedBrands";
import { getNewsArticles } from "@/services/api/news";
import { Toaster } from "sonner";
import JsonLd from "@/components/ui/JsonLd";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { GoogleAnalytics } from "@next/third-parties/google";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

// viewport-fit=cover makes env(safe-area-inset-*) resolve on iOS (notch /
// home indicator); themeColor tints Safari's toolbar to match the navy header.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#081121",
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || "https://www.miningdiscovery.com"),
  title: {
    default: "Mining Discovery",
    template: "%s | Mining Discovery",
  },
  description:
    "Mining Discovery is a modern editorial homepage covering business, politics, tech, and world news.",
  applicationName: "Mining Discovery",
  openGraph: {
    title: "Mining Discovery",
    description: "A modern editorial homepage covering business, politics, tech, and world news.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Mining Discovery",
    description: "A modern editorial homepage covering business, politics, tech, and world news.",
  },
};

const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Mining Discovery",
  url: "https://miningdiscovery.com",
  logo: "https://miningdiscovery.com/logo-md.webp",
  sameAs: ["https://twitter.com/miningdiscovery", "https://linkedin.com/company/miningdiscovery"],
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Mining Discovery",
  url: "https://miningdiscovery.com",
  potentialAction: {
    "@type": "SearchAction",
    target: "https://miningdiscovery.com/news?q={search_term_string}",
    "query-input": "required name=search_term_string",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} h-full antialiased`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body className="bg-background text-foreground overflow-x-clip font-sans">
        <JsonLd data={orgJsonLd} />
        <JsonLd data={websiteJsonLd} />
        <div className="flex min-h-screen w-full flex-col">
          <Header />
          <Ticker />
          <ConditionalNewsTicker articles={await getNewsArticles(10)} />
          <div className="flex-1">{children}</div>
          <TrustedBrands />
          <NewsletterSubscribe />
          <Footer />
        </div>
        <Toaster position="bottom-right" richColors closeButton />
        <NewsletterPopup />
        <Analytics />
        <SpeedInsights />
        <GoogleAnalytics gaId="G-0PYR9NWWL0" />
      </body>
    </html>
  );
}
