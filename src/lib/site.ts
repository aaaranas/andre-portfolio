import { personal } from "./data/personal";
import type { Project } from "./data/projects";

export const SITE = personal.portfolioUrl.replace(/\/$/, "");
/** The name as people write it, and search for it. */
export const NAME = "Andre Milan Arañas";
export const PERSON_ID = `${SITE}/#andre`;

export const projectPath = (p: Pick<Project, "id">) => `/projects/${p.id}`;
export const shot = (p: Pick<Project, "id">) => ({ url: `/projects/${p.id}.jpg`, width: 1200, height: 630 });

/** Schema.org data as a script tag. "<" is escaped so no text can close the tag early. */
export const ld = (data: object) => ({
  type: "application/ld+json",
  dangerouslySetInnerHTML: { __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c") },
});
