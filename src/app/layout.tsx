import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import localFont from "next/font/local";
import { site } from "@/data/site";
import { themeBootScript } from "@/hooks/useAmbient";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "600"],
});

const saprona = localFont({
  variable: "--font-saprona",
  display: "swap",
  src: [
    { path: "../fonts/Saprona-200.ttf", weight: "200" },
    { path: "../fonts/Saprona-300.ttf", weight: "300" },
    { path: "../fonts/Saprona-400.ttf", weight: "400" },
    { path: "../fonts/Saprona-500.ttf", weight: "500" },
    { path: "../fonts/Saprona-600.ttf", weight: "600" },
    { path: "../fonts/Saprona-700.ttf", weight: "700" },
    { path: "../fonts/Saprona-900.ttf", weight: "900" },
  ],
});

const title = `${site.name} · ${site.role}`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  alternates: { canonical: "/" },
  title,
  description: site.description,
  authors: [{ name: site.name }],
  robots: { index: true, follow: true },
  openGraph: { type: "website", url: "/", siteName: site.name, title, description: site.description },
  twitter: { card: "summary_large_image", title, description: site.description },
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: site.url,
  sameAs: site.socials.map((s) => s.href),
  jobTitle: site.role,
  email: `mailto:${site.email}`,
  description: site.description,
  award: "The Connected Awards: Exceptional Product Designer",
  alumniOf: "Euratech",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${inter.variable} ${saprona.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
