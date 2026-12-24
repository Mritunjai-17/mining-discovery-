import type { Metadata, Viewport } from "next";
import { Manrope, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Header from "@/components/layouts/Header";
import Footer from "@/components/layouts/Footer";
import MetalPriceChart from "@/components/layouts/MetalPriceChart";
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

// Both are variable fonts, so one file per face covers every weight in use.
// next/font self-hosts them and size-adjusts the fallback to limit layout shift.
const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

// viewport-fit=cover makes env(safe-area-inset-*) resolve on iOS (notch /
// home indicator); themeColor tints Safari's toolbar to match the brand dark colour.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#1c1a19",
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
      className={`${manrope.variable} ${jakarta.variable} h-full antialiased`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body className="bg-background text-foreground overflow-x-clip font-sans">
        <JsonLd data={orgJsonLd} />
        <JsonLd data={websiteJsonLd} />
        <div className="flex min-h-screen w-full flex-col">
          <Header />
          <MetalPriceChart />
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
