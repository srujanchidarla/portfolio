import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { VISION_SCENES, type VisionScene } from "@/lib/vision-2027";
import { SITE } from "@/lib/site";
import { BUCKET_ITEMS, NEXT_UP_2027 } from "@/lib/bucket-list";
import { BucketIconView } from "@/components/bucket/icons";

const PARTS = [
  {
    id: "work" as const,
    eyebrow: "Part 1 · Work",
    title: "Build things that matter",
    intro: "A first full-time role, open source people rely on, a learning platform that grows, and a habit of shipping.",
  },
  {
    id: "life" as const,
    eyebrow: "Part 2 · Life",
    title: "Stay strong, stay curious",
    intro: "The court, the gym, the kitchen, the trail and the road: the parts of the year that keep me sharp for the rest of it.",
  },
];

function SmartLink({ href, children }: { href: string; children: React.ReactNode }) {
  if (href.startsWith("http")) {
    return (
      <a className="vs-link" href={href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  }
  return (
    <Link className="vs-link" href={href}>
      {children}
    </Link>
  );
}

function Scene({ scene, index }: { scene: VisionScene; index: number }) {
  const { story, image } = scene;
  const number = String(index + 1).padStart(2, "0");
  const portrait = image.ratio !== "16 / 9" && image.ratio !== "16 / 10";
  return (
    <article id={`vs-${scene.id}`} className={`vs-scene${index % 2 ? " vs-scene--flip" : ""}`}>
      {story.gallery ? (
        <figure
          className="vs-photo vs-photo--portrait vs-gallery"
          style={{ "--tilt": `${index % 2 ? 2 : -2}deg` } as CSSProperties}
        >
          <ul className="vs-gallery-grid">
            {story.gallery.map((g, gi) => (
              <li key={g.src} className={gi === 0 ? "vs-gallery-lead" : undefined}>
                <Image
                  src={g.src}
                  alt={g.alt}
                  fill
                  sizes={gi === 0 ? "(max-width: 860px) 92vw, 440px" : "(max-width: 860px) 46vw, 220px"}
                  style={{ objectFit: "cover" }}
                />
                <span>{g.caption}</span>
              </li>
            ))}
          </ul>
          <figcaption>{scene.caption}</figcaption>
          <span className="vs-tape" aria-hidden />
        </figure>
      ) : (
        <figure
          className={`vs-photo${portrait ? " vs-photo--portrait" : ""}`}
          style={{ "--tilt": `${index % 2 ? 2 : -2}deg` } as CSSProperties}
        >
          <div className="vs-photo-frame" style={{ aspectRatio: image.ratio }}>
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes="(max-width: 860px) 92vw, 45vw"
              unoptimized={image.unoptimized}
              style={{ objectFit: "cover", objectPosition: image.position ?? "center" }}
            />
          </div>
          <figcaption>{scene.caption}</figcaption>
          <span className="vs-tape" aria-hidden />
        </figure>
      )}

      <div className="vs-copy">
        <span className={`vs-chip vb-tone--${scene.tone}`}>
          {number} · {scene.label}
        </span>
        <h3 className="vs-title">{story.title}</h3>
        <p className="vs-lead">{story.lead}</p>

        <div className="vs-cols">
          <div>
            <h4>Where I am now</h4>
            <ul>
              {story.now.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h4>The plan for 2027</h4>
            <ol>
              {story.plan.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
          </div>
        </div>

        <p className="vs-done">
          <span>Done when</span>
          {story.doneWhen}
        </p>

        {story.link && <SmartLink href={story.link.href}>{story.link.label} →</SmartLink>}
      </div>
    </article>
  );
}

function BucketTeaser() {
  const done = BUCKET_ITEMS.filter((b) => b.status === "done").length;
  const picks = NEXT_UP_2027.slice(0, 6)
    .map((n) => ({ ...n, item: BUCKET_ITEMS.find((b) => b.id === n.id) }))
    .filter((n) => n.item);
  return (
    <div className="vs-part vs-bucket">
      <div className="vs-part-head">
        <p className="vs-eyebrow">Part 3 · Bucket list</p>
        <h2>The longer list</h2>
        <p>
          The board is one year. The bucket list is the rest of my life: {BUCKET_ITEMS.length} things to do, see, learn
          and build, {done} already ticked. These are the ones I want to start in 2027.
        </p>
      </div>
      <ol className="vs-bucket-picks">
        {picks.map(({ id, why, item }) => (
          <li key={id}>
            <Link href={`/bucket-list#bl-${id}`}>
              <span className="vs-bucket-icon">
                <BucketIconView name={item!.icon} size={20} />
              </span>
              <span>
                <strong>{item!.title}</strong>
                <small>{why}</small>
              </span>
            </Link>
          </li>
        ))}
      </ol>
      <Link className="vs-bucket-cta" href="/bucket-list">
        See the full bucket list and my dream farmhouse in 3D →
      </Link>
    </div>
  );
}

export default function VisionStory() {
  return (
    <section id="story" className="vs" aria-labelledby="vs-heading">
      <div className="vs-wrap">
        <header className="vs-intro">
          <p className="vs-eyebrow">The story behind the board</p>
          <h2 id="vs-heading">Nine cards, one year</h2>
          <p>
            Every card on the board is something I want 2027 to hold. Here&apos;s why each one matters, where I&apos;m
            starting from, and how I plan to get there.
          </p>
          <nav className="vs-index" aria-label="Jump to a card">
            {VISION_SCENES.map((s) => (
              <a key={s.id} href={`#vs-${s.id}`} className={`vb-tone--${s.tone}`}>
                {s.label}
              </a>
            ))}
          </nav>
        </header>

        {PARTS.map((part) => (
          <div key={part.id} className="vs-part">
            <div className="vs-part-head">
              <p className="vs-eyebrow">{part.eyebrow}</p>
              <h2>{part.title}</h2>
              <p>{part.intro}</p>
            </div>
            {VISION_SCENES.map((scene, i) =>
              scene.part === part.id ? <Scene key={scene.id} scene={scene} index={i} /> : null,
            )}
          </div>
        ))}

        <BucketTeaser />

        <footer className="vs-outro">
          <p className="vs-motto">
            <span>Ship it.</span> <span>Then ship the next one.</span>
          </p>
          <p>Thanks for reading. If you&apos;re building something and need an engineer who ships, I&apos;d love to talk.</p>
          <div className="vs-outro-links">
            <a href="#board">Back to the board ↑</a>
            <Link href="/bucket-list">Bucket list</Link>
            <Link href="/">Portfolio</Link>
            <a href={SITE.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            <a href={SITE.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
          </div>
        </footer>
      </div>
    </section>
  );
}
