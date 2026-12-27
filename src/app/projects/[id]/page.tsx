import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { projects } from "@/lib/data/projects";
import { writeups } from "@/lib/data/writeups";
import { NAME, PERSON_ID, SITE, ld, projectPath, shot } from "@/lib/site";
import "@/components/ride/ride.css";
import "./project.css";

type Props = { params: Promise<{ id: string }> };

/** Every project is known at build time, so any other address is a 404. */
export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ id }) => ({ id }));

const SKIN: Record<string, string> = {
  pitik: "pitik", "frag-avenue": "frag", "komyut-ta-bai": "komyut", irregskolar: "irreg", iskoarena: "isko", "san-bidet-cebu": "bidet",
};

async function find({ params }: Props) {
  const { id } = await params;
  const project = projects.find((p) => p.id === id);
  if (!project || !writeups[id]) notFound();
  return { project, writeup: writeups[id] };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { project, writeup } = await find(props);
  const url = projectPath(project);
  const images = [{ ...shot(project), alt: writeup.screenshot }];
  return {
    title: writeup.title,
    description: writeup.summary,
    alternates: { canonical: url },
    openGraph: { title: writeup.title, description: writeup.summary, type: "article", url, siteName: NAME, images },
    twitter: { card: "summary_large_image", title: writeup.title, description: writeup.summary, images },
  };
}

export default async function ProjectPage(props: Props) {
  const { project, writeup } = await find(props);
  const image = shot(project);
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const url = SITE + projectPath(project);

  return (
    <div className="ride pp">
      <script {...ld({
        "@graph": [
          {
            "@type": "SoftwareSourceCode", "@id": url, url, name: project.name, description: writeup.summary, image: SITE + image.url,
            codeRepository: project.github, keywords: project.stack.join(", "),
            [project.id === "iskoarena" ? "contributor" : "author"]: { "@type": "Person", "@id": PERSON_ID, name: NAME, url: SITE },
            ...(project.live && { targetProduct: { "@type": "WebApplication", name: project.name, url: project.live, applicationCategory: "WebApplication" } }),
          },
          {
            "@type": "BreadcrumbList",
            itemListElement: [{ "@type": "ListItem", position: 1, name: NAME, item: SITE }, { "@type": "ListItem", position: 2, name: project.name, item: url }],
          },
        ],
      })} />
      <header className="map">
        <Link className="map-badge" href="/" aria-label={`${NAME}, home`}>12K</Link>
        <Link className="pp-home" href="/">{NAME}</Link>
        <a className="map-link" href="/resume.pdf" target="_blank" rel="noopener noreferrer">Résumé</a>
      </header>
      <main className={`pp-main skin-${SKIN[project.id]}`}>
        <article>
          <h1 className="pb-name">{project.name}</h1>
          <p className="pp-tag">{project.tagline}</p>
          <div className="pb-links">
            {project.live && <a className="btn is-solid" href={project.live} target="_blank" rel="noopener noreferrer">Open the live site</a>}
            <a className="btn" href={project.github} target="_blank" rel="noopener noreferrer">Source</a>
            <Link className="btn" href={`/#${project.id}`}>Play the miniature</Link>
          </div>
          <Image className="pp-shot" src={image.url} width={image.width} height={image.height} alt={writeup.screenshot} sizes="(min-width: 940px) 860px, 94vw" priority />
          <p className="pp-lede">{project.description}</p>
          {writeup.sections.map((s) => (
            <section key={s.heading}>
              <h2>{s.heading}</h2>
              {s.body.map((p) => <p key={p}>{p}</p>)}
            </section>
          ))}
          <section>
            <h2>Built with</h2>
            <p>{project.stack.join(", ")}. {project.role}.</p>
          </section>
        </article>
        <nav className="pp-next" aria-label="Projects">
          <h2>More projects</h2>
          <ul>
            {projects.filter((p) => p !== project).map((p) => (
              <li key={p.id}><Link href={projectPath(p)}>{p.name}</Link> <span>{p.tagline}</span></li>
            ))}
          </ul>
          <Link className="btn is-solid" href={projectPath(next)}>Next stop: {next.name}</Link>
        </nav>
      </main>
    </div>
  );
}
