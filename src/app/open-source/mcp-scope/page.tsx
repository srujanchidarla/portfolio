import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Package } from "lucide-react";
import { GitHubLogo } from "@/components/fx/BrandLogos";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ReadProgress from "@/components/fx/ReadProgress";
import { ContactProvider } from "@/components/ContactProvider";
import CopyCommand from "@/components/open-source/CopyCommand";
import Markdown, { markdownToc } from "@/components/open-source/Markdown";
import { MCP_SCOPE } from "@/lib/open-source";
import "../open-source.css";

const tool = MCP_SCOPE;
const title = `${tool.name}: how it works and why it's built this way`;

export const metadata: Metadata = {
  title: `${tool.name}, an open-source MCP traffic debugger | Srujan Chidarla`,
  description: `${tool.tagline} ${tool.summary}`,
  alternates: { canonical: tool.href },
  authors: [{ name: "Srujan Chidarla", url: "https://srujanchidarla.com" }],
  openGraph: {
    title: `${tool.name}: ${tool.tagline}`,
    description: tool.summary,
    type: "article",
    url: `https://srujanchidarla.com${tool.href}`,
  },
};

/** Read at build time: the page is static, so the file never ships to the server bundle. */
const guide = readFileSync(path.join(process.cwd(), "src/content/mcp-scope-guide.md"), "utf8");
const toc = markdownToc(guide);

const EXAMPLE = "npx -y @srujanchidarla/mcp-scope -- npx -y @modelcontextprotocol/server-everything";

export default function McpScopePage() {
  return (
    <ContactProvider>
      <Navbar />
      <ReadProgress />
      <main className="site-main sd-page">
        <div className="wrap oss-page__wrap">
          <article className="oss">
            <Link href="/#open-source" className="sd-article__back">
              <ArrowLeft size={16} aria-hidden="true" />
              Back to open source
            </Link>

            <header className="oss__hero">
              <div className="oss__intro">
                <p className="section-eyebrow">
                  Open source · {tool.kind} · v{tool.version}
                </p>
                <h1 className="sd-article__title oss__name">{tool.name}</h1>
                <p className="sd-article__subtitle">{tool.tagline}</p>
                <p className="oss__summary">{tool.summary}</p>

                <div className="oss__actions">
                  <a href={tool.repo} target="_blank" rel="noopener noreferrer" className="btn-primary">
                    <GitHubLogo className="oss__gh" />
                    View on GitHub
                  </a>
                  <a href={tool.npm} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                    <Package size={16} aria-hidden="true" />
                    npm package
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                </div>

                <div className="oss__try">
                  <p className="oss__try-label">Try it in front of any MCP server</p>
                  <CopyCommand command={EXAMPLE} label="Copy the example command" />
                </div>
              </div>

              <dl className="oss__stats">
                {tool.stats.map((s) => (
                  <div key={s.label}>
                    <dt>{s.label}</dt>
                    <dd>{s.value}</dd>
                  </div>
                ))}
              </dl>
            </header>

            <figure className="oss__demo">
              <div className="oss__demo-frame">
                <span className="oss__demo-bar" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <span>localhost:7337</span>
                </span>
                <Image
                  src={tool.demo.src}
                  alt={tool.demo.alt}
                  width={tool.demo.width}
                  height={tool.demo.height}
                  unoptimized
                  priority
                />
              </div>
              <figcaption>
                A live session: progress fills in as a tool runs, a bad argument comes back as a tool error, and the
                Tools view sums up calls, errors and latency per tool.
              </figcaption>
            </figure>

            <section className="oss__hosts" aria-label="Works with">
              <span>Works with</span>
              <ul>
                {tool.hosts.map((h) => (
                  <li key={h}>{h}</li>
                ))}
                <li className="oss__hosts-more">any stdio MCP server</li>
              </ul>
            </section>

            <div className="oss__guide">
              <nav className="oss__toc" aria-label="Guide contents">
                <p>The guide</p>
                <ol>
                  {toc.map((t) => (
                    <li key={t.id}>
                      <a href={`#${t.id}`}>{t.text.replace(/^\d+\.\s*/, "")}</a>
                    </li>
                  ))}
                </ol>
              </nav>

              <div className="oss__body">
                <h2 className="oss__guide-title">{title}</h2>
                <p className="oss__guide-lede">
                  The full guide from the repository: the problem, how every part works inside, the design decisions,
                  and how it was built and released.
                </p>
                <Markdown source={guide} repo={tool.repo} />

                <aside className="oss__end">
                  <p>
                    <strong>Found a bug or want a feature?</strong> Issues and pull requests are welcome.
                  </p>
                  <a href={tool.repo} target="_blank" rel="noopener noreferrer" className="btn-primary">
                    <GitHubLogo className="oss__gh" />
                    {tool.repo.replace("https://", "")}
                  </a>
                </aside>
              </div>
            </div>
          </article>
        </div>
      </main>
      <Footer />
    </ContactProvider>
  );
}
