import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { projects } from "@/lib/data/projects";
import { writeups } from "@/lib/data/writeups";
import { NAME, PERSON_ID, SITE, ld, projectPath, shot } from "@/lib/site";
import { Place } from "@/components/ride/Place";
import type { PlayableId } from "@/lib/ride";
import "@/components/ride/ride.css";
import "./project.css";

type Props = { params: Promise<{ id: string }> };

/** Every project is known at build time, so any other address is a 404. */
export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ id }) => ({ id }));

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
      <header className="route">
        <Link href="/">{NAME}</Link>
        <a href="/resume.pdf" target="_blank" rel="noopener noreferrer">Résumé</a>
      </header>
      <Place stop={project.id as PlayableId} face={(style) => (
        <Image className="pp-shot" style={style} src={image.url} width={image.width} height={image.height} alt={writeup.screenshot} sizes="60vw" priority />
      )} />
      <main>
        <article>
          <h1>{project.name}</h1>
          <p className="pp-tag">{project.tagline.replace(" — ", ": ")}</p>
          <p className="row">
            {project.live && <a className="go" style={{ marginTop: 0 }} href={project.live} target="_blank" rel="noopener noreferrer">Open the app</a>}
            <a href={project.github} target="_blank" rel="noopener noreferrer">Source</a>
            <Link href={`/#${project.id}`}>See it on the road</Link>
          </p>
          <p className="pp-lede">{project.description}</p>
          {writeup.sections.map((s) => (
            <section key={s.heading}>
              <h2>{s.heading}</h2>
              {s.body.map((p) => <p key={p}>{p}</p>)}
            </section>
          ))}
          <section>
            <h2>In short</h2>
            <ul>{project.metrics.map((m) => <li key={m}>{m}</li>)}</ul>
          </section>
          <section>
            <h2>Built with</h2>
            <p>{project.stack.join(", ")}. {project.role}.</p>
          </section>
        </article>
        <nav className="pp-next" aria-label="Projects">
          <h2>More projects</h2>
          <ul>
            {projects.filter((p) => p !== project).map((p) => (
              <li key={p.id}><Link href={projectPath(p)}>{p.name}</Link> <span>{p.tagline.replace(" — ", ": ")}</span></li>
            ))}
          </ul>
          <Link className="go" href={projectPath(next)}>Next: {next.name}</Link>
        </nav>
      </main>
    </div>
  );
}
