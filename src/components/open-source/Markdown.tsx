import type { ReactNode } from "react";

/**
 * A small Markdown renderer for long-form docs we write ourselves (no user input).
 * It covers what those docs use: ## and ### headings with GitHub-style anchors,
 * paragraphs, quotes, fenced code, tables, lists (one nested level, task boxes),
 * rules, and inline code, bold, italic and links.
 */

type Block =
  | { type: "heading"; level: 2 | 3 | 4; text: string; id: string }
  | { type: "paragraph"; text: string }
  | { type: "quote"; blocks: Block[] }
  | { type: "code"; lang: string; text: string }
  | { type: "table"; head: string[]; rows: string[][] }
  | { type: "list"; ordered: boolean; items: ListItem[] }
  | { type: "rule" };

type ListItem = { text: string; checked?: boolean; children?: ListItem[] };

export type TocEntry = { id: string; text: string };

/** GitHub's heading anchor: lowercase, punctuation dropped, spaces to hyphens. */
export function slugify(text: string): string {
  return text
    .replace(/`/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .replace(/\s/g, "-");
}

const LIST_ITEM = /^(\s*)([-*]|\d+\.)\s+(.*)$/;

function parse(lines: string[]): Block[] {
  const blocks: Block[] = [];
  let i = 0;

  const isBlank = (l: string) => l.trim() === "";
  const startsBlock = (l: string) =>
    /^(#{2,4})\s/.test(l) || l.startsWith("```") || l.startsWith(">") || l.startsWith("|") ||
    LIST_ITEM.test(l) || /^---+\s*$/.test(l) || l.startsWith("<!--");

  while (i < lines.length) {
    const line = lines[i];

    if (isBlank(line)) { i++; continue; }

    if (line.startsWith("<!--")) {
      while (i < lines.length && !lines[i].includes("-->")) i++;
      i++;
      continue;
    }

    const heading = /^(#{2,4})\s+(.*)$/.exec(line);
    if (heading) {
      const text = heading[2].trim();
      blocks.push({ type: "heading", level: heading[1].length as 2 | 3 | 4, text, id: slugify(text) });
      i++;
      continue;
    }

    if (line.startsWith("```")) {
      const lang = line.slice(3).trim();
      const body: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) body.push(lines[i++]);
      i++; // closing fence
      blocks.push({ type: "code", lang, text: body.join("\n") });
      continue;
    }

    if (/^---+\s*$/.test(line)) { blocks.push({ type: "rule" }); i++; continue; }

    if (line.startsWith(">")) {
      const inner: string[] = [];
      while (i < lines.length && lines[i].startsWith(">")) inner.push(lines[i++].replace(/^>\s?/, ""));
      blocks.push({ type: "quote", blocks: parse(inner) });
      continue;
    }

    if (line.startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith("|")) rows.push(splitRow(lines[i++]));
      const [head, , ...body] = rows; // second row is the --- separator
      blocks.push({ type: "table", head, rows: body });
      continue;
    }

    if (LIST_ITEM.test(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const items: ListItem[] = [];
      while (i < lines.length && !isBlank(lines[i])) {
        const m = LIST_ITEM.exec(lines[i]);
        if (m && m[1].length >= 2 && items.length) {
          (items[items.length - 1].children ??= []).push(item(m[3]));
        } else if (m) {
          items.push(item(m[3]));
        } else if (items.length) {
          // A wrapped continuation line belongs to the last item.
          const last = items[items.length - 1];
          const target = last.children?.length ? last.children[last.children.length - 1] : last;
          target.text += " " + lines[i].trim();
        }
        i++;
      }
      blocks.push({ type: "list", ordered, items });
      continue;
    }

    const para: string[] = [];
    while (i < lines.length && !isBlank(lines[i]) && !startsBlock(lines[i])) para.push(lines[i++].trim());
    blocks.push({ type: "paragraph", text: para.join(" ") });
  }
  return blocks;
}

function item(text: string): ListItem {
  const task = /^\[([ xX])\]\s+(.*)$/.exec(text);
  return task ? { text: task[2], checked: task[1] !== " " } : { text };
}

/** Split a table row on pipes, leaving pipes inside `code` and escaped \| alone. */
function splitRow(line: string): string[] {
  const cells: string[] = [];
  let cell = "";
  let inCode = false;
  const body = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (ch === "\\" && body[i + 1] === "|") { cell += "|"; i++; continue; }
    if (ch === "`") inCode = !inCode;
    if (ch === "|" && !inCode) { cells.push(cell.trim()); cell = ""; continue; }
    cell += ch;
  }
  cells.push(cell.trim());
  return cells;
}

const INLINE = /`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)|\*\*(.+?)\*\*|\*([^*\s][^*]*?)\*/;

function inline(text: string, repo: string, key = "i"): ReactNode[] {
  const out: ReactNode[] = [];
  let rest = text;
  let n = 0;
  while (rest) {
    const m = INLINE.exec(rest);
    if (!m) { out.push(rest); break; }
    if (m.index) out.push(rest.slice(0, m.index));
    const k = `${key}-${n++}`;
    if (m[1] !== undefined) out.push(<code key={k}>{m[1]}</code>);
    else if (m[2] !== undefined) out.push(link(m[2], m[3], repo, k));
    else if (m[4] !== undefined) out.push(<strong key={k}>{inline(m[4], repo, k)}</strong>);
    else out.push(<em key={k}>{inline(m[5], repo, k)}</em>);
    rest = rest.slice(m.index + m[0].length);
  }
  return out;
}

function link(text: string, href: string, repo: string, key: string): ReactNode {
  const body = inline(text, repo, key);
  if (href.startsWith("#")) return <a key={key} href={href}>{body}</a>;
  // Paths relative to the doc point back at the repository.
  const url = /^https?:/.test(href) ? href : `${repo}/blob/main/docs/${href}`;
  return (
    <a key={key} href={url} target="_blank" rel="noopener noreferrer">
      {body}
    </a>
  );
}

function List({ list, repo }: { list: { ordered: boolean; items: ListItem[] }; repo: string }) {
  const Tag = list.ordered ? "ol" : "ul";
  const tasks = list.items.some((it) => it.checked !== undefined);
  return (
    <Tag className={tasks ? "md-tasks" : undefined}>
      {list.items.map((it, i) => (
        <li key={i} className={it.checked ? "is-done" : undefined}>
          {it.checked !== undefined ? (
            <span className="md-check" aria-label={it.checked ? "Done" : "Planned"}>
              {it.checked ? "✓" : ""}
            </span>
          ) : null}
          <span>{inline(it.text, repo, `li${i}`)}</span>
          {it.children?.length ? <List list={{ ordered: false, items: it.children }} repo={repo} /> : null}
        </li>
      ))}
    </Tag>
  );
}

function render(blocks: Block[], repo: string): ReactNode[] {
  return blocks.map((b, i) => {
    switch (b.type) {
      case "heading": {
        const H = `h${b.level}` as "h2" | "h3" | "h4";
        return (
          <H key={i} id={b.id}>
            <a href={`#${b.id}`} className="md-anchor" aria-hidden="true" tabIndex={-1}>#</a>
            {inline(b.text, repo, `h${i}`)}
          </H>
        );
      }
      case "paragraph":
        return <p key={i}>{inline(b.text, repo, `p${i}`)}</p>;
      case "quote":
        return <blockquote key={i}>{render(b.blocks, repo)}</blockquote>;
      case "code":
        return (
          <pre key={i} className="md-code" data-lang={b.lang || undefined} tabIndex={0}>
            <code>{b.text}</code>
          </pre>
        );
      case "table":
        return (
          <div key={i} className="md-table" tabIndex={0}>
            <table>
              <thead>
                <tr>{b.head.map((c, j) => <th key={j}>{inline(c, repo, `th${i}-${j}`)}</th>)}</tr>
              </thead>
              <tbody>
                {b.rows.map((row, r) => (
                  <tr key={r}>{row.map((c, j) => <td key={j}>{inline(c, repo, `td${i}-${r}-${j}`)}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      case "list":
        return <List key={i} list={b} repo={repo} />;
      case "rule":
        return <hr key={i} />;
    }
  });
}

export function markdownToc(source: string): TocEntry[] {
  return parse(source.split("\n"))
    .filter((b): b is Extract<Block, { type: "heading" }> => b.type === "heading" && b.level === 2)
    .map((b) => ({ id: b.id, text: b.text.replace(/`/g, "") }));
}

export default function Markdown({ source, repo }: { source: string; repo: string }) {
  return <div className="md">{render(parse(source.split("\n")), repo)}</div>;
}
