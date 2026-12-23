"use client";

import { useMemo, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { CalendarDays, Check, CircleDot, Lightbulb, MapPin, ArrowRight, Gauge } from "lucide-react";
import {
  BUCKET_ITEMS,
  NEXT_UP_2027,
  TRIP_BUNDLES,
  type BucketItem,
  type BucketRegion,
  type BucketStatus,
} from "@/lib/bucket-list";
import { BUCKET_PHOTO_CREDITS } from "@/lib/bucket-credits";
import { BucketIconView } from "./icons";

type Filter = "all" | "done" | "next" | "adventure" | "place" | "learn" | "build" | "suggested";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "done", label: "Done" },
  { id: "next", label: "Next up" },
  { id: "adventure", label: "Adventures" },
  { id: "place", label: "Places" },
  { id: "learn", label: "Learn" },
  { id: "build", label: "Build" },
  { id: "suggested", label: "Suggested" },
];

const STATUS_LABEL: Record<BucketStatus, string> = {
  done: "Done",
  progress: "In progress",
  next: "Next up",
  someday: "Someday",
};

const REGIONS: BucketRegion[] = ["Americas", "Europe", "Asia & Pacific", "Africa", "Polar"];

const byId = new Map(BUCKET_ITEMS.map((i) => [i.id, i]));

const STATUS_RANK: Record<BucketStatus, number> = { done: 0, progress: 1, next: 2, someday: 3 };
const EFFORT_RANK = { Easy: 0, Moderate: 1, Hard: 2, Extreme: 3 } as const;
/** Soonest first: status, then effort. Stable for ties, so the data order breaks them. */
const bySoonest = (a: BucketItem, b: BucketItem) =>
  STATUS_RANK[a.status] - STATUS_RANK[b.status] ||
  (a.effort ? EFFORT_RANK[a.effort] : 1) - (b.effort ? EFFORT_RANK[b.effort] : 1);

function matches(item: BucketItem, f: Filter) {
  switch (f) {
    case "all":
      return true;
    case "done":
      return item.status === "done";
    case "next":
      return item.status === "next" || item.status === "progress";
    case "suggested":
      return !!item.suggested;
    default:
      return item.category === f;
  }
}

function Steps({ steps }: { steps: NonNullable<BucketItem["steps"]> }) {
  return (
    <ol className="bl-steps">
      {steps.map((s) => (
        <li key={s.label} className={s.done ? "is-done" : s.now ? "is-now" : undefined}>
          <span className="bl-step-dot" aria-hidden>
            {s.done ? <Check size={11} strokeWidth={3} /> : s.now ? <CircleDot size={11} strokeWidth={3} /> : null}
          </span>
          {s.label}
          {s.now && <em>now</em>}
        </li>
      ))}
    </ol>
  );
}

function Card({ item }: { item: BucketItem }) {
  const credit = item.photo ? BUCKET_PHOTO_CREDITS[item.photo] : undefined;
  return (
    <article id={`bl-${item.id}`} className={`bl-card bl-card--${item.category} bl-card--${item.status}`}>
      <div className={`bl-media${item.photo ? "" : ` bl-media--art bl-art--${item.id}`}`}>
        {item.photo ? (
          <>
            <Image
              src={`/images/bucket/${item.photo}.jpg`}
              alt={item.title}
              fill
              sizes="(max-width: 700px) 92vw, (max-width: 1100px) 46vw, 360px"
              style={{ objectFit: "cover" }}
            />
            {credit && (
              <a className="bl-credit" href={credit.source} target="_blank" rel="noopener noreferrer">
                Photo: {credit.artist} · {credit.license}
              </a>
            )}
          </>
        ) : (
          <BucketIconView name={item.icon} size={56} className="bl-art-icon" />
        )}
        <span className="bl-icon-badge">
          <BucketIconView name={item.icon} size={18} />
        </span>
        {item.status === "done" && (
          <span className="bl-stamp" aria-hidden>
            Done
          </span>
        )}
      </div>

      <div className="bl-body">
        <div className="bl-badges">
          <span className={`bl-badge bl-badge--${item.status}`}>{STATUS_LABEL[item.status]}</span>
          {item.suggested && <span className="bl-badge bl-badge--suggested">Suggested</span>}
          {item.effort && (
            <span className="bl-badge bl-badge--effort">
              <Gauge size={12} aria-hidden />
              {item.effort}
            </span>
          )}
        </div>
        <h3>{item.title}</h3>
        {item.where && (
          <p className="bl-where">
            <MapPin size={14} aria-hidden />
            {item.where}
          </p>
        )}
        <p className="bl-info">{item.info}</p>
        {item.steps && <Steps steps={item.steps} />}
        {item.when && (
          <p className="bl-meta">
            <CalendarDays size={14} aria-hidden />
            {item.when}
          </p>
        )}
        {item.tip && (
          <p className="bl-tip">
            <Lightbulb size={14} aria-hidden />
            {item.tip}
          </p>
        )}
        {item.id === "farmhouse" && (
          <a className="bl-card-link" href="#farmhouse">
            See the plan and 3D model <ArrowRight size={14} aria-hidden />
          </a>
        )}
      </div>
    </article>
  );
}

function Section({
  id,
  eyebrow,
  title,
  intro,
  items,
}: {
  id: string;
  eyebrow: string;
  title: string;
  intro: string;
  items: BucketItem[];
}) {
  if (!items.length) return null;
  return (
    <section id={id} className="bl-section">
      <header className="bl-section-head">
        <p className="bl-eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
        <p>{intro}</p>
      </header>
      <div className="bl-grid">
        {items.map((i) => (
          <Card key={i.id} item={i} />
        ))}
      </div>
    </section>
  );
}

export default function BucketList({ children }: { children?: ReactNode }) {
  const [filter, setFilter] = useState<Filter>("all");

  const stats = useMemo(() => {
    const count = (s: BucketStatus) => BUCKET_ITEMS.filter((i) => i.status === s).length;
    return {
      total: BUCKET_ITEMS.length,
      done: count("done"),
      progress: count("progress"),
      next: count("next"),
      suggested: BUCKET_ITEMS.filter((i) => i.suggested).length,
    };
  }, []);

  const visible = BUCKET_ITEMS.filter((i) => matches(i, filter)).sort(bySoonest);
  const done = visible.filter((i) => i.status === "done");
  const adventures = visible.filter((i) => i.category === "adventure" && i.status !== "done");
  const places = visible.filter((i) => i.category === "place");
  const learn = visible.filter((i) => i.category === "learn");
  const build = visible.filter((i) => i.category === "build");
  const showExtras = filter === "all";
  const pct = Math.round((stats.done / stats.total) * 100);

  return (
    <>
      <header className="bl-hero">
        <div className="bl-wrap">
          <nav className="bl-crumbs" aria-label="Breadcrumb">
            <Link href="/">srujanchidarla.com</Link>
            <span aria-hidden>/</span>
            <Link href="/2027">2027 vision</Link>
            <span aria-hidden>/</span>
            <span>Bucket list</span>
          </nav>
          <p className="bl-eyebrow bl-eyebrow--light">Srujan&apos;s bucket list</p>
          <h1>
            Things to <em>do</em>, <em>see</em>, <em>learn</em> and <em>build</em>.
          </h1>
          <p className="bl-lede">
            Rapids, summits, glowing bays, salt flats and seven wonders. Skills I want in my hands. A bar with a stage,
            and a farmhouse in my village. Ordered, organised and ready to tick off.
          </p>

          <div className="bl-stats">
            <div>
              <strong>{stats.done}</strong>
              <span>done</span>
            </div>
            <div>
              <strong>{stats.progress + stats.next}</strong>
              <span>in progress or next</span>
            </div>
            <div>
              <strong>{stats.total}</strong>
              <span>on the list</span>
            </div>
            <div>
              <strong>{stats.suggested}</strong>
              <span>new ideas added</span>
            </div>
          </div>
          <div className="bl-progress" role="img" aria-label={`${stats.done} of ${stats.total} done`}>
            <span style={{ width: `${Math.max(pct, 3)}%` }} />
          </div>
          <p className="bl-progress-label">
            {stats.done} of {stats.total} done · plenty of life left to live
          </p>
        </div>
      </header>

      <div className="bl-filters-bar">
        <div className="bl-wrap bl-filters" role="tablist" aria-label="Filter the list">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={filter === f.id}
              className={filter === f.id ? "is-active" : undefined}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
              <span>{BUCKET_ITEMS.filter((i) => matches(i, f.id)).length}</span>
            </button>
          ))}
        </div>
      </div>

      <main id="main-content" className="bl-main" tabIndex={-1}>
        <div className="bl-wrap">
          <Section
            id="done"
            eyebrow="Already done"
            title="Ticked off"
            intro="Where it started: rivers, a jump, the ocean floor and a coast-to-coast ride."
            items={done}
          />

          {showExtras && (
            <section id="next-up" className="bl-section">
              <header className="bl-section-head">
                <p className="bl-eyebrow">Suggested order</p>
                <h2>Next up in 2027</h2>
                <p>
                  The picks that are closest to home, build toward bigger goals, or have deadlines like permits. Each one
                  makes a later item easier.
                </p>
              </header>
              <ol className="bl-next">
                {NEXT_UP_2027.map((n, idx) => {
                  const item = byId.get(n.id);
                  if (!item) return null;
                  return (
                    <li key={n.id}>
                      <a href={`#bl-${n.id}`}>
                        <span className="bl-next-num">{String(idx + 1).padStart(2, "0")}</span>
                        <span className="bl-next-icon">
                          <BucketIconView name={item.icon} size={20} />
                        </span>
                        <span className="bl-next-copy">
                          <strong>{item.title}</strong>
                          <span>{n.why}</span>
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ol>
            </section>
          )}

          <Section
            id="adventures"
            eyebrow="Adventures"
            title="Thrills to chase"
            intro="Ordered from the ones I can do soonest to the ones that take years of building up."
            items={adventures}
          />

          {places.length > 0 && (
            <section id="places" className="bl-section">
              <header className="bl-section-head">
                <p className="bl-eyebrow">Places</p>
                <h2>Places to see</h2>
                <p>Grouped by region, with the best time to go, so trips can tick several at once.</p>
              </header>
              {REGIONS.map((region) => {
                const inRegion = places.filter((p) => p.region === region);
                if (!inRegion.length) return null;
                return (
                  <div key={region} className="bl-region">
                    <h3 className="bl-region-title">
                      {region} <span>{inRegion.length}</span>
                    </h3>
                    <div className="bl-grid">
                      {inRegion.map((i) => (
                        <Card key={i.id} item={i} />
                      ))}
                    </div>
                  </div>
                );
              })}
              {places
                .filter((p) => !p.region)
                .map((i) => (
                  <div key={i.id} className="bl-region bl-region--wonders">
                    <h3 className="bl-region-title">Around the world</h3>
                    <div className="bl-grid bl-grid--wide">
                      <Card item={i} />
                    </div>
                  </div>
                ))}
            </section>
          )}

          {showExtras && (
            <section id="trips" className="bl-section">
              <header className="bl-section-head">
                <p className="bl-eyebrow">Plan smarter</p>
                <h2>Trips that tick several boxes</h2>
                <p>One flight, several items: how this list groups into real trips.</p>
              </header>
              <div className="bl-trips">
                {TRIP_BUNDLES.map((t) => (
                  <article key={t.title} className="bl-trip">
                    <div className="bl-trip-top">
                      <h3>{t.title}</h3>
                      <span>{t.length}</span>
                    </div>
                    <p className="bl-trip-route">{t.route}</p>
                    <ul>
                      {t.ticks.map((id) => {
                        const it = byId.get(id);
                        return it ? (
                          <li key={id}>
                            <a href={`#bl-${id}`}>
                              <BucketIconView name={it.icon} size={13} />
                              {it.title}
                            </a>
                          </li>
                        ) : null;
                      })}
                    </ul>
                  </article>
                ))}
              </div>
            </section>
          )}

          <Section
            id="learn"
            eyebrow="Skills"
            title="Things to learn and master"
            intro="Each one has a ladder: what's done, what I'm on now, and what comes next."
            items={learn}
          />

          <Section
            id="build"
            eyebrow="Build"
            title="Things to build"
            intro="The long games: a place to sing on weekends, and a home that grows its own food."
            items={build}
          />

          {visible.length === 0 && <p className="bl-empty">Nothing here yet.</p>}
        </div>
        {(filter === "all" || filter === "build") && children}
      </main>
    </>
  );
}
