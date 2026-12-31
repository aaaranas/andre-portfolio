import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Analytics } from "@vercel/analytics/react";
import { RIDE_QUERY, WIDE_QUERY } from "@/lib/ride";
import { NAME, SITE } from "@/lib/site";

/* Overpass was drawn for road signs. One variable file covers every weight. */
const sans = localFont({
  src: "./fonts/overpass-latin-wght-normal.woff2",
  variable: "--ff-sans",
  weight: "100 900",
  display: "swap",
});
/* It has no ₱, so this is Familjen Grotesk's, one glyph, ahead of it. */
const peso = localFont({
  src: "./fonts/familjen-grotesk-peso-700-normal.woff2",
  variable: "--ff-peso",
  display: "swap",
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+20B1" }],
});

/**
 * Runs before first paint and picks the homepage's layout, so nothing jumps
 * when Ride.tsx takes over. See src/lib/ride.ts. Other pages scroll like any other.
 */
const PRE_PAINT = `(function(c){c.add('has-js');if(location.pathname==='/'){if(matchMedia('${RIDE_QUERY}').matches)c.add('is-ride');if(matchMedia('${WIDE_QUERY}').matches)c.add('is-wide')}})(document.documentElement.classList)`;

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
  themeColor: "#ffffff",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${peso.variable}`}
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
