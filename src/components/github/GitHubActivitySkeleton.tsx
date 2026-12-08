import LapHeader from "@/components/fx/LapHeader";
import OpenSourceTools from "@/components/open-source/OpenSourceTools";

/** Loading placeholder shown while GitHubActivity's live data streams in. */
export default function GitHubActivitySkeleton() {
  return (
    <section id="github" className="lap github-section" aria-busy="true">
      <div className="wrap">
        <LapHeader
          lap="09"
          eyebrow="Open source"
          title={
            <>
              Code, <em>in public</em>
            </>
          }
        />

        <OpenSourceTools />

        <div className="github-stats" aria-hidden="true">
          {Array.from({ length: 5 }).map((_, i) => (
            <div className="github-stat-card" key={i}>
              <div className="skeleton" style={{ height: 28, width: "60%", margin: "0 auto 10px" }} />
              <div className="skeleton" style={{ height: 11, width: "80%", margin: "0 auto" }} />
            </div>
          ))}
        </div>

        <div className="github-main-grid" aria-hidden="true">
          <div className="gh-graph">
            <div className="skeleton" style={{ height: 16, width: 160, marginBottom: 20 }} />
            <div className="skeleton" style={{ height: 160, borderRadius: 14 }} />
          </div>
          <div className="gh-lang">
            <div className="skeleton" style={{ height: 16, width: 140, marginBottom: 20 }} />
            <div className="skeleton" style={{ height: 160, borderRadius: 14 }} />
          </div>
        </div>

        <div className="github-repos" aria-hidden="true">
          <div className="skeleton" style={{ height: 18, width: 220, marginBottom: 16 }} />
          <div className="github-repos__grid">
            {Array.from({ length: 6 }).map((_, i) => (
              <div className="skeleton" style={{ height: 120, borderRadius: 14 }} key={i} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
