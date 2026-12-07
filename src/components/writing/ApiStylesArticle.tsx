"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import Link from "next/link";
import {
  AppWindow,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Database,
  Pause,
  Play,
  Plug,
  Server,
  Sparkles,
  User,
  type LucideIcon,
} from "lucide-react";
import {
  API_GUIDE,
  API_STYLES,
  COMPARE_HEAD,
  COMPARE_ROWS,
  FACT_LABELS,
  recommend,
  type ApiStyle,
  type NodeKind,
  type PickLive,
  type PickShape,
  type PickWho,
} from "@/lib/api-styles";
import { usePrefersReducedMotion } from "@/components/fx/usePrefersReducedMotion";

const ICONS: Record<NodeKind, LucideIcon> = {
  browser: AppWindow,
  server: Server,
  db: Database,
  ai: Sparkles,
  cloud: Cloud,
  plug: Plug,
  person: User,
};

/** Token travel time, then how long it rests on the arrow before the next step. */
const TRAVEL = 1300;
const HOLD = 1100;
const LOOP_PAUSE = 900;

type Seg = { x1: number; y1: number; x2: number; y2: number };

/** A line from box a to box b, clipped to both boxes and nudged sideways so the two directions don't overlap. */
function seg(a: { x: number; y: number }, b: { x: number; y: number }, off: number, bw: number, bh: number, gap: number): Seg {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const t =
    Math.min(Math.abs(ux) > 1e-6 ? bw / 2 / Math.abs(ux) : 1e9, Math.abs(uy) > 1e-6 ? bh / 2 / Math.abs(uy) : 1e9) + gap;
  return {
    x1: a.x + ux * t - uy * off,
    y1: a.y + uy * t + ux * off,
    x2: b.x - ux * t - uy * off,
    y2: b.y - uy * t + ux * off,
  };
}

function layout(style: ApiStyle, W: number, H: number) {
  const keys = Object.keys(style.nodes);
  const cols = Math.max(...keys.map((k) => style.nodes[k][2])) + 1;
  const pad = 8;
  const slot = (W - 2 * pad) / cols;
  const multi = keys.some((k) => style.nodes[k][3] !== 0);
  const bw = Math.min(slot * 0.68, 150);
  const bh = Math.min(multi ? H * 0.27 : H * 0.36, multi ? 92 : 112);
  const gapY = multi ? H * 0.33 : 0;
  const pos: Record<string, { x: number; y: number }> = {};
  for (const k of keys) {
    const n = style.nodes[k];
    pos[k] = { x: pad + slot * (n[2] + 0.5), y: H / 2 + n[3] * gapY };
  }
  const segs = style.steps.map((s) => seg(pos[s[0]], pos[s[1]], -7, bw, bh, 6));
  const pipes = (style.pipe ?? []).map(([a, b]) => seg(pos[a], pos[b], 0, bw, bh, -4));
  return { keys, pos, bw, bh, segs, pipes };
}

const ease = (p: number) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);
const at = (s: Seg, p: number) => `translate(${s.x1 + (s.x2 - s.x1) * p}px, ${s.y1 + (s.y2 - s.y1) * p}px)`;

function Trace({ style, playing, setPlaying }: { style: ApiStyle; playing: boolean; setPlaying: (v: boolean) => void }) {
  const [idx, setIdx] = useState(0);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [copied, setCopied] = useState("");
  const figRef = useRef<HTMLDivElement>(null);
  const tokRef = useRef<HTMLDivElement>(null);

  const n = style.steps.length;
  const step = style.steps[Math.min(idx, n - 1)];
  const geo = useMemo(() => (size.w ? layout(style, size.w, size.h) : null), [style, size.w, size.h]);
  const cur = geo?.segs[idx];

  useEffect(() => {
    const el = figRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Move the token along the current arrow, then advance to the next step.
  useEffect(() => {
    if (!playing || !cur) return;
    const t0 = performance.now();
    const wait = TRAVEL + HOLD + (idx === n - 1 ? LOOP_PAUSE : 0);
    let raf = 0;
    const tick = (now: number) => {
      const el = now - t0;
      if (tokRef.current) tokRef.current.style.transform = at(cur, ease(Math.min(1, el / TRAVEL)));
      if (el >= wait) setIdx((i) => (i + 1) % n);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, cur, idx, n]);

  const go = (i: number) => {
    setPlaying(false);
    setIdx((i + n) % n);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(step[4]);
      setCopied("Copied");
    } catch {
      setCopied("Select and copy");
    }
    setTimeout(() => setCopied(""), 1600);
  };

  const label = (k: string) => style.nodes[k][0];

  return (
    <>
      <div className="ap-board">
        <div className="ap-board__bar">
          <strong>
            {style.name}: step {idx + 1} of {n}
          </strong>
          <div className="ap-board__ctl">
            <button type="button" onClick={() => go(idx - 1)} aria-label="Previous step">
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause" : "Play"}>
              {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
              {playing ? "Pause" : "Play"}
            </button>
            <button type="button" onClick={() => go(idx + 1)} aria-label="Next step">
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="ap-fig" ref={figRef} role="img" aria-label={`${style.name}: ${label(step[0])} sends "${step[2]}" to ${label(step[1])}`}>
          {geo && cur ? (
            <>
              <svg width={size.w} height={size.h} aria-hidden="true">
                <defs>
                  <marker id="ap-ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                    <path d="M0 0L10 5L0 10z" className="ap-ah" />
                  </marker>
                </defs>
                {geo.pipes.map((p, i) => (
                  <line key={`p${i}`} {...p} className="ap-pipe" />
                ))}
                {geo.segs.map((s, i) =>
                  i === idx ? null : <line key={i} {...s} className={i < idx ? "ap-line ap-line--done" : "ap-line"} />,
                )}
                <line {...cur} className="ap-line ap-line--on" markerEnd="url(#ap-ah)" />
              </svg>
              {geo.keys.map((k) => {
                const [name, kind] = style.nodes[k];
                const Icon = ICONS[kind];
                const p = geo.pos[k];
                const on = k === step[0] || k === step[1];
                return (
                  <div
                    key={k}
                    className={on ? "ap-node is-on" : "ap-node"}
                    style={{ left: p.x - geo.bw / 2, top: p.y - geo.bh / 2, width: geo.bw, height: geo.bh } as CSSProperties}
                  >
                    <Icon size={size.w < 520 ? 22 : 28} strokeWidth={1.8} aria-hidden="true" />
                    <span>{name}</span>
                  </div>
                );
              })}
              <div
                ref={tokRef}
                className="ap-token"
                aria-hidden="true"
                style={{ transform: at(cur, playing ? 0 : 1) }}
              >
                {idx + 1}
              </div>
            </>
          ) : null}
        </div>
      </div>

      <dl className="ap-facts">
        {style.facts.map((f, i) => (
          <div key={FACT_LABELS[i]}>
            <dt>{FACT_LABELS[i]}</dt>
            <dd>{f}</dd>
          </div>
        ))}
      </dl>

      <div className="ap-trace">
        <div>
          <p className="ap-intro">{style.intro}</p>
          <ol className="ap-steps">
            {style.steps.map((s, i) => (
              <li key={i} className={i === idx ? "is-on" : i < idx ? "is-done" : undefined}>
                <button type="button" onClick={() => go(i)} aria-current={i === idx ? "step" : undefined}>
                  <span className="ap-num">{i + 1}</span>
                  <span className="ap-lbl">
                    {s[2]}{" "}
                    <span className="ap-dir">
                      {label(s[0])} &rarr; {label(s[1])}
                    </span>
                  </span>
                  <span className="ap-txt">{s[3]}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div className="ap-msg">
          <div className="ap-msg__head">
            <span>
              Step {idx + 1}: {label(step[0])} to {label(step[1])}
            </span>
            <button type="button" onClick={copy}>
              {copied || "Copy"}
            </button>
          </div>
          <pre>{step[4]}</pre>
        </div>
      </div>
    </>
  );
}

/** The API styles deep dive: a playable trace for each style, then how to choose. */
export default function ApiStylesArticle() {
  const reduce = usePrefersReducedMotion();
  const [styleId, setStyleId] = useState(API_STYLES[0].id);
  const [playing, setPlayingRaw] = useState(true);
  const [who, setWho] = useState<PickWho>("ui");
  const [live, setLive] = useState<PickLive>("no");
  const [shape, setShape] = useState<PickShape>("flat");

  const style = API_STYLES.find((s) => s.id === styleId) ?? API_STYLES[0];
  const isPlaying = playing && !reduce;
  const rec = recommend(who, live, shape);
  const recStyle = API_STYLES.find((s) => s.id === rec.id) ?? API_STYLES[0];

  const pick = (id: string) => {
    setStyleId(id);
    setPlayingRaw(true);
  };

  const onTabKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const i = API_STYLES.findIndex((s) => s.id === styleId) + (e.key === "ArrowRight" ? 1 : -1);
    const next = API_STYLES[(i + API_STYLES.length) % API_STYLES.length];
    pick(next.id);
    document.getElementById(`ap-tab-${next.id}`)?.focus();
  };

  return (
    <article className="ap">
      <Link href="/#writing" className="sd-article__back">
        <ArrowLeft size={16} aria-hidden="true" />
        Back to writing
      </Link>

      <header className="ap__header">
        <p className="section-eyebrow">Deep dive · interactive</p>
        <h1 className="sd-article__title">{API_GUIDE.title}</h1>
        <p className="sd-article__subtitle">
          An API is the agreed shape of a message between two programs. Pick a style and watch one real request
          travel the wire, message by message.
        </p>
      </header>

      <section className="ap__section" id="trace" aria-label="Interactive trace">
        <div className="ap-tabs" role="tablist" aria-label="API styles" onKeyDown={onTabKey}>
          {API_STYLES.map((s) => (
            <button
              key={s.id}
              id={`ap-tab-${s.id}`}
              type="button"
              role="tab"
              aria-selected={s.id === styleId}
              tabIndex={s.id === styleId ? 0 : -1}
              onClick={() => pick(s.id)}
            >
              {s.name}
              <small>{s.tag}</small>
            </button>
          ))}
        </div>
        <Trace key={style.id} style={style} playing={isPlaying} setPlaying={setPlayingRaw} />
      </section>

      <section className="ap__section" aria-labelledby="ap-compare">
        <h2 id="ap-compare">Same job, different trade-offs</h2>
        <p className="ap__lede">
          Every style moves data between programs. They differ in who starts the conversation, whether the line
          stays open, and how the data is packed.
        </p>
        <div className="ap-table">
          <table>
            <thead>
              <tr>
                {COMPARE_HEAD.map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARE_ROWS.map((r) => (
                <tr key={r[0]} className={r[0] === "MCP" ? "is-mcp" : undefined}>
                  {r.map((c, i) => (
                    <td key={i} data-l={COMPARE_HEAD[i]}>
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="ap__section" aria-labelledby="ap-access">
        <h2 id="ap-access">Who is allowed to call it</h2>
        <p className="ap__lede">
          The same REST or GraphQL API can be private, partner-only or public. Access is a business decision
          layered on top of the technology.
        </p>
        <div className="ap-access">
          <div className="ap-nest">
            <h3>Public (open) API</h3>
            <p>Anyone can sign up for a key. Stripe, OpenWeather, Google Maps.</p>
            <div className="ap-nest ap-nest--2">
              <h3>Partner API</h3>
              <p>Only approved companies, under a contract. An airline sharing seat inventory with a travel site.</p>
              <div className="ap-nest ap-nest--3">
                <h3>Private (internal) API</h3>
                <p>Only your own apps and services. Your frontend calling your backend; one microservice calling another.</p>
              </div>
            </div>
          </div>
          <div className="ap-rule">
            <h3>Composite API</h3>
            <p>
              One call that fans out to several APIs and returns a single combined answer, so a screen needs one
              round trip instead of five.
            </p>
            <p>
              <code>GET /checkout-summary</code> &rarr; cart + prices + shipping + user
            </p>
            <p>GraphQL works the same way, and a Backend for Frontend (BFF) is often built exactly like this.</p>
          </div>
        </div>
      </section>

      <section className="ap__section" aria-labelledby="ap-scope">
        <h2 id="ap-scope">Not every API crosses a network</h2>
        <p className="ap__lede">
          &ldquo;API&rdquo; means any published way for one piece of code to use another. Web APIs are the ones
          above; these three live inside a single machine.
        </p>
        <div className="ap-cols">
          <div className="ap-rule">
            <h3>Library and framework APIs</h3>
            <p>Functions a package exposes to your code.</p>
            <p><code>const [n, setN] = useState(0)</code></p>
          </div>
          <div className="ap-rule">
            <h3>Operating system APIs</h3>
            <p>How apps reach the camera, files, GPS and notifications.</p>
            <p><code>navigator.geolocation.getCurrentPosition()</code></p>
          </div>
          <div className="ap-rule">
            <h3>Database APIs</h3>
            <p>Drivers that let code send queries to a database.</p>
            <p><code>await pool.query(&apos;SELECT * FROM users&apos;)</code></p>
          </div>
        </div>
      </section>

      <section className="ap__section" aria-labelledby="ap-mcp">
        <h2 id="ap-mcp">Where MCP fits</h2>
        <div className="ap-cols">
          <div className="ap-rule">
            <h3>APIs are written for developers</h3>
            <p>A person reads the docs, then hard-codes which endpoint to call and when. The program never decides anything new at runtime.</p>
          </div>
          <div className="ap-rule">
            <h3>MCP is written for AI models</h3>
            <p>An MCP server describes its tools in plain language with input schemas. The model asks &ldquo;what can you do?&rdquo;, then chooses which tool to call for the request in front of it.</p>
          </div>
          <div className="ap-rule">
            <h3>MCP usually wraps an API</h3>
            <p>The GitHub MCP server still calls GitHub&apos;s REST API underneath. MCP is a translation layer between the model and the API, not a replacement for it.</p>
          </div>
        </div>
        <div className="ap-cols ap-cols--gap">
          <div className="ap-rule">
            <h3>Tools</h3>
            <p>Actions the model can run: <code>create_issue</code>, <code>send_message</code>, <code>run_query</code>.</p>
          </div>
          <div className="ap-rule">
            <h3>Resources</h3>
            <p>Data the model can read: files, database rows, documents.</p>
          </div>
          <div className="ap-rule">
            <h3>Prompts</h3>
            <p>Reusable templates the server offers, such as &ldquo;summarise this pull request&rdquo;.</p>
          </div>
        </div>
      </section>

      <section className="ap__section" aria-labelledby="ap-pick">
        <h2 id="ap-pick">Which one should I use?</h2>
        <div className="ap-pick">
          <div>
            <div className="ap-q">
              <label htmlFor="ap-qwho">Who is calling?</label>
              <select id="ap-qwho" value={who} onChange={(e) => setWho(e.target.value as PickWho)}>
                <option value="ui">My web or mobile frontend</option>
                <option value="svc">Another service in my backend</option>
                <option value="ext">A third-party service telling me something happened</option>
                <option value="ai">An AI model or agent</option>
                <option value="legacy">A bank or legacy enterprise system</option>
              </select>
            </div>
            <div className="ap-q">
              <label htmlFor="ap-qlive">Does it need live updates?</label>
              <select id="ap-qlive" value={live} onChange={(e) => setLive(e.target.value as PickLive)}>
                <option value="no">No, ask and answer is fine</option>
                <option value="down">Yes, the server pushes to the screen</option>
                <option value="both">Yes, both sides send at any time</option>
              </select>
            </div>
            <div className="ap-q">
              <label htmlFor="ap-qshape">What does the data look like?</label>
              <select id="ap-qshape" value={shape} onChange={(e) => setShape(e.target.value as PickShape)}>
                <option value="flat">Simple resources (users, orders, products)</option>
                <option value="nested">Many related things on one screen</option>
              </select>
            </div>
          </div>
          <div className="ap-answer" aria-live="polite">
            <span>A good fit</span>
            <strong>{recStyle.name}</strong>
            <p>{rec.why}</p>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                pick(recStyle.id);
                document.getElementById("trace")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
              }}
            >
              Watch it on the diagram
            </button>
          </div>
        </div>
      </section>

      <p className="ap__note">
        Messages, names and URLs in the traces are illustrative. MCP messages follow the JSON-RPC 2.0 shapes in
        the Model Context Protocol specification.
      </p>
    </article>
  );
}
