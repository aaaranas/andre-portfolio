import Ride from "@/components/ride/Ride";
import "@/components/ride/ride.css";
import { today } from "@/lib/shift/day";
import { jobsFor } from "@/lib/shift/jobs";
import { personal } from "@/lib/data/personal";
import { projects } from "@/lib/data/projects";
import { NAME, PERSON_ID, SITE, ld, projectPath } from "@/lib/site";

/** Built again every hour, so the page arrives with the day's jobs already in it. */
export const revalidate = 3600;

/** Structured data, so a search engine reads a person and their work, not just a page. */
const about = {
  "@graph": [
    { "@type": "WebSite", "@id": `${SITE}/#site`, url: SITE, name: NAME, alternateName: personal.name, publisher: { "@id": PERSON_ID } },
    {
      "@type": "ProfilePage",
      url: SITE,
      isPartOf: { "@id": `${SITE}/#site` },
      mainEntity: {
        "@type": "Person",
        "@id": PERSON_ID,
        name: NAME,
        alternateName: personal.name,
        description: personal.bio,
        url: SITE,
        email: `mailto:${personal.email}`,
        jobTitle: "Software Developer",
        address: { "@type": "PostalAddress", addressLocality: "Cebu City", addressCountry: "PH" },
        affiliation: { "@type": "CollegeOrUniversity", name: "University of the Philippines Cebu" },
        // Add other profiles here (LinkedIn, Upwork) so search engines connect them.
        sameAs: [personal.githubUrl],
        knowsAbout: ["Web development", "Next.js", "React", "TypeScript", "PostgreSQL", "Supabase", "Flutter", "Data analysis", "Workflow automation"],
      },
    },
    { "@type": "ItemList", name: "Projects", itemListElement: projects.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: SITE + projectPath(p) })) },
  ],
};

export default function Home() {
  return (
    <>
      <script {...ld(about)} />
      <Ride jobs={jobsFor(today())} />
    </>
  );
}
