import { PortfolioProjects } from "@/components/home/PortfolioProjects";
import { Experience } from "@/components/home/Experience";
import { Github } from "@/components/home/Github";
import { Tools } from "@/components/home/Tools";
import { MediaShelf } from "@/components/home/MediaShelf";
import { Recognition } from "@/components/home/PortfolioSections";
import { Hero } from "@/components/home/Hero";
import "./matchday.css";

export const metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <main
      id="main"
      className="mx-auto mt-5 w-full max-w-3xl px-4 md:px-6 lg:px-0"
    >
      <Hero />
      <div id="work" className="mt-10">
        <PortfolioProjects featured />
      </div>
      <div id="about">
        <Experience />
      </div>
      <Recognition />
      <Tools />
      <Github />
      <div id="play">
        <MediaShelf />
      </div>
    </main>
  );
}
