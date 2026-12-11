import assert from "node:assert/strict";
import { createServer } from "node:http";
import { after, before, test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

// Two Radarr stubs (default and "4k") and one Sonarr stub. Each records the
// requests it receives, so a test can tell which instance a tool call reached.
const stubs = {};

function stub(appName) {
  const requests = [];
  const server = createServer((req, res) => {
    requests.push(`${req.method} ${req.url}`);
    res.setHeader("Content-Type", "application/json");
    if (req.url.includes("/system/status")) {
      res.end(JSON.stringify({ appName, version: "1.0.0" }));
    } else {
      res.end("[]");
    }
  });
  return { server, requests };
}

before(async () => {
  for (const [name, app] of [["radarr", "Radarr"], ["radarr4k", "Radarr"], ["sonarr", "Sonarr"]]) {
    stubs[name] = stub(app);
    await new Promise((resolve) => stubs[name].server.listen(0, "127.0.0.1", resolve));
  }
});

after(() => {
  for (const s of Object.values(stubs)) s.server.close();
});

const url = (name) => `http://127.0.0.1:${stubs[name].server.address().port}`;

async function connect(extraEnv = {}) {
  const env = {
    PATH: process.env.PATH,
    MCP_TRANSPORT: "stdio",
    RADARR_URL: url("radarr"),
    RADARR_API_KEY: "default-key",
    RADARR_4K_URL: url("radarr4k"),
    RADARR_4K_API_KEY: "4k-key",
    SONARR_URL: url("sonarr"),
    SONARR_API_KEY: "sonarr-key",
    ...extraEnv,
  };
  const client = new Client({ name: "multi-instance-test", version: "1.0.0" });
  await client.connect(new StdioClientTransport({
    command: process.execPath,
    args: ["dist/index.js"],
    env,
    stderr: "ignore",
  }));
  return client;
}

function reset() {
  for (const s of Object.values(stubs)) s.requests.length = 0;
}

test("tools of a service with named instances offer an instance argument", async () => {
  const client = await connect();
  try {
    const { tools } = await client.listTools();
    const radarr = tools.find((t) => t.name === "radarr_get_movies");
    assert.deepEqual(radarr.inputSchema.properties.instance.enum, ["default", "4k"]);
    const sonarr = tools.find((t) => t.name === "sonarr_get_series");
    assert.equal(sonarr.inputSchema.properties.instance, undefined, "single-instance services are unchanged");
    const status = tools.find((t) => t.name === "arr_status");
    assert.equal(status.inputSchema.properties.instance, undefined);
  } finally {
    await client.close();
  }
});

test("instance routes the call to that instance only", async () => {
  const client = await connect();
  try {
    reset();
    let result = await client.callTool({ name: "radarr_get_movies", arguments: { instance: "4k" } });
    assert.ok(!result.isError, result.content?.[0]?.text);
    assert.ok(stubs.radarr4k.requests.some((r) => r.includes("/api/v3/movie")));
    assert.equal(stubs.radarr.requests.length, 0);

    reset();
    result = await client.callTool({ name: "radarr_get_movies", arguments: {} });
    assert.ok(!result.isError, result.content?.[0]?.text);
    assert.ok(stubs.radarr.requests.some((r) => r.includes("/api/v3/movie")));
    assert.equal(stubs.radarr4k.requests.length, 0);

    reset();
    result = await client.callTool({ name: "radarr_get_movies", arguments: { instance: "default" } });
    assert.ok(!result.isError);
    assert.equal(stubs.radarr4k.requests.length, 0);
  } finally {
    await client.close();
  }
});

test("an unknown instance is refused without any request", async () => {
  const client = await connect();
  try {
    reset();
    const result = await client.callTool({ name: "radarr_get_movies", arguments: { instance: "8k" } });
    assert.equal(result.isError, true);
    assert.match(result.content[0].text, /instance/);
    assert.equal(stubs.radarr.requests.length + stubs.radarr4k.requests.length, 0);
  } finally {
    await client.close();
  }
});

test("arr_status reports named instances separately", async () => {
  const client = await connect();
  try {
    const result = await client.callTool({ name: "arr_status", arguments: {} });
    const status = JSON.parse(result.content[0].text);
    assert.equal(status.radarr.connected, true);
    assert.equal(status["radarr:4k"].connected, true);
    assert.equal(status.sonarr.connected, true);
  } finally {
    await client.close();
  }
});

test("a named instance's API key is redacted from errors", async () => {
  const client = await connect({ RADARR_4K_URL: "http://127.0.0.1:1/?key=4k-key" });
  try {
    const result = await client.callTool({ name: "radarr_get_movies", arguments: { instance: "4k" } });
    assert.equal(result.isError, true);
    assert.doesNotMatch(result.content[0].text, /4k-key/);
  } finally {
    await client.close();
  }
});

test("a named instance without the default instance is skipped", async () => {
  const client = await connect({ SONARR_URL: "", SONARR_API_KEY: "", SONARR_SMC_URL: url("sonarr"), SONARR_SMC_API_KEY: "x" });
  try {
    const { tools } = await client.listTools();
    assert.equal(tools.some((t) => t.name.startsWith("sonarr_")), false);
  } finally {
    await client.close();
  }
});
