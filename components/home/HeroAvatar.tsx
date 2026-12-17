"use client";

import { useEffect, useRef, useState } from "react";

import Image from "next/image";

import { Volume2, VolumeX, Zap } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { useSound } from "@/context/SoundContext";
import { CircleZap } from "@/svgs/essentials/CircleZap";

import { MobileNames } from "../common/sigils/GlyphScroll";
import { AvatarHair } from "./AvatarHair";
import { RonaldoFilm } from "./RonaldoFilm";
import { TouchlineSeven } from "./TouchlineSeven";
import { Reveal } from "../common/Reveal";
import { AvailableBadge } from "./AvailableBadge";

const AVATAR = "/assets/sam-airpods-madrid.webp";
const CREST = "/assets/real-madrid.png";

export const HeroAvatar = () => {
  const [image, setImage] = useState(AVATAR);
  const [glitch, setGlitch] = useState(false);

  const { soundEnabled, setSoundEnabled } = useSound();

  const filmRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    return () => timersRef.current.forEach(clearTimeout);
  }, []);

  const handleClick = () => {
    if (glitch) return;

    setGlitch(true);

    if (soundEnabled && audioRef.current) {
      audioRef.current.currentTime = 0;
      void audioRef.current.play().catch(() => {});
    }

    timersRef.current = [
      setTimeout(() => {
        setImage((prev) => (prev === AVATAR ? CREST : AVATAR));
      }, 120),
      setTimeout(() => {
        setGlitch(false);
      }, 350),
    ];
  };

  const handleSoundControl = () => {
    const next = !soundEnabled;

    setSoundEnabled(next);

    if (!next) {
      document.querySelectorAll("audio").forEach((audio) => {
        audio.pause();
        audio.currentTime = 0;
      });
    }
  };

  // Shared avatar image and glitch effect
  const AvatarImage = (
    <div className="relative size-full overflow-hidden rounded-full shadow-xl ring-4 ring-white sm:ring-5 dark:ring-black">
      <Image
        src={image}
        alt={image === AVATAR ? "Samuel wearing AirPods and a Real Madrid jersey" : "Real Madrid crest"}
        fill
        sizes="140px"
        className={image === CREST ? "rounded-full bg-white object-contain p-3" : "rounded-full object-cover"}
      />

      {image === AVATAR && <AvatarHair />}

      <AnimatePresence>
        {glitch && (
          <>
            <motion.div
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-full mix-blend-screen"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.8, x: [-6, 6, -3, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Image
                src={image}
                alt=""
                fill
                sizes="140px"
                className="object-cover"
              />
            </motion.div>

            <motion.div
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-full mix-blend-screen"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.8, x: [6, -6, 3, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Image
                src={image}
                alt=""
                fill
                sizes="140px"
                className="object-cover"
              />
            </motion.div>

            <motion.div
              className="pointer-events-none absolute inset-0 rounded-full border-2 border-white"
              initial={{ opacity: 0 }}
              animate={{
                opacity: [0, 1, 0],
                rotate: [0, 1, -1, 0],
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            />
          </>
        )}
      </AnimatePresence>
    </div>
  );

  // Avatar switch button
  const AvatarButton = (
    <button
      type="button"
      onClick={handleClick}
      disabled={glitch}
      aria-label={image === AVATAR ? "Show Real Madrid crest" : "Show Samuel’s avatar"}
      className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-black shadow-md ring ring-neutral-700 transition hover:scale-110 disabled:opacity-60 md:size-8 dark:bg-black dark:text-white"
    >
      {image === AVATAR ? (
        <Zap className="hover:text-accent-foreground size-4 text-neutral-500 transition-colors" />
      ) : (
        <CircleZap className="hover:text-accent-foreground size-4 text-neutral-500 transition-colors" />
      )}
    </button>
  );

  // Sound toggle button
  const SoundButton = (
    <button
      type="button"
      aria-label={soundEnabled ? "Disable sound" : "Enable sound"}
      aria-pressed={soundEnabled}
      onClick={handleSoundControl}
      className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-black shadow-md ring ring-neutral-700 transition hover:scale-110 md:size-8 dark:bg-black dark:text-white"
    >
      {soundEnabled ? (
        <Volume2 className="hover:text-accent-foreground size-4 text-neutral-500 transition-colors" />
      ) : (
        <VolumeX className="hover:text-accent-foreground size-4 text-neutral-500 transition-colors" />
      )}
    </button>
  );

  return (
    <div className="profile-hero relative z-10">
      <Reveal>
        <div className="profile-film relative z-0 mx-auto my-5 h-[clamp(10.5rem,48vw,16rem)] w-full max-w-3xl overflow-hidden rounded-2xl shadow-xl sm:h-72 md:h-80">
          <RonaldoFilm video={filmRef} />
        </div>
      </Reveal>

      <TouchlineSeven video={filmRef} />
      {/* Mobile: avatar overlaps GIF, buttons on either side */}
      <div className="relative z-10 -mt-18 flex flex-col items-center md:hidden">
        <MobileNames />
        <div className="flex items-center justify-center gap-3">
          {AvatarButton}

          <div className="size-32 shrink-0 max-[349px]:size-28 sm:size-35">
            <Reveal delay={0.2} className="size-full">
              {AvatarImage}
            </Reveal>
          </div>

          {SoundButton}
        </div>

        {/* Availability below avatar */}
        <Reveal delay={0.3}>
          <div className="mx-auto mt-5 w-fit">
            <AvailableBadge />
          </div>
        </Reveal>
      </div>

      {/* Tablet and desktop: avatar positioning remains fixed */}
      <div className="profile-desktop absolute -bottom-15 left-10 z-10 hidden size-35 md:block">
        <Reveal delay={0.2} className="size-full">
          {AvatarImage}
        </Reveal>

        <Reveal delay={0.23}>
          <div className="absolute -right-13 bottom-0 z-20 -translate-y-1/2">
            {AvatarButton}
          </div>
        </Reveal>

        <Reveal delay={0.26}>
          <div className="profile-sound absolute -right-25 bottom-0 z-20 -translate-y-1/2">
            {SoundButton}
          </div>
        </Reveal>
      </div>

      {/* Desktop availability badge */}
      <Reveal delay={0.1}>
        <div className="profile-availability absolute right-0 hidden items-center gap-5 md:flex">
          <AvailableBadge />
        </div>
      </Reveal>

      {/* Glitch sound */}
      <audio ref={audioRef} src="/assets/glitch.wav" preload="none" />
    </div>
  );
};
