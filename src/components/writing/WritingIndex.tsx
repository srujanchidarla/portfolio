import Link from "next/link";
import { ArrowUpRight, BookOpen, Newspaper, PenLine } from "lucide-react";
import { API_GUIDE, API_STYLES } from "@/lib/api-styles";
import { SYSTEM_DESIGN_ESSAY } from "@/lib/system-design";
import { NETWORK_JOURNEY, WRITING_POSTS, formatWritingDate } from "@/lib/writing";
import { SITE } from "@/lib/site";

type DeepDive = {
  href: string;
  kind: string;
  title: string;
  summary: string;
  cta: string;
  /** The stops the piece walks through, drawn as a route */
  route: readonly string[];
};

const DEEP_DIVES: DeepDive[] = [
  {
    href: API_GUIDE.href,
    kind: "Interactive guide · new",
    title: API_GUIDE.title,
    summary: API_GUIDE.summary,
    cta: "Play the traces",
    route: API_STYLES.map((s) => s.name),
  },
  {
    href: NETWORK_JOURNEY.href,
    kind: "Interactive flowchart",
    title: NETWORK_JOURNEY.title,
    summary: NETWORK_JOURNEY.summary,
    cta: "Open the packet map",
    route: NETWORK_JOURNEY.phases.map((p) => p.name),
  },
  {
    href: SYSTEM_DESIGN_ESSAY.href,
    kind: `Essay · ${SYSTEM_DESIGN_ESSAY.readingMinutes} min read`,
    title: SYSTEM_DESIGN_ESSAY.title,
    summary: SYSTEM_DESIGN_ESSAY.summary,
    cta: "Read the essay",
    route: ["Clients", "Gateway", "LLM router", "Cache", "Store", "Observe"],
  },
];

const DIVE_HREFS = new Set(DEEP_DIVES.map((d) => d.href));
const NOTES = WRITING_POSTS.filter((p) => !DIVE_HREFS.has(p.href));

function Route({ stops }: { stops: readonly string[] }) {
  return (
    <ol className="wx-route" aria-label="What it covers">
      {stops.map((stop) => (
        <li key={stop}>
          {stop}
        </li>
      ))}
    </ol>
  );
}

/** /writing: the interactive deep dives up top, then every shorter note. */
export default function WritingIndex() {
  const [lead, ...rest] = DEEP_DIVES;

  return (
    <div className="wx">
      <header className="rh-section-header wx__header">
        <p className="section-eyebrow">
          <PenLine size={14} aria-hidden="true" />
          Writing
        </p>
        <h1 className="section-title">
          How software <span className="gradient-text">actually talks</span>
        </h1>
        <p className="section-subtitle">
          Interactive deep dives you can play, step through and poke at, plus shorter notes from building and
          shipping. {DEEP_DIVES.length} deep dives · {NOTES.length} notes.
        </p>
      </header>

      <section aria-labelledby="wx-dives">
        <h2 id="wx-dives" className="wx__h2">
          Deep dives
        </h2>

        <Link href={lead.href} className="wx-dive wx-dive--lead">
          <div className="wx-dive__copy">
            <span className="wx-dive__kind">{lead.kind}</span>
            <h3 className="wx-dive__title">{lead.title}</h3>
            <p className="wx-dive__summary">{lead.summary}</p>
            <span className="wx-dive__cta">
              {lead.cta}
              <ArrowUpRight size={15} aria-hidden="true" />
            </span>
          </div>
          <div className="wx-dive__visual" aria-hidden="true">
            <div className="wx-wire">
              <span className="wx-wire__node">Frontend</span>
              <span className="wx-wire__line">
                <i />
              </span>
              <span className="wx-wire__node">Backend</span>
              <span className="wx-wire__line">
                <i />
              </span>
              <span className="wx-wire__node">AI agent</span>
            </div>
            <Route stops={lead.route} />
          </div>
        </Link>

        <div className="wx-grid">
          {rest.map((d) => (
            <Link key={d.href} href={d.href} className="wx-dive">
              <span className="wx-dive__kind">{d.kind}</span>
              <h3 className="wx-dive__title">{d.title}</h3>
              <p className="wx-dive__summary">{d.summary}</p>
              <Route stops={d.route} />
              <span className="wx-dive__cta">
                {d.cta}
                <ArrowUpRight size={15} aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="wx-notes" className="wx__notes">
        <h2 id="wx-notes" className="wx__h2">
          Notes
        </h2>
        <ol className="wr-list wx__list">
          {NOTES.map((post) => {
            const isInternal = post.href.startsWith("/");
            const inner = (
              <>
                <time className="wr-row__date" dateTime={post.date}>
                  {formatWritingDate(post.date)}
                </time>
                <span className="wr-row__main">
                  <span className="wr-row__title">{post.title}</span>
                  <span className="wr-row__summary">{post.summary}</span>
                </span>
                <span className="wr-row__tags">
                  {post.tags.slice(0, 2).map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </span>
                <span className="wr-row__go">
                  {isInternal ? "Note" : "LinkedIn"}
                  <ArrowUpRight size={15} aria-hidden="true" />
                </span>
              </>
            );
            return (
              <li key={post.id}>
                {isInternal ? (
                  <Link href={post.href} className="wr-row">
                    {inner}
                  </Link>
                ) : (
                  <a href={post.href} target="_blank" rel="noopener noreferrer" className="wr-row">
                    {inner}
                  </a>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      <div className="wr-foot">
        <Link href="/research" className="wk-link">
          <BookOpen size={15} aria-hidden="true" />
          Research &amp; ideas
          <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
        <a href={SITE.linkedin} target="_blank" rel="noopener noreferrer" className="wk-link">
          <Newspaper size={15} aria-hidden="true" />
          All notes on LinkedIn
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
