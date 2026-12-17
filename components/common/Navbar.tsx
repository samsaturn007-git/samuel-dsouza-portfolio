"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

import { usePathname } from "next/navigation";
import Link from "next/link";

import type { MotionValue } from "motion/react";
import {
  motion,
  useReducedMotion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";

import { GlassLayer } from "../liquid-glass/glass-layer";
import { navItems } from "@/config/common";

import { ThemeToggleButton } from "./ThemeToggle";

const springConfig = {
  mass: 0.2,
  stiffness: 300,
  damping: 22,
};

type DockItemProps = {
  mouseX: MotionValue<number>;
  children: ReactNode;
  href?: string;
  label: string;
};

const DockItem = ({ mouseX, children, href, label }: DockItemProps) => {
  const pathname = usePathname();
  const active =
    pathname === href ||
    (href === "/projects" && pathname.startsWith("/work/"));
  const reduced = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const distance = useTransform(mouseX, (x) => {
    const bounds = ref.current?.getBoundingClientRect();

    if (!bounds || !Number.isFinite(x)) return 999;

    return Math.abs(x - (bounds.left + bounds.width / 2));
  });

  const scale = useTransform(distance, [0, 40, 80, 120], [1.5, 1.3, 1.1, 1]);

  const width = useTransform(distance, [0, 40, 80, 120], [52, 46, 42, 40]);

  const springScale = useSpring(scale, springConfig);
  const springWidth = useSpring(width, springConfig);

  const itemClassName =
    "group flex size-10 shrink-0 items-center justify-center rounded-2xl bg-white text-neutral-500 shadow-[inset_1px_1px_4px_rgba(0,0,0,0.1)] ring ring-neutral-200 transition-colors duration-200 hover:text-orange-500 hover:ring-orange-400 dark:bg-neutral-700 dark:text-neutral-300 dark:ring-neutral-700 dark:hover:text-indigo-400 dark:hover:ring-indigo-400";

  return (
    <motion.div
      ref={ref}
      style={{ width: springWidth }}
      className="dock-slot relative flex h-10 shrink-0 items-center justify-center"
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
    >
      <motion.div
        style={{
          scale: springScale,
          transformOrigin: "bottom center",
        }}
        className="flex size-10 shrink-0 items-center justify-center"
      >
        {href ? (
          <Link
            href={href}
            aria-label={label}
            aria-current={
              active ? (pathname === href ? "page" : "location") : undefined
            }
            target={href.startsWith("http") ? "_blank" : undefined}
            rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
            className={itemClassName}
          >
            {active && (
              <motion.span
                className="dock-marker"
                aria-hidden
                layoutId={reduced ? undefined : "active-page"}
                transition={{ type: "spring", stiffness: 410, damping: 34 }}
              />
            )}
            {children}
          </Link>
        ) : (
          <div className={itemClassName}>{children}</div>
        )}
      </motion.div>

      {isHovered && (
        <motion.span
          initial={{ opacity: 0, y: 5, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.18 }}
          className="pointer-events-none absolute bottom-full left-1/2 z-100 mb-7 -translate-x-1/2 rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-medium whitespace-nowrap text-white shadow-lg after:absolute after:top-full after:left-1/2 after:-translate-x-1/2 after:border-[5px] after:border-transparent after:border-t-neutral-900 dark:bg-white dark:text-neutral-900 dark:after:border-t-white"
        >
          {label}
        </motion.span>
      )}
    </motion.div>
  );
};

const Navbar = () => {
  const [compact, setCompact] = useState(false);
  const reduced = useReducedMotion();
  const pathname = usePathname();
  useEffect(() => {
    setCompact(false);
    if (reduced || matchMedia("(pointer: coarse)").matches) return;
    let anchor = window.scrollY;
    const update = () => {
      const y = Math.max(0, window.scrollY);
      if (y > 80 && Math.abs(y - anchor) < 32) return;
      setCompact(y > 80 && y > anchor);
      anchor = y;
    };
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [pathname, reduced]);
  const mouseX = useMotionValue(Number.POSITIVE_INFINITY);

  return (
    <motion.nav
      onPointerMove={(event) => {
        if (
          event.pointerType === "mouse" &&
          !matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          mouseX.set(event.clientX);
      }}
      onMouseLeave={() => mouseX.set(Number.POSITIVE_INFINITY)}
      data-compact={compact}
      onFocusCapture={() => setCompact(false)}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setCompact(false);
      }}
      data-glass-host=""
      aria-label="Main navigation"
      className="portfolio-dock fixed bottom-4 left-1/2 z-999 flex h-14 w-max -translate-x-1/2 scale-85 items-center gap-3 rounded-3xl bg-white p-2 text-neutral-900 shadow-sm ring ring-neutral-200 md:bottom-8 md:scale-100 dark:bg-neutral-800 dark:text-neutral-100 dark:ring-neutral-700"
    >
      <GlassLayer tint={0.35} pull={false} swell={false} />
      <div className="dock-links flex items-center gap-3">
        {navItems.map((item) => {
          const Icon = item.icon;

          return (
            <DockItem
              key={item.id}
              mouseX={mouseX}
              href={item.value}
              label={item.name}
            >
              <Icon className="size-6 transition-colors" />
            </DockItem>
          );
        })}
      </div>

      <div className="h-full w-[1.5px] shrink-0 bg-linear-to-b from-transparent via-neutral-300 to-transparent dark:via-neutral-600" />

      <DockItem mouseX={mouseX} label="Toggle theme">
        <ThemeToggleButton variant="circle" start="bottom-center" />
      </DockItem>
    </motion.nav>
  );
};

export { Navbar };
