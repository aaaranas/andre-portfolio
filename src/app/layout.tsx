import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Analytics } from "@vercel/analytics/react";
import { RIDE_QUERY } from "@/lib/ride";
import { NAME, SITE } from "@/lib/site";

/* Self-hosted, one origin, preloaded. Shrikhand comes from hand-painted shopfronts; Sofia Sans prints the ticket numbers. */
const sign = localFont({
  src: "./fonts/shrikhand-latin-400-normal.woff2",
  variable: "--ff-sign",
  weight: "400",
  display: "swap",
});
const road = localFont({
  src: [
    { path: "./fonts/familjen-grotesk-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/familjen-grotesk-latin-600-normal.woff2", weight: "600" },
    { path: "./fonts/familjen-grotesk-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--ff-road",
  display: "swap",
});
const plate = localFont({
  src: "./fonts/sofia-sans-extra-condensed-latin-700-normal.woff2",
  variable: "--ff-plate",
  weight: "700",
  display: "swap",
});
/* None of the three has a ₱, so this is Familjen Grotesk's, one glyph, ahead of them all. */
const peso = localFont({
  src: "./fonts/familjen-grotesk-peso-700-normal.woff2",
  variable: "--ff-peso",
  display: "swap",
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+20B1" }],
});

/**
 * Runs before first paint: picks the sideways layout (html.ride-h) when the
 * window is big enough and motion is welcome. Ride.tsx keeps it current. Only
 * the homepage rides; project pages scroll like any other.
 */
const PRE_PAINT = `if(location.pathname==='/'&&matchMedia('${RIDE_QUERY}').matches)document.documentElement.classList.add('ride-h')`;

const TITLE = `${NAME}, Software Developer in Cebu`;
const DESCRIPTION =
  "Full-stack developer in Cebu City and CS student at UP Cebu. I build web apps for commuters, students and small businesses, with Next.js and TypeScript.";

/** Defaults for every page. The preview image is opengraph-image.jpg, next to this file. */
export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: TITLE, template: `%s | ${NAME}` },
  description: DESCRIPTION,
  authors: [{ name: NAME, url: SITE }],
  alternates: { canonical: "/" },
  openGraph: { title: TITLE, description: DESCRIPTION, type: "website", url: SITE, siteName: NAME },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
  // Google Search Console's "HTML tag" code, set in Vercel's environment variables.
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
};

export const viewport: Viewport = {
  themeColor: "#ffe3dd",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${sign.variable} ${road.variable} ${plate.variable} ${peso.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: PRE_PAINT }} />
      </head>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
