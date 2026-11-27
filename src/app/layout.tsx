import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { siteConfig } from "@/config/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "SHORTLIST — Find engineers. Not just resumes.",
    template: "%s · SHORTLIST",
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  category: siteConfig.category,
  keywords: [
    "technical hiring",
    "engineering jobs",
    "startup hiring",
    "software engineering",
    "AI jobs",
    "developer marketplace",
  ],
  openGraph: {
    type: "website",
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: "SHORTLIST — Find engineers. Not just resumes.",
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    title: "SHORTLIST — Find engineers. Not just resumes.",
    description: siteConfig.description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#08090B",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full`}
    >
      <body className="min-h-full bg-background text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}
