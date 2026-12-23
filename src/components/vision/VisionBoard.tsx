"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";

type Scene = {
  id: string;
  label: string;
  caption: string;
  back: string;
  /** Paper colour of the torn label */
  tone: "pink" | "yellow" | "blue" | "green" | "red" | "purple";
  /** Position and size on the 3:2 board, in percent of its width/height */
  left: number;
  top: number;
  width: number;
  rotate: number;
  media: ReactNode;
  /** Photo aspect ratio, width / height */
  ratio: string;
};

function Photo({ src, alt, gif = false, position }: { src: string; alt: string; gif?: boolean; position?: string }) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes="(max-width: 760px) 90vw, 30vw"
      unoptimized={gif}
      draggable={false}
      style={{ objectFit: "cover", objectPosition: position ?? "center" }}
    />
  );
}

const SCENES: Scene[] = [
  {
    id: "day-one",
    label: "Day One",
    caption: "Full-time software engineer",
    back: "Badge on, laptop open, my first PR shipped to production, on a team that builds real things.",
    tone: "yellow",
    left: 3.5,
    top: 6,
    width: 17,
    rotate: -4,
    ratio: "4 / 5",
    media: <Photo src="/images/IMG_5502.jpg" alt="Srujan coding on a laptop in a café" position="center 30%" />,
  },
  {
    id: "badminton",
    label: "Badminton",
    caption: "Bronze → gold",
    back: "Third place last time, with a medal to prove it. In 2027 I'm back on court every week, chasing the top step.",
    tone: "red",
    left: 81,
    top: 6.5,
    width: 16,
    rotate: 4,
    ratio: "4 / 5",
    media: <Photo src="/images/vision/badminton-bronze.jpg" alt="Srujan and his doubles partner wearing third-place badminton medals" position="center 20%" />,
  },
  {
    id: "mcp-scope",
    label: "mcp-scope",
    caption: "First outside contributor",
    back: "Someone I've never met opens a pull request and I merge it. Open source that other engineers actually use.",
    tone: "blue",
    left: 20,
    top: 37,
    width: 26,
    rotate: 2,
    ratio: "16 / 9",
    media: <Photo src="/open-source/mcp-scope-demo.gif" alt="mcp-scope showing a live timeline of MCP tool calls" gif />,
  },
  {
    id: "algochronicle",
    label: "AlgoChronicle",
    caption: "10,000 learners",
    back: "A free DSA platform on web, Android and iOS that helps 10,000 people walk into interviews ready.",
    tone: "green",
    left: 48,
    top: 36,
    width: 22,
    rotate: -3,
    ratio: "16 / 10",
    media: <Photo src="/project-pages/algochronicle-today.jpg" alt="AlgoChronicle's daily practice screen" position="top" />,
  },
  {
    id: "trek",
    label: "Trek more",
    caption: "More trails, more summits",
    back: "Weekends on the trail: new peaks, early starts, and the view from the top that makes every climb worth it.",
    tone: "green",
    left: 3,
    top: 52,
    width: 15,
    rotate: 3,
    ratio: "3 / 4",
    media: <Photo src="/images/vision/trek-summit.jpg" alt="Srujan with arms wide on top of a rock pinnacle above a forested valley" position="center 30%" />,
  },
  {
    id: "study-build",
    label: "Study & build",
    caption: "Tools, sites, apps",
    back: "Keep learning every week and keep shipping: developer tools, websites and apps that people actually open.",
    tone: "yellow",
    left: 20,
    top: 68,
    width: 15,
    rotate: -3,
    ratio: "1 / 1",
    media: <Photo src="/images/hero.jpg" alt="Srujan working on a laptop with a coffee" position="center 35%" />,
  },
  {
    id: "explore",
    label: "Explore the USA",
    caption: "New states, new maps",
    back: "More road trips, lakes and national parks, a new city to call home, and Local Guide Level 10 along the way.",
    tone: "pink",
    left: 60,
    top: 64,
    width: 14,
    rotate: 3,
    ratio: "3 / 4",
    media: <Photo src="/images/vision/explore-lake.jpg" alt="Srujan sitting on a rock beside a mountain lake under low clouds" position="center 60%" />,
  },
  {
    id: "fitness",
    label: "Fitness",
    caption: "Calisthenics, every week",
    back: "Strength I build with my own bodyweight: pull-ups, dips and the discipline that carries into the code.",
    tone: "purple",
    left: 80,
    top: 45,
    width: 14,
    rotate: -4,
    ratio: "4 / 5",
    media: <Photo src="/media/gym-mindset.jpg" alt="Srujan sitting in a gym under a quote about climbing walls" position="center 40%" />,
  },
];

const DIGITS = [
  { d: "2", tone: "ink", rot: -6 },
  { d: "0", tone: "red", rot: 4 },
  { d: "2", tone: "yellow", rot: -3 },
  { d: "7", tone: "blue", rot: 6 },
] as const;

function useNarrow() {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 760px)");
    const update = () => setNarrow(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return narrow;
}

export default function VisionBoard() {
  const boardRef = useRef<HTMLDivElement>(null);
  const narrow = useNarrow();
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  const [order, setOrder] = useState<Record<string, number>>({});
  const [top, setTop] = useState(10);
  const [layoutKey, setLayoutKey] = useState(0);

  const flip = (id: string) => setFlipped((f) => ({ ...f, [id]: !f[id] }));
  const raise = (id: string) => {
    setTop((t) => t + 1);
    setOrder((o) => ({ ...o, [id]: top + 1 }));
  };
  const onKey = (id: string) => (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      flip(id);
    }
  };

  return (
    <div className="vb-shell">
      <div className="vb-board" ref={boardRef} key={layoutKey}>
        <div className="vb-grain" aria-hidden />

        <h1 className="vb-title" aria-label="2027">
          {DIGITS.map((g, i) => (
            <span key={i} className={`vb-digit vb-digit--${g.tone}`} style={{ "--r": `${g.rot}deg` } as CSSProperties} aria-hidden>
              {g.d}
            </span>
          ))}
        </h1>
        <p className="vb-motto">
          <span>Ship it.</span> <span>Then ship the next one.</span>
        </p>

        {SCENES.map((s) => {
          const isFlipped = !!flipped[s.id];
          const style = narrow
            ? undefined
            : ({
                left: `${s.left}%`,
                top: `${s.top}%`,
                width: `${s.width}%`,
                zIndex: order[s.id] ?? 2,
              } as CSSProperties);
          return (
            <motion.div
              key={s.id}
              className="vb-card"
              style={{ ...style, rotate: s.rotate }}
              drag={!narrow}
              dragConstraints={boardRef}
              dragElastic={0.08}
              dragMomentum={false}
              onDragStart={() => raise(s.id)}
              whileDrag={{ scale: 1.05, rotate: 0, cursor: "grabbing" }}
              onTap={() => flip(s.id)}
              onKeyDown={onKey(s.id)}
              role="button"
              tabIndex={0}
              aria-pressed={isFlipped}
              aria-label={`${s.label}: ${s.caption}. ${isFlipped ? s.back : "Press to read more."}`}
            >
              <div className={`vb-flip${isFlipped ? " is-flipped" : ""}`}>
                <div className="vb-face vb-front">
                  <div className="vb-photo" style={{ aspectRatio: s.ratio }}>
                    {s.media}
                  </div>
                  <span className={`vb-label vb-tone--${s.tone}`}>{s.label}</span>
                  <p className="vb-caption">{s.caption}</p>
                </div>
                <div className={`vb-face vb-back vb-tone--${s.tone}`} aria-hidden={!isFlipped}>
                  <span className="vb-back-label">{s.label}</span>
                  <p>{s.back}</p>
                </div>
              </div>
              <span className="vb-tape" aria-hidden />
            </motion.div>
          );
        })}

        <motion.div
          className="vb-note"
          style={narrow ? { rotate: -2 } : { rotate: -2, zIndex: order.note ?? 2 }}
          drag={!narrow}
          dragConstraints={boardRef}
          dragElastic={0.08}
          dragMomentum={false}
          onDragStart={() => raise("note")}
          whileDrag={{ scale: 1.05, rotate: 0, cursor: "grabbing" }}
        >
          <p className="vb-note-title">2027 list</p>
          <ul>
            {["Offer letter signed", "First outside PR merged", "10,000 learners", "Badminton gold", "New summits", "New states"].map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </motion.div>

        <span className="vb-sticker" aria-hidden>
          Srujan · 2027
        </span>
      </div>

      <div className="vb-toolbar">
        <p>{narrow ? "Tap a card to flip it." : "Drag cards to rearrange · click one to flip it."}</p>
        <div className="vb-actions">
          <button
            type="button"
            onClick={() => {
              setFlipped({});
              setOrder({});
              setLayoutKey((k) => k + 1);
            }}
          >
            Reset board
          </button>
          <Link href="/">srujanchidarla.com</Link>
        </div>
      </div>
    </div>
  );
}
