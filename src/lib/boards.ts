/**
 * The site's data, shaped for the signs and sheets. Nothing is
 * restated here: edit src/lib/data/* and the boards follow.
 */
import { dataAnalystProjects } from "./data/analytics";
import { automationProjects } from "./data/automation";
import { certifications } from "./data/certifications";
import { education } from "./data/education";
import { experience } from "./data/experience";
import { personal } from "./data/personal";

export const analyticsRows = dataAnalystProjects.map((a) => ({
  id: a.id,
  name: a.name,
  lede: a.summary.split(". ")[0].replace(/\.?$/, "."),
  summary: a.summary,
  metrics: a.keyMetrics.slice(0, 3),
}));

export const automationRows = automationProjects.map((a) => ({
  id: a.id,
  name: a.name,
  tagline: a.tagline,
  description: a.description,
  nodes: a.n8nNodes.map((n) => n.name),
}));

export const roles = experience.flatMap((e) =>
  e.roles.map((r) => ({ ...r, company: e.company.replace(/^Freelance · /, ""), key: `${e.company}-${r.period}` })),
);

export const schools = education;

export const papers = certifications.map((c) => ({
  id: c.id,
  title: c.title,
  issuer: c.issuer,
  date: c.date,
  image: c.previewImage,
  // A profile link is a placeholder, not something that verifies a credential.
  href: c.verificationUrl === personal.githubUrl ? undefined : c.verificationUrl,
}));
