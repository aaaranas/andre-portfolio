import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Analytics } from "@vercel/analytics/react";
import { personal, projects } from "@/lib/data";
import { RIDE_QUERY } from "@/lib/ride";

/* Self-hosted, one origin, preloaded. Bungee was drawn for painted street signage, Barlow for road signs. */
const sign = localFont({
  src: "./fonts/bungee-latin-400-normal.woff2",
  variable: "--ff-sign",
  weight: "400",
  display: "swap",
});
const road = localFont({
  src: [
    { path: "./fonts/barlow-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/barlow-latin-600-normal.woff2", weight: "600" },
    { path: "./fonts/barlow-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--ff-road",
  display: "swap",
});
const plate = localFont({
  src: "./fonts/barlow-condensed-latin-600-normal.woff2",
  variable: "--ff-plate",
  weight: "600",
  display: "swap",
});

/**
 * Runs before first paint: picks the sideways layout (html.ride-h) when the
 * window is big enough and motion is welcome. Ride.tsx keeps it current.
 */
const PRE_PAINT = `if(matchMedia('${RIDE_QUERY}').matches)document.documentElement.classList.add('ride-h')`;

const SITE = "https://andre-milan-aranas.vercel.app";
const DESCRIPTION =
  "Ride a jeepney through the work of Andre Milan Arañas, frontend-leaning full-stack developer at UP Cebu: a province-wide Cebu transit planner, a local-first camera PWA, and explainable fragrance analytics.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "Andre Milan Arañas — Software Developer",
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    title: "Andre Milan Arañas — Software Developer",
    description: DESCRIPTION,
    type: "website",
    url: SITE,
    siteName: "Andre Milan Arañas",
  },
  twitter: {
    card: "summary_large_image",
    title: "Andre Milan Arañas — Software Developer",
    description: DESCRIPTION,
  },
};

export const viewport: Viewport = {
  themeColor: "#14213d",
  colorScheme: "light",
};

/** Structured data, so a search engine reads a person and not just a shell. */
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: personal.name,
  url: SITE,
  email: `mailto:${personal.email}`,
  jobTitle: "Software Developer",
  address: { "@type": "PostalAddress", addressLocality: "Cebu City", addressCountry: "PH" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "University of the Philippines Cebu" },
  sameAs: [personal.githubUrl],
  knowsAbout: Array.from(new Set(projects.flatMap((p) => p.stack))).slice(0, 16),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${sign.variable} ${road.variable} ${plate.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: PRE_PAINT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
