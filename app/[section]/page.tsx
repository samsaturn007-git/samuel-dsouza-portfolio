import Image from "next/image";
import { GlassLink } from "@/components/common/GlassLink";
import { notFound } from "next/navigation";
import { Heading } from "@/components/common/Heading";
import { PortfolioProjects } from "@/components/home/PortfolioProjects";
import "./../matchday.css";
import { Experience } from "@/components/home/Experience";
import { Tools } from "@/components/home/Tools";
import Insights from "@/components/home/InsightCard";
import {
  Journal,
  Recognition,
  Sponsors,
} from "@/components/home/PortfolioSections";
import { profile } from "@/lib/portfolio";
import { MediaShelf } from "@/components/home/MediaShelf";
import { AfterHours } from "@/components/after-hours";
import { ContactForm } from "@/components/contact-form";

import { sections } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const alternates = { canonical: "/" + section };
  if (section === "projects") {
    const description =
      "Explore Samuel Dsouza’s Mac apps, developer tools and data projects, with releases, demos, case studies and source code.";
    return {
      alternates,
      title: "Projects",
      description,
      openGraph: { title: "Projects · Samuel Dsouza", description },
    };
  }
  return { alternates };
}

export function generateStaticParams() {
  return sections.map((section) => ({ section }));
}
export default async function Page({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  let content;
  switch (section) {
    case "analytics":
      content = (
        <>
          <Heading as="h1">Site analytics</Heading>
          <Insights />
        </>
      );
      break;
    case "projects":
      content = (
        <>
          <PortfolioProjects />
        </>
      );
      break;
    case "resume":
      content = (
        <>
          <div className="resume-toolbar">
            <Heading as="h1">{profile.name} · Résumé</Heading>
            <GlassLink
              href="/Samuel_Dsouza_Resume.pdf"
              target="_blank"
              rel="noopener"
            >
              Open PDF ↗
            </GlassLink>
          </div>
          <a className="resume-preview" href="/Samuel_Dsouza_Resume.pdf" target="_blank" rel="noopener">
            <Image src="/assets/resume-preview.webp" width={1344} height={1900} unoptimized
              alt="Open Samuel Dsouza’s résumé as a full-size PDF" />
          </a>
          <iframe
            className="resume-viewer"
            loading="lazy"
            src="/Samuel_Dsouza_Resume.pdf#view=FitH"
            title="Samuel Dsouza’s résumé"
          />
        </>
      );
      break;
    case "work":
      content = <Experience />;
      break;
    case "gears":
      content = <Tools />;
      break;
    case "setup":
      content = <Tools />;
      break;
    case "contact":
      content = (
        <>
          <Heading as="h1">Contact</Heading>
          <p className="my-3 text-muted-foreground">
            Have something in mind? Let’s talk.
          </p>
          <ContactForm />
        </>
      );
      break;
    case "blog":
      content = <Journal />;
      break;
    case "sponsor":
      content = <Sponsors />;
      break;
    case "testimonials":
      content = <Recognition />;
      break;
    case "music":
    case "books":
    case "movies":
    case "games":
      content = <MediaShelf key={section} initial={section} standalone />;
      break;
    case "side-quests":
      content = (
        <>
          <Heading as="h1">After hours</Heading>
          <div className="prototype-frame my-6">
            <AfterHours />
          </div>
        </>
      );
      break;
    default:
      notFound();
  }
  return (
    <main
      id="main"
      className="mx-auto min-h-[55vh] w-full max-w-3xl px-4 py-8 md:px-6 lg:px-0"
    >
      {content}
    </main>
  );
}
