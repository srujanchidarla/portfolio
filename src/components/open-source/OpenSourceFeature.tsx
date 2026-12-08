import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Package } from "lucide-react";
import { GitHubLogo } from "@/components/fx/BrandLogos";
import CopyCommand from "@/components/open-source/CopyCommand";
import type { OpenSourceTool } from "@/lib/open-source";

/** Featured open-source tool at the top of the Open source lap. */
export default function OpenSourceFeature({ tool }: { tool: OpenSourceTool }) {
  return (
    <article className="oss-feature" data-reveal aria-labelledby={`oss-${tool.id}-title`}>
      <div className="oss-feature__copy">
        <p className="oss-feature__eyebrow">
          <span className="oss-feature__badge">Open source</span>
          {tool.kind} · v{tool.version} · {tool.license}
        </p>
        <h3 id={`oss-${tool.id}-title`} className="oss-feature__title">
          <Link href={tool.href}>{tool.name}</Link>
        </h3>
        <p className="oss-feature__tagline">{tool.tagline}</p>

        <ul className="oss-feature__points">
          {tool.highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>

        <CopyCommand command={tool.install} label={`Copy the ${tool.name} install command`} />

        <div className="oss-feature__actions">
          <Link href={tool.href} className="btn-primary">
            How it works
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <a href={tool.repo} target="_blank" rel="noopener noreferrer" className="wk-link">
            <GitHubLogo className="oss__gh" />
            GitHub
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
          <a href={tool.npm} target="_blank" rel="noopener noreferrer" className="wk-link">
            <Package size={14} aria-hidden="true" />
            npm
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </div>
      </div>

      <Link href={tool.href} className="oss-feature__media" aria-label={`${tool.name}: how it works`} tabIndex={-1}>
        <span className="oss__demo-frame">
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
            sizes="(max-width: 960px) 100vw, 560px"
          />
        </span>
        <span className="oss-feature__hosts">
          {tool.hosts.slice(0, 4).map((h) => (
            <span key={h}>{h}</span>
          ))}
          <span>+ more</span>
        </span>
      </Link>
    </article>
  );
}
