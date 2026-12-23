"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { VISION_LIST, VISION_SCENES } from "@/lib/vision-2027";

function Photo({ src, alt, unoptimized = false, position }: { src: string; alt: string; unoptimized?: boolean; position?: string }) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes="(max-width: 760px) 90vw, 30vw"
      unoptimized={unoptimized}
      draggable={false}
      style={{ objectFit: "cover", objectPosition: position ?? "center" }}
    />
  );
}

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

        {VISION_SCENES.map((s) => {
          const isFlipped = !!flipped[s.id];
          const style = narrow
            ? undefined
            : ({
                left: `${s.board.left}%`,
                top: `${s.board.top}%`,
                width: `${s.board.width}%`,
                zIndex: order[s.id] ?? 2,
              } as CSSProperties);
          return (
            <motion.div
              key={s.id}
              className="vb-card"
              style={{ ...style, rotate: s.board.rotate }}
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
                  <div className="vb-photo" style={{ aspectRatio: s.image.ratio }}>
                    <Photo src={s.image.src} alt={s.image.alt} unoptimized={s.image.unoptimized} position={s.image.position} />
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
            {VISION_LIST.map((t) => (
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
          <a href="#story">Read the story ↓</a>
          <Link href="/bucket-list" className="vb-action-bucket">
            Bucket list →
          </Link>
          <Link href="/">srujanchidarla.com</Link>
        </div>
      </div>
    </div>
  );
}
