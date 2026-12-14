import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { ThemeProvider } from "@/components/theme";
import { RouteGlobalWidgets } from "@/components/route-global-widgets";
import { RouteLanguageProvider } from "@/components/route-language-provider";
import { MetaRouteTracker } from "@/components/meta-route-tracker";
import { MetaPixelConsent } from "@/components/meta-pixel-consent";
import Script from "next/script";

const plusJakartaSans = localFont({
  src: "./fonts/plus-jakarta-sans-latin.woff2",
  variable: "--font-body",
  weight: "200 800",
  display: "swap",
});

const outfit = localFont({
  src: "./fonts/outfit-latin.woff2",
  variable: "--font-heading",
  weight: "100 900",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: {
    default: "Brainorax | Career Discovery and Guidance",
    template: "%s | Brainorax",
  },
  description:
    "Explore career discovery and practical guidance for students, graduates, job seekers, parents, working professionals, and business owners.",
  applicationName: "Brainorax",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Brainorax",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: "/favicon.ico",
    apple: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${outfit.variable} h-full antialiased`}
    >
      <body translate="no" className="min-h-full flex flex-col font-sans aptora-grid">
        <ThemeProvider>
          <RouteLanguageProvider>
            <MetaRouteTracker />
            {children}
            <RouteGlobalWidgets />
          </RouteLanguageProvider>
        </ThemeProvider>
        <Script id="meta-pixel-consent" src="/meta-pixel-consent.js" strategy="afterInteractive" />
        <MetaPixelConsent />
      </body>
    </html>
  );
}
