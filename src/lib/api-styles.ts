/** Deep dive: how frontends, backends and AI agents talk — REST through MCP. */

export type NodeKind = "browser" | "server" | "db" | "ai" | "cloud" | "plug" | "person";

/** [label, kind, column, row]  row: -1 above the centre line, 0 on it, 1 below */
export type ApiNode = readonly [label: string, kind: NodeKind, col: number, row: number];

/** [from, to, short label, explanation, the message on the wire] */
export type ApiStep = readonly [from: string, to: string, label: string, text: string, payload: string];

export type ApiStyle = {
  id: string;
  name: string;
  tag: string;
  intro: string;
  nodes: Record<string, ApiNode>;
  /** Connections that stay open (drawn as a band) */
  pipe?: readonly (readonly [string, string])[];
  facts: readonly [transport: string, format: string, starts: string, best: string, watch: string];
  steps: readonly ApiStep[];
};

export const API_GUIDE = {
  title: "How frontends, backends and AI agents talk to each other",
  summary:
    "REST, GraphQL, gRPC, SOAP, WebSockets, Webhooks, SSE and MCP, each traced message by message on a live diagram, with the real request on the wire and a picker for which one to use.",
  href: "/writing/apis",
} as const;

export const FACT_LABELS = ["Transport", "Data format", "Who starts it", "Best for", "Watch out for"] as const;

export const API_STYLES: ApiStyle[] = [
  {
    id: "rest",
    name: "REST",
    tag: "Ask, then answer",
    intro:
      "The frontend sends an HTTP request to a URL that names a resource. The method says what to do with it: GET reads, POST creates, PUT or PATCH updates, DELETE removes. Each request stands alone.",
    nodes: { ui: ["Frontend", "browser", 0, 0], api: ["REST API", "server", 1, 0], db: ["Database", "db", 2, 0] },
    facts: [
      "HTTP/1.1 or HTTP/2",
      "JSON, sometimes XML",
      "The client asks, the server answers",
      "CRUD apps, public and mobile APIs",
      "Fixed response shapes over- or under-fetch",
    ],
    steps: [
      ["ui", "api", "GET /api/users/42", "The browser asks for user 42 and attaches its login token.", "GET /api/users/42 HTTP/1.1\nHost: shop.example.com\nAuthorization: Bearer eyJhbGciOi...\nAccept: application/json"],
      ["api", "db", "SELECT the row", "The server checks the token, runs its business rules, then queries the database.", "SELECT id, name, email\nFROM users\nWHERE id = 42;"],
      ["db", "api", "Row returned", "The database hands back one row.", "id | name     | email\n42 | Asha Rao | asha@example.com"],
      ["api", "ui", "200 OK + JSON", "The API replies with a status code and a JSON body. The page re-renders with it.", 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n{\n  "id": 42,\n  "name": "Asha Rao",\n  "email": "asha@example.com"\n}'],
    ],
  },
  {
    id: "graphql",
    name: "GraphQL",
    tag: "Ask for exact fields",
    intro:
      "There is one endpoint. The frontend sends a query describing the exact shape it wants, and the server resolves each field from whichever service owns it.",
    nodes: {
      ui: ["Frontend", "browser", 0, 0],
      gql: ["GraphQL", "server", 1, 0],
      users: ["Users", "server", 2, -1],
      orders: ["Orders", "db", 2, 1],
    },
    facts: [
      "HTTP, one endpoint (POST /graphql)",
      "JSON",
      "The client asks, the server answers",
      "Screens that combine lots of related data",
      "Caching is harder; costly queries need limits",
    ],
    steps: [
      ["ui", "gql", "POST /graphql", "One request describes everything the profile screen needs.", "POST /graphql\n\nquery {\n  user(id: 42) {\n    name\n    orders(last: 2) {\n      id\n      total\n    }\n  }\n}"],
      ["gql", "users", "Resolve user", "The server resolves the user field from the users service.", "users.findById(42)"],
      ["users", "gql", "{ name }", "Only the requested field comes back.", '{ "name": "Asha Rao" }'],
      ["gql", "orders", "Resolve orders", "Then the nested orders field from the orders store.", "orders.latestFor(42, 2)"],
      ["orders", "gql", "Two orders", "Two rows return.", '[{ "id": 901, "total": 64.5 },\n { "id": 877, "total": 18 }]'],
      ["gql", "ui", "Exactly that shape", "The reply mirrors the query: no extra fields, no second round trip.", '{\n  "data": {\n    "user": {\n      "name": "Asha Rao",\n      "orders": [\n        { "id": 901, "total": 64.5 },\n        { "id": 877, "total": 18 }\n      ]\n    }\n  }\n}'],
    ],
  },
  {
    id: "grpc",
    name: "gRPC",
    tag: "Fast service calls",
    intro:
      "Inside the backend, services call each other like local functions. Messages are defined in a .proto file and sent as compact binary over HTTP/2.",
    nodes: { ui: ["Frontend", "browser", 0, 0], co: ["Checkout", "server", 1, 0], inv: ["Inventory", "server", 2, 0] },
    pipe: [["co", "inv"]],
    facts: [
      "HTTP/2, connection kept open",
      "Protocol Buffers (binary)",
      "Caller invokes a method; either side can stream",
      "Service-to-service calls inside a backend",
      "Browsers need gRPC-Web or a proxy",
    ],
    steps: [
      ["ui", "co", "POST /checkout", "The browser still talks REST to the public edge.", 'POST /checkout\n{ "sku": "TEE-BLK-M", "qty": 2 }'],
      ["co", "inv", "ReserveStock()", "Checkout calls the inventory service through generated gRPC code.", "// inventory.proto\nservice Inventory {\n  rpc ReserveStock (ReserveRequest)\n      returns (ReserveReply);\n}\nmessage ReserveRequest {\n  string sku = 1;\n  int32 qty = 2;\n}\n\n// on the wire: about 15 bytes of binary"],
      ["inv", "co", "ReserveReply", "A typed reply comes back on the same open HTTP/2 connection.", 'ReserveReply {\n  ok: true\n  reservation_id: "r_7Q2"\n}'],
      ["co", "ui", "201 Created", "Checkout turns the result into JSON for the browser.", 'HTTP/1.1 201 Created\n{ "order": 1042, "status": "reserved" }'],
    ],
  },
  {
    id: "soap",
    name: "SOAP",
    tag: "Strict XML contracts",
    intro:
      "Every message is an XML envelope that must match a published contract (a WSDL file). Verbose, but strict, with standards for signing and encryption.",
    nodes: { ui: ["Bank app", "browser", 0, 0], soap: ["SOAP service", "server", 1, 0], core: ["Core ledger", "db", 2, 0] },
    facts: [
      "HTTP POST",
      "XML envelopes only",
      "The client asks, the server answers",
      "Banks, insurers, government systems",
      "Verbose; heavy tooling (WSDL, WS-Security)",
    ],
    steps: [
      ["ui", "soap", "XML envelope", "The request is wrapped in a SOAP envelope, often signed with WS-Security.", 'POST /AccountService HTTP/1.1\nContent-Type: text/xml\n\n<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">\n  <soap:Header>...</soap:Header>\n  <soap:Body>\n    <GetBalance>\n      <AccountId>00123456</AccountId>\n    </GetBalance>\n  </soap:Body>\n</soap:Envelope>'],
      ["soap", "core", "Ledger lookup", "The service validates the envelope against its contract, then asks the ledger.", 'ledger.balance("00123456")'],
      ["core", "soap", "Balance", "The ledger answers.", "balance = 2450.75 USD"],
      ["soap", "ui", "XML response", "The answer comes back in the same envelope format; errors arrive as a soap:Fault.", '<soap:Envelope ...>\n  <soap:Body>\n    <GetBalanceResponse>\n      <Balance currency="USD">2450.75</Balance>\n    </GetBalanceResponse>\n  </soap:Body>\n</soap:Envelope>'],
    ],
  },
  {
    id: "websockets",
    name: "WebSockets",
    tag: "Two-way, always open",
    intro:
      "The browser opens one connection and keeps it. After that, either side can send a message at any moment without a new request.",
    nodes: { a: ["Your chat", "browser", 0, 0], ws: ["Chat server", "server", 1, 0], b: ["Friend's chat", "browser", 2, 0] },
    pipe: [["a", "ws"], ["ws", "b"]],
    facts: [
      "Starts as HTTP, upgrades to a socket",
      "Text or binary frames, often JSON",
      "Either side, any time",
      "Chat, multiplayer, live collaboration",
      "Open connections are harder to scale",
    ],
    steps: [
      ["a", "ws", "Upgrade request", "An ordinary HTTP request asks to switch protocols.", "GET /chat HTTP/1.1\nHost: chat.example.com\nUpgrade: websocket\nConnection: Upgrade\nSec-WebSocket-Key: dGhlIHNhbXBsZQ==\nSec-WebSocket-Version: 13"],
      ["ws", "a", "101 Switching", "The server agrees. The connection now stays open.", "HTTP/1.1 101 Switching Protocols\nUpgrade: websocket\nConnection: Upgrade"],
      ["a", "ws", "Send a message", "You type and hit enter: one small frame goes up the open line.", '{ "type": "message", "room": "team",\n  "text": "Deploy is green" }'],
      ["ws", "b", "Pushed instantly", "The server pushes it to your friend. They never asked.", '{ "type": "message", "from": "you",\n  "text": "Deploy is green" }'],
      ["b", "ws", "Typing...", "Your friend's app sends a typing signal.", '{ "type": "typing", "from": "sam" }'],
      ["ws", "a", "Pushed back", "And it reaches you the same way.", '{ "type": "typing", "from": "sam" }'],
    ],
  },
  {
    id: "webhooks",
    name: "Webhooks",
    tag: "They call you",
    intro:
      'A reverse API. Instead of you polling "has it happened yet?", you give a provider a URL and it POSTs to you when the event happens.',
    nodes: {
      ui: ["Checkout", "browser", 0, 0],
      pay: ["Stripe", "cloud", 1, -1],
      api: ["Your backend", "server", 2, 0],
      db: ["Orders DB", "db", 3, 0],
    },
    facts: [
      "HTTP POST to a URL you register",
      "JSON",
      "The provider, when an event happens",
      "Payments, Git pushes, form submissions",
      "Verify signatures; handle retries and duplicates",
    ],
    steps: [
      ["ui", "pay", "Customer pays", "The customer pays on the provider's hosted form.", "card 4242 ... 4242   $64.50"],
      ["pay", "api", "POST /webhooks/stripe", "Seconds later the provider calls your server with the event.", 'POST /webhooks/stripe HTTP/1.1\nStripe-Signature: t=1765010000,v1=5257a8...\n\n{\n  "type": "payment_intent.succeeded",\n  "data": { "object": {\n    "id": "pi_3Q...",\n    "amount": 6450,\n    "metadata": { "order": "1042" }\n  } }\n}'],
      ["api", "db", "Mark order paid", "You verify the signature first, then update your own data.", "UPDATE orders SET status = 'paid'\nWHERE id = 1042;"],
      ["api", "pay", "200 OK", "A quick 200 tells the provider to stop retrying.", "HTTP/1.1 200 OK"],
    ],
  },
  {
    id: "sse",
    name: "SSE",
    tag: "Server streams to you",
    intro:
      "Server-Sent Events: the browser makes one request and the server keeps the response open, writing new lines as they happen. One direction only.",
    nodes: { ui: ["Browser", "browser", 0, 0], api: ["Server", "server", 1, 0], llm: ["AI model", "ai", 2, 0] },
    pipe: [["api", "ui"]],
    facts: [
      "Plain HTTP, response kept open",
      "text/event-stream lines",
      "The server pushes; the client listens",
      "Live feeds, notifications, AI replies typing out",
      "One-way and text only",
    ],
    steps: [
      ["ui", "api", "Open the stream", "The browser asks for an event stream.", 'const src = new EventSource("/api/chat/stream?q=hi")\n\nGET /api/chat/stream?q=hi\nAccept: text/event-stream'],
      ["api", "llm", "Generate", "The server asks the model to start answering.", 'model.stream({ prompt: "hi" })'],
      ["llm", "api", "Tokens", "Words arrive in small pieces.", '"Hello" "!" " How" " can" " I" " help" "?"'],
      ["api", "ui", "data: Hello!", "Each piece is written to the open response straight away.", 'data: {"delta":"Hello!"}\n\n'],
      ["api", "ui", "data: How can I help?", "More lines follow on the same response. No new request.", 'data: {"delta":" How can I help?"}\n\nevent: done\ndata: {}\n\n'],
    ],
  },
  {
    id: "mcp",
    name: "MCP",
    tag: "APIs for AI",
    intro:
      "The Model Context Protocol lets an AI app discover tools at runtime and call them. Here the MCP server wraps GitHub's ordinary REST API.",
    nodes: {
      you: ["You", "person", 0, 0],
      host: ["AI app", "ai", 1, 0],
      mcp: ["MCP server", "plug", 2, 0],
      gh: ["GitHub API", "server", 3, 0],
    },
    pipe: [["host", "mcp"]],
    facts: [
      "stdio (local) or Streamable HTTP (remote)",
      "JSON-RPC 2.0",
      "The AI app discovers tools, then calls them",
      "Giving AI models access to tools and data",
      "Every tool is a permission: scope it",
    ],
    steps: [
      ["host", "mcp", "initialize", "When the AI app starts, its MCP client connects and both sides agree on a protocol version.", '{\n  "jsonrpc": "2.0", "id": 1,\n  "method": "initialize",\n  "params": {\n    "protocolVersion": "2025-06-18",\n    "capabilities": {},\n    "clientInfo": { "name": "ai-app", "version": "1.0" }\n  }\n}'],
      ["host", "mcp", "tools/list", '"What can you do?" No one hard-coded the answer.', '{ "jsonrpc": "2.0", "id": 2, "method": "tools/list" }'],
      ["mcp", "host", "Tool descriptions", "Each tool comes with a plain-language description and a schema the model can read.", '{\n  "jsonrpc": "2.0", "id": 2,\n  "result": { "tools": [{\n    "name": "create_issue",\n    "description": "Open an issue in a GitHub repo",\n    "inputSchema": {\n      "type": "object",\n      "properties": {\n        "repo":  { "type": "string" },\n        "title": { "type": "string" }\n      },\n      "required": ["repo", "title"]\n    }\n  }] }\n}'],
      ["you", "host", '"File the login bug"', "You ask in ordinary words.", '"Open an issue in acme/shop: the login\n button does nothing on Safari."'],
      ["host", "mcp", "tools/call", "The model decides create_issue fits and fills in the arguments itself.", '{\n  "jsonrpc": "2.0", "id": 3,\n  "method": "tools/call",\n  "params": {\n    "name": "create_issue",\n    "arguments": {\n      "repo": "acme/shop",\n      "title": "Login button does nothing on Safari"\n    }\n  }\n}'],
      ["mcp", "gh", "POST /issues", "Underneath, the MCP server makes a normal REST call.", 'POST /repos/acme/shop/issues\nAuthorization: Bearer ghp_...\n\n{ "title": "Login button does nothing on Safari" }'],
      ["gh", "mcp", "201 Created", "GitHub answers as it would to any app.", 'HTTP/1.1 201 Created\n{ "number": 318, "html_url": ".../issues/318" }'],
      ["mcp", "host", "Tool result", "The result goes back to the model as content it can read.", '{\n  "jsonrpc": "2.0", "id": 3,\n  "result": {\n    "content": [\n      { "type": "text", "text": "Created issue #318" }\n    ]\n  }\n}'],
      ["host", "you", '"Done: #318"', "The model tells you what happened in plain words.", '"Done. I opened issue #318 in acme/shop."'],
    ],
  },
];

export const COMPARE_HEAD = ["Style", "Who starts it", "Connection", "Data", "Reach for it when"] as const;

export const COMPARE_ROWS: readonly (readonly [string, string, string, string, string])[] = [
  ["REST", "Client", "New request each time", "JSON", "Most web and mobile apps"],
  ["GraphQL", "Client", "New request each time", "JSON", "One screen needs data from many places"],
  ["gRPC", "Calling service", "Open HTTP/2, can stream", "Binary Protobuf", "Fast calls between your own services"],
  ["SOAP", "Client", "New request each time", "XML", "A bank or enterprise system requires it"],
  ["WebSockets", "Either side", "Open, two-way", "JSON, text or binary", "Chat, games, live collaboration"],
  ["Webhooks", "The provider", "New request per event", "JSON", "A third party must tell you about events"],
  ["SSE", "Server, after one request", "Open, one-way", "Text lines", "Live feeds, streaming AI text"],
  ["MCP", "AI app", "Open session", "JSON-RPC 2.0", "An AI model needs tools or data"],
];

export type PickWho = "ui" | "svc" | "ext" | "ai" | "legacy";
export type PickLive = "no" | "down" | "both";
export type PickShape = "flat" | "nested";

/** The "which one should I use?" decision, as a function of the three answers. */
export function recommend(who: PickWho, live: PickLive, shape: PickShape): { id: string; why: string } {
  if (who === "ai")
    return { id: "mcp", why: "The model needs to discover what it can do and call tools on its own. Wrap your existing API in an MCP server." };
  if (who === "ext")
    return { id: "webhooks", why: "Let the provider POST to your URL when the event happens, instead of polling it every few seconds." };
  if (who === "legacy")
    return { id: "soap", why: "Many banking and enterprise systems publish SOAP contracts with WS-Security. Match what they require." };
  if (live === "both")
    return { id: "websockets", why: "Both sides need to send at any moment, so keep one two-way connection open." };
  if (live === "down")
    return { id: "sse", why: "Only the server needs to push. SSE is plain HTTP, reconnects on its own, and is simpler than WebSockets." };
  if (who === "svc")
    return { id: "grpc", why: "Inside your own backend, typed binary calls over HTTP/2 are fast and catch contract mistakes at compile time." };
  if (shape === "nested")
    return { id: "graphql", why: "The screen pulls many related things. One query fetching exactly those fields beats several REST round trips." };
  return { id: "rest", why: "Simple resources and a request/response flow. REST is the default for good reason: simple, cacheable, and every tool supports it." };
}
