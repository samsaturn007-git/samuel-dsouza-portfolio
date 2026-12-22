import { GlassLink } from "@/components/common/GlassLink";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ViewTransition } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";
import { ProjectPreview } from "@/components/project-preview";
import { projects } from "@/lib/portfolio";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) return {};
  return {
    alternates: { canonical: `/work/${slug}` },
    title: project.name,
    description: project.summary,
    openGraph: {
      title: `${project.name} · Samuel Dsouza`,
      description: project.summary,
    },
  };
}

export default async function CaseStudy({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex((project) => project.slug === slug);
  const project = projects[index];
  if (!project) notFound();
  const next = projects[(index + 1) % projects.length];

  return (
    <>
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto max-w-3xl px-4 py-10 [&_h1]:my-5 [&_h1]:text-5xl [&_h1]:italic [&_h1]:font-serif [&_h2]:text-2xl [&_h2]:font-serif [&_section]:my-5 [&_p]:my-3 [&_p]:text-muted-foreground [&_.tags]:flex [&_.tags]:gap-3 [&_.next-case]:flex [&_.next-case]:justify-between"
      >
        <GlassLink href="/#work" className="back-link">
          <ArrowLeft size={16} /> Selected work
        </GlassLink>
        <header className="case-heading" data-theme-color={project.theme}>
          <ViewTransition
            name={"project-" + project.theme}
            share="case-zoom"
            default="none"
          >
            <div className="case-art">
              <Image
                src={"/projects/" + project.slug + ".png"}
                alt={project.name + " interface preview"}
                fill
                sizes="(max-width: 768px) 100vw, 736px"
                preload
              />
            </div>
          </ViewTransition>
          <p className="eyebrow mono">
            <span className="section-number">{project.number} /</span>{" "}
            {project.type}
          </p>
          <h1>
            {project.name}
            <span>.</span>
          </h1>
          <p>{project.subtitle}</p>
          <div className="case-meta">
            <span className="mono">
              {project.context}
              {project.year && ` · ${project.year}`}
            </span>
            <div className="tags">
              {project.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
          </div>
        </header>
        <section
          id="demo"
          aria-labelledby="prototype-title"
          className="case-prototype"
        >
          <div className="prototype-caption">
            <div>
              <h2 id="prototype-title">Try the interface</h2>
              <p>{project.interaction}</p>
            </div>
            <span className="mono">
              <span className="signal-dot" /> SAMPLE DATA
            </span>
          </div>
          <div className="prototype-frame">
            <ProjectPreview theme={project.theme} interactive />
          </div>
          <p className="prototype-note">
            Interactive reconstruction of the project for this portfolio.
          </p>
        </section>
        <div className="case-story">
          {[
            ["01", "The challenge", project.challenge],
            ["02", "What I built", project.contribution],
            ["03", "Design choices", project.design],
          ].map(([number, title, copy]) => (
            <section key={number}>
              <span className="mono section-number">{number} /</span>
              <h2>{title}</h2>
              <p>{copy}</p>
            </section>
          ))}
        </div>
        {"live" in project && (
          <a className="button button-secondary case-demo" href={project.live}>
            Open original dashboard <ArrowUpRight size={17} />
          </a>
        )}
        <Link className="next-case" href={`/work/${next.slug}`}>
          <span>
            <span className="mono">NEXT CASE STUDY</span>
            <strong>{next.name}</strong>
          </span>
          <ArrowRight size={30} />
        </Link>
      </main>
    </>
  );
}
