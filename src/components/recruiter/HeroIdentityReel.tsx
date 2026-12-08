"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/components/fx/usePrefersReducedMotion";
import {
  HERO_REEL_CERT_INTERVAL_MS,
  HERO_REEL_INTERVAL_MS,
  HERO_REEL_ITEMS,
  type HeroReelItem,
} from "@/lib/hero-reel";

const SLIDE_HEIGHT = 236;
const SLIDE_HEIGHT_COMPACT = 210;

/** Short labels so the tool name still fits in the 196px dock. */
const SCOPE_ROWS = [
  { dir: "H→S", method: "call", sub: "get-sum", tail: "req" },
  { dir: "S→H", method: "progress", sub: "", tail: "3/5", tone: "note" },
  { dir: "S→H", method: "result", sub: "get-sum", tail: "4 ms" },
  { dir: "S→H", method: "call", sub: "nope", tail: "error", tone: "err" },
] as const;

/** A miniature mcp-scope timeline: rows arrive one by one, like the real UI. */
function MiniScope() {
  return (
    <span className="mini-scope">
      <span className="mini-scope__bar">
        <b>
          mcp<i>·</i>scope
        </b>
        <em>live</em>
      </span>
      {SCOPE_ROWS.map((row, i) => (
        <span
          key={i}
          className={`mini-scope__row${"tone" in row ? ` is-${row.tone}` : ""}`}
          style={{ ["--row" as string]: i }}
        >
          <span className={row.dir === "H→S" ? "mini-scope__in" : "mini-scope__out"}>{row.dir}</span>
          <span className="mini-scope__m">
            {row.method}
            {row.sub ? <small> · {row.sub}</small> : null}
          </span>
          <span className="mini-scope__t">{row.tail}</span>
        </span>
      ))}
    </span>
  );
}

function ReelCard({ item, certIndex }: { item: HeroReelItem; certIndex: number }) {
  if (item.kind === "text") {
    return (
      <div className="hero__reel-text">
        <p className="hero__reel-lead">{item.lead}</p>
        <p className="hero__reel-line">
          I train most days
          <br />
          and ship the rest.
        </p>
      </div>
    );
  }

  if (item.kind === "tool") {
    return (
      <div className="hero__reel-card">
        <span className="hero__reel-media hero__reel-media--scope" aria-hidden="true">
          <MiniScope />
        </span>
        <span className="hero__reel-meta">
          <span className="hero__reel-eyebrow">{item.eyebrow}</span>
          <strong className="hero__reel-mono">{item.title}</strong>
          <span className="hero__reel-blurb">{item.blurb}</span>
        </span>
      </div>
    );
  }

  const gallery = item.images?.length ? item.images : [item.image];
  const image = item.image;

  return (
    <div className="hero__reel-card">
      <span className={`hero__reel-media${item.mediaClass ? ` ${item.mediaClass}` : ""}`}>
        {item.images?.length ? (
          // All certificates stay mounted (and loaded); only the active one is visible.
          gallery.map((src, i) => (
            <motion.span
              key={src}
              className="hero__reel-cert"
              initial={false}
              // Outgoing leaves fast, incoming waits for it, so two documents never overlap.
              animate={
                i === certIndex % gallery.length
                  ? { opacity: 1, y: 0, transition: { duration: 0.4, delay: 0.16, ease: [0.22, 1, 0.36, 1] } }
                  : { opacity: 0, y: -8, transition: { duration: 0.16, ease: "easeIn" } }
              }
            >
              <Image
                src={src}
                alt=""
                fill
                sizes="220px"
                loading="eager"
                className="hero__reel-img"
                style={{ objectPosition: item.objectPosition }}
              />
            </motion.span>
          ))
        ) : (
          <Image
            src={image}
            alt=""
            fill
            sizes="220px"
            loading="eager"
            className="hero__reel-img"
            style={
              item.mediaClass?.includes("logo")
                ? undefined
                : { objectPosition: item.objectPosition }
            }
          />
        )}
      </span>
      <span className="hero__reel-meta">
        <span className="hero__reel-eyebrow">{item.eyebrow}</span>
        <strong>{item.title}</strong>
        {item.blurb ? <span className="hero__reel-blurb">{item.blurb}</span> : null}
      </span>
    </div>
  );
}

export default function HeroIdentityReel({ compact = false }: { compact?: boolean }) {
  const reduceMotion = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [certIndex, setCertIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const slideHeight = compact ? SLIDE_HEIGHT_COMPACT : SLIDE_HEIGHT;
  const active = HERO_REEL_ITEMS[index] ?? HERO_REEL_ITEMS[0];
  const sportsGallery =
    active.kind === "media" && active.images?.length ? active.images : null;

  useEffect(() => {
    if (reduceMotion || paused) return;

    if (sportsGallery) {
      const id = window.setTimeout(() => {
        if (certIndex + 1 < sportsGallery.length) {
          setCertIndex(certIndex + 1);
          return;
        }
        setCertIndex(0);
        setIndex((current) => (current + 1) % HERO_REEL_ITEMS.length);
      }, HERO_REEL_CERT_INTERVAL_MS);
      return () => window.clearTimeout(id);
    }

    const id = window.setTimeout(() => {
      setIndex((current) => {
        const next = (current + 1) % HERO_REEL_ITEMS.length;
        const nextItem = HERO_REEL_ITEMS[next];
        if (nextItem?.kind === "media" && nextItem.images?.length) setCertIndex(0);
        return next;
      });
    }, HERO_REEL_INTERVAL_MS);
    return () => window.clearTimeout(id);
  }, [certIndex, index, paused, reduceMotion, sportsGallery]);

  return (
    <div
      className={`hero__reel${compact ? " hero__reel--compact" : ""}${paused ? " is-paused" : ""}`}
      style={{ ["--hero-reel-slide" as string]: `${slideHeight}px` }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      <div className="hero__reel-viewport" aria-live="polite">
        {reduceMotion ? (
          <div className="hero__reel-slide is-static">
            <a href={active.href} className="hero__reel-link" aria-label={`Open ${active.label}`}>
              <ReelCard item={active} certIndex={0} />
            </a>
          </div>
        ) : (
          <motion.div
            className="hero__reel-track"
            animate={{ y: -index * slideHeight }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            {HERO_REEL_ITEMS.map((item) => (
              <div key={item.id} className="hero__reel-slide">
                <a
                  href={item.href}
                  className="hero__reel-link"
                  aria-label={`Open ${item.label}`}
                  tabIndex={item.id === active.id ? 0 : -1}
                >
                  <ReelCard
                    item={item}
                    certIndex={item.id === "sports" ? certIndex : 0}
                  />
                </a>
              </div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
