/** Open-source tools I build and maintain, shown in lap 09 and at /open-source/<id>. */

export type OpenSourceStat = { value: string; label: string };

export type OpenSourceTool = {
  id: string;
  name: string;
  /** npm package name as people install it */
  pkg: string;
  version: string;
  license: string;
  kind: string;
  tagline: string;
  summary: string;
  href: string;
  repo: string;
  npm: string;
  install: string;
  demo: { src: string; width: number; height: number; alt: string };
  stats: readonly OpenSourceStat[];
  highlights: readonly string[];
  hosts: readonly string[];
  stack: readonly string[];
};

export const MCP_SCOPE: OpenSourceTool = {
  id: "mcp-scope",
  name: "mcp-scope",
  pkg: "@srujanchidarla/mcp-scope",
  version: "0.4.0",
  license: "MIT",
  kind: "MCP developer tool",
  tagline: "See every message between your AI agent and an MCP server, live in your browser.",
  summary:
    "A transparent proxy for the Model Context Protocol. Put it in front of any MCP server and it passes every byte through unchanged while showing the conversation as a timeline: which tool was called, with which arguments, what came back, how long it took and what failed. Save a session, open it later, and replay a failing call to check a fix.",
  href: "/open-source/mcp-scope",
  repo: "https://github.com/srujanchidarla/mcp-scope",
  npm: "https://www.npmjs.com/package/@srujanchidarla/mcp-scope",
  install: "npx -y @srujanchidarla/mcp-scope -- <server>",
  demo: {
    src: "/open-source/mcp-scope-demo.gif",
    width: 960,
    height: 540,
    alt: "mcp-scope in the browser: a tool call's progress fills in live, a bad argument comes back as a tool error, and the Tools view shows calls, errors and latency per tool.",
  },
  stats: [
    { value: "0", label: "runtime dependencies" },
    { value: "19", label: "automated tests" },
    { value: "9", label: "CI jobs: 3 OS × 3 Node" },
    { value: "2", label: "protocol versions" },
  ],
  highlights: [
    "Works with every host and every stdio server: one change to the config",
    "Pairs requests with responses, links progress and multi round-trip calls",
    "Replays a request against the live server without the host noticing",
    "Opens saved sessions, so a bug report shows exactly what you saw",
  ],
  hosts: ["Claude Code", "Cursor", "VS Code", "Claude Desktop", "Windsurf", "Codex CLI"],
  stack: ["TypeScript", "Node.js", "MCP", "JSON-RPC", "SSE"],
};

export const OPEN_SOURCE_TOOLS: readonly OpenSourceTool[] = [MCP_SCOPE];
