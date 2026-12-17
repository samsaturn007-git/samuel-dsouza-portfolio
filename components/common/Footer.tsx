import { AnalyticsPill } from "@/components/analytics/AnalyticsPill";
import { GlassLink } from "@/components/common/GlassLink";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import Link from "next/link";

import { ArrowUpRight } from "lucide-react";

import { footerLinks } from "@/config/common";
import { CurrentYear } from "@/config/CurrentYear";
import { heroConfig } from "@/config/hero";

import { Horse } from "./ranch/Horse";
import { Coffee } from "./Coffee";
import { Container } from "./Container";

const Footer = () => {
  const { socialLinks: socials, name } = heroConfig;

  return (
    <footer className="portfolio-footer border-t border-neutral-200 pb-24 dark:border-neutral-800">
      <Container className="px-5 pt-16 pb-8 sm:pt-24">
        <div className="contact-composition">
          <Horse />
          <div className="contact-copy">
            <p className="mb-5 font-mono text-xs tracking-[0.2em] text-neutral-500 uppercase">
              Have a project in mind?
            </p>

            <GlassButton asChild size="xl" tint={0.35} pull={false} className="horse-cta" icon={<ArrowUpRight aria-hidden="true" />}>
              <Link href="/contact">Let’s talk</Link>
            </GlassButton>

          </div>
        </div>

        <div className="my-12 h-px bg-neutral-800 sm:my-16" />

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="mb-4 font-mono text-xs tracking-widest text-neutral-500 uppercase">
              Explore
            </p>

            <nav className="flex flex-wrap gap-x-5 gap-y-3">
              {footerLinks.map((link) => (
                <GlassLink key={link.name}
                  href={link.href}
                  className="text-sm text-neutral-500 transition-colors hover:text-black dark:hover:text-white"
                >
                  {link.name}
                </GlassLink>
              ))}
            </nav>
          </div>

          <div className="sm:justify-self-end">
            <p className="mb-4 font-mono text-xs tracking-widest text-neutral-500 uppercase">
              Elsewhere
            </p>

            <div className="grid grid-cols-5 items-center gap-4">
              {socials.map(({ id, name, icon: Icon, value }) => (
                <a
                  key={id}
                  href={value}
                  target={value.startsWith("mailto:") ? undefined : "_blank"}
                  rel={
                    value.startsWith("mailto:")
                      ? undefined
                      : "noopener noreferrer"
                  }
                  aria-label={name}
                  title={name}
                  className="w-fit rounded-md border border-neutral-700/60 bg-white p-1 text-neutral-500 transition-colors hover:text-black dark:bg-black/50 dark:hover:text-white"
                >
                  <Icon className="size-6" />
                </a>
              ))}
              <Coffee className="size-8" />
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-1 border-t border-neutral-800 pt-6 text-sm text-muted-foreground sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-3">
          <span>
            © <CurrentYear /> {name}. All rights reserved.
          </span>
          <AnalyticsPill />
          <span>Designed &amp; built with intention.</span>
        </div>
      </Container>
    </footer>
  );
};

export { Footer };
