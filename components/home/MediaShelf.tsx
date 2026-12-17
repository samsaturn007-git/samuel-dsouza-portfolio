"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Disc3,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useSwipe } from "../common/useSwipe";
import { Heading } from "../common/Heading";
import shelves from "@/lib/shelves.json";

export type Shelf = keyof typeof shelves;
type Item = {
  title: string;
  subtitle: string;
  image: string;
  url: string;
  detail?: string;
  preview?: string;
};
const names = {
  music: "Music",
  books: "Books",
  movies: "Movies",
  games: "Games",
};
const destinations = {
  music: "Apple Music",
  books: "Open Library",
  movies: "TMDB",
  games: "Steam",
};

function Preview({
  src,
  onPlaying,
}: {
  src: string;
  onPlaying: (value: boolean) => void;
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const seek = useRef<HTMLInputElement>(null);
  const graph = useRef<{
    context: AudioContext;
    analyser: AnalyserNode;
  } | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    const el = audio.current;
    return () => {
      el?.pause();
      void graph.current?.context.close();
    };
  }, []);
  useEffect(() => {
    const analyser = graph.current?.analyser;
    const ctx = canvas.current?.getContext("2d");
    if (!ctx || !analyser || !playing || reduced) return;
    const bins = new Uint8Array(analyser.frequencyBinCount);
    let frame = 0;
    const draw = () => {
      analyser.getByteFrequencyData(bins);
      ctx.clearRect(0, 0, 240, 64);
      ctx.fillStyle = "#d4c6ff";
      for (let i = 0; i < 30; i++) {
        const h = 4 + bins[Math.floor(Math.pow(100, i / 30))] * 0.22;
        ctx.fillRect(i * 8, 32 - h / 2, 5, h);
      }
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [playing, reduced]);
  async function toggle() {
    const el = audio.current;
    if (!el) return;
    if (!el.paused) {
      el.pause();
      return;
    }
    try {
      if (!graph.current && window.AudioContext) {
        const context = new AudioContext();
        const analyser = context.createAnalyser();
        analyser.fftSize = 512;
        context
          .createMediaElementSource(el)
          .connect(analyser)
          .connect(context.destination);
        graph.current = { context, analyser };
      }
      void graph.current?.context.resume();
      await el.play();
    } catch (error) {
      if ((error as Error).name !== "AbortError") setFailed(true);
    }
  }
  function change(value: boolean) {
    setPlaying(value);
    onPlaying(value);
  }
  return (
    <>
      <div className="preview-control">
        <audio
          ref={audio}
          crossOrigin="anonymous"
          preload="none"
          src={src}
          onLoadedMetadata={(e) => {
            if (seek.current)
              seek.current.max = String(e.currentTarget.duration);
          }}
          onTimeUpdate={(e) => {
            if (seek.current)
              seek.current.value = String(e.currentTarget.currentTime);
          }}
          onPlaying={() => change(true)}
          onPause={() => change(false)}
          onEnded={() => change(false)}
          onError={() => {
            change(false);
            setFailed(true);
          }}
        />
        {failed ? (
          <span role="status">Preview unavailable</span>
        ) : (
          <button onClick={toggle}>
            {playing ? <Pause size={16} /> : <Play size={16} />}
            {playing ? "Pause" : "Preview"}
          </button>
        )}
        <canvas
          ref={canvas}
          aria-hidden
          width={240}
          height={64}
          hidden={!playing || !!reduced}
        />
      </div>
      {!failed && (
        <input
          ref={seek}
          type="range"
          aria-label="Preview position in seconds"
          min="0"
          max="30"
          step=".1"
          defaultValue="0"
          onChange={(e) => {
            if (audio.current?.readyState)
              audio.current.currentTime = e.currentTarget.valueAsNumber;
          }}
        />
      )}
    </>
  );
}

function Feature({ item, section }: { item: Item; section: Shelf }) {
  const [active, setActive] = useState(false);
  const interactive = section === "books" || section === "games";
  function focusCover(event: React.PointerEvent<HTMLButtonElement>) {
    if (
      section !== "games" ||
      (event.type === "pointermove" && event.pointerType !== "mouse")
    )
      return;
    const el = event.currentTarget;
    const box = el.getBoundingClientRect();
    el.style.setProperty(
      "--x",
      (100 * (event.clientX - box.left)) / box.width + "%",
    );
    el.style.setProperty(
      "--y",
      (100 * (event.clientY - box.top)) / box.height + "%",
    );
  }
  const art = (
    <Image
      src={item.image}
      alt=""
      fill
      sizes="(max-width:640px) 160px, 235px"
    />
  );
  return (
    <div className="feature" data-active={active}>
      <Image className="wash" src={item.image} alt="" fill sizes="480px" />
      <div className="exhibit">
        {interactive ? (
          <button
            className="object"
            aria-label={
              section === "books" ? "Open book cover" : "Zoom game cover"
            }
            aria-pressed={active}
            onClick={() => setActive(!active)}
            onPointerDown={focusCover}
            onPointerMove={focusCover}
          >
            {section === "books" && (
              <span className="endpaper">
                {item.title}
                <small>{item.subtitle}</small>
              </span>
            )}
            {art}
          </button>
        ) : (
          <div className="object">
            {section === "music" && <div className="record">{art}</div>}
            {art}
          </div>
        )}
      </div>
      <div className="feature-copy">
        <div aria-live="polite">
          <h3>{item.title}</h3>
          <p>{item.subtitle}</p>
        </div>
        {item.detail && <small>{item.detail}</small>}
        {item.preview && <Preview src={item.preview} onPlaying={setActive} />}
        {interactive && (
          <button aria-pressed={active} onClick={() => setActive(!active)}>
            {section === "books"
              ? active
                ? "Close cover"
                : "Open cover"
              : active
                ? "Reset zoom"
                : "Zoom cover"}
          </button>
        )}
        <a href={item.url} target="_blank" rel="noopener noreferrer">
          {destinations[section]} <ArrowUpRight size={15} />
        </a>
      </div>
    </div>
  );
}

export function MediaShelf({
  initial = "music",
  standalone = false,
}: {
  initial?: Shelf;
  standalone?: boolean;
}) {
  const [section, setSection] = useState<Shelf>(initial);
  const [index, setIndex] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const entries: Item[] = shelves[section];
  const swipe = useSwipe(by => select(index + by));
  function select(i: number) {
    const next = (i + entries.length) % entries.length;
    setIndex(next);
    const list = strip.current;
    if (list)
      list.scrollTo({
        left:
          (list.children[next] as HTMLElement).offsetLeft -
          list.clientWidth / 2 +
          34,
        behavior: reduced ? "instant" : "smooth",
      });
  }
  return (
    <section className={"media-shelf collection-" + section}>
      <Heading as={standalone ? "h1" : "h2"} Icon={<Disc3 />}>
        {standalone ? names[section] : "After hours"}
      </Heading>
      <div className="shelf-bar">
        <div>
          {(Object.keys(names) as Shelf[]).map((key) =>
            standalone ? (
              <Link
                key={key}
                href={"/" + key}
                aria-current={section === key ? "page" : undefined}
              >
                {names[key]}
              </Link>
            ) : (
              <button
                key={key}
                aria-pressed={section === key}
                onClick={() => {
                  setSection(key);
                  setIndex(0);
                  strip.current?.scrollTo(0, 0);
                }}
              >
                {names[key]}
              </button>
            ),
          )}
        </div>
        {!standalone && (
          <Link
            aria-label={"Open " + names[section] + " shelf"}
            href={"/" + section}
          >
            <ArrowUpRight size={20} />
          </Link>
        )}
      </div>
      <div className="feature-stage" {...swipe}>
        <Feature
          key={entries[index].image}
          section={section}
          item={entries[index]}
        />
        <div className="paging">
          <button aria-label="Previous item" onClick={() => select(index - 1)}>
            <ChevronLeft />
          </button>
          <span>
            {index + 1} / {entries.length}
          </span>
          <button aria-label="Next item" onClick={() => select(index + 1)}>
            <ChevronRight />
          </button>
        </div>
      </div>
      <div className="jacket-strip" ref={strip}>
        {entries.map(({ title, image }, i) => (
          <button
            key={image}
            aria-label={title}
            title={title}
            aria-pressed={index === i}
            onClick={() => select(i)}
          >
            <Image src={image} alt="" fill sizes="72px" />
          </button>
        ))}
      </div>
    </section>
  );
}
