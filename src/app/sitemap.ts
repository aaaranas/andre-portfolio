import type { MetadataRoute } from "next";
import { projects } from "@/lib/data/projects";
import { SITE, projectPath, shot } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE },
    ...projects.map((p) => ({ url: SITE + projectPath(p), images: [SITE + shot(p).url] })),
  ];
}
