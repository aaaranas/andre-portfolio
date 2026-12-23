import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Analytics } from "@vercel/analytics/react";
import { personal, projects } from "@/lib/data";
import { RIDE_QUERY } from "@/lib/ride";

/*
 * Fonts are self-hosted variable files — one request per family, served from
 * this origin, preloaded, with no stylesheet round-trip to a third party.
 * Each exposes a private --ff-* variable; globals.css maps those onto the
 * --font-* tokens the rest of the site uses.
 */
const display = localFont({
  src: "./fonts/space-grotesk-latin-wght-normal.woff2",
  variable: "--ff-display",
  weight: "300 700",
  display: "swap",
});
const body = localFont({
  src: "./fonts/instrument-sans-latin-wght-normal.woff2",
  variable: "--ff-body",
  weight: "400 700",
  display: "swap",
});
const mono = localFont({
  src: "./fonts/jetbrains-mono-latin-wght-normal.woff2",
  variable: "--ff-mono",
  weight: "100 800",
  display: "swap",
  // The default fallback is metric-matched Arial, which is wrong for a
  // monospace face; name real monospace fallbacks instead.
  adjustFontFallback: false,
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
});

/* The ride's own faces: Bungee was drawn for painted street signage, Barlow for road signs. */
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
 * Runs before first paint, on both routes.
 *
 * "/"   Sends links from when AMA-OS was the homepage (/#work, /#shell, …) to
 *       their new address, and picks the sideways layout (html.ride-h) when the
 *       window is big enough and motion is welcome. Ride.tsx keeps it current.
 * "/os" Applies the saved theme, and decides whether this visit gets the boot
 *       splash: once per session, never on a deep link, never for reduced
 *       motion. It also ends the splash, on a timer or the first key or click,
 *       so the splash needs no hydrated React and plays while the bundle is
 *       still downloading. The handlers are attached before sessionStorage is
 *       touched, so a browser that blocks storage still gets a splash that ends.
 */
const PRE_PAINT = `try{var d=document.documentElement;if(location.pathname.indexOf('/os')!==0){if(/^#(readme|work|background|shell)$/.test(location.hash))location.replace('/os'+location.hash);else if(matchMedia('${RIDE_QUERY}').matches)d.classList.add('ride-h')}else{if(localStorage.getItem('theme')==='light')d.setAttribute('data-theme','light');var seen=false;try{seen=sessionStorage.getItem('ama-booted')==='1'}catch(e){}var deep=location.hash.length>1;var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;if(!seen&&!deep&&!calm){d.setAttribute('data-boot','1');var end=function(){d.removeAttribute('data-boot');removeEventListener('keydown',end);removeEventListener('pointerdown',end)};addEventListener('keydown',end);addEventListener('pointerdown',end);setTimeout(end,1700);try{sessionStorage.setItem('ama-booted','1')}catch(e){}}}}catch(e){}`;

const SITE = "https://andre-milan-aranas.vercel.app";
const DESCRIPTION =
  "Ride a jeepney through the work of Andre Milan Arañas, frontend-leaning full-stack developer at UP Cebu: a province-wide Cebu transit planner, a local-first camera PWA, explainable fragrance analytics, and a 32-bit OS from scratch.";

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
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0c0d0f" },
    { media: "(prefers-color-scheme: light)", color: "#f2f1ed" },
  ],
  colorScheme: "dark light",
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
      className={`${display.variable} ${body.variable} ${mono.variable} ${sign.variable} ${road.variable} ${plate.variable}`}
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
        <a href="#pane" className="skip-nav">Skip to content</a>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
