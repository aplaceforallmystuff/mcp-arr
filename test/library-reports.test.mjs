import assert from "node:assert/strict";
import { createServer } from "node:http";
import { after, before, test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const GB = 1024 ** 3;

const series = [
  { id: 1, title: "Complete Show", status: "ended", seriesType: "standard", monitored: true,
    statistics: { seasonCount: 2, episodeFileCount: 20, episodeCount: 20, totalEpisodeCount: 20, sizeOnDisk: 40 * GB, percentOfEpisodes: 100 } },
  { id: 2, title: "Gappy Show", status: "continuing", seriesType: "standard", monitored: true,
    statistics: { seasonCount: 3, episodeFileCount: 10, episodeCount: 25, totalEpisodeCount: 30, sizeOnDisk: 10 * GB, percentOfEpisodes: 40 } },
  { id: 3, title: "Anime Show", status: "continuing", seriesType: "anime", monitored: true,
    statistics: { seasonCount: 1, episodeFileCount: 8, episodeCount: 12, totalEpisodeCount: 12, sizeOnDisk: 5 * GB, percentOfEpisodes: 66 } },
  { id: 4, title: "Dropped Show", status: "ended", seriesType: "standard", monitored: false,
    statistics: { seasonCount: 1, episodeFileCount: 2, episodeCount: 10, totalEpisodeCount: 10, sizeOnDisk: 3 * GB, percentOfEpisodes: 20 } },
];

const movies = [
  { id: 1, title: "Have It", year: 2020, status: "released", monitored: true, hasFile: true, isAvailable: true, sizeOnDisk: 20 * GB, added: "2024-01-01",
    qualityProfileId: 1, movieFile: { quality: { quality: { name: "Remux-2160p", resolution: 2160 } } } },
  { id: 2, title: "Have It Too", year: 2019, status: "released", monitored: true, hasFile: true, isAvailable: true, sizeOnDisk: 8 * GB, added: "2024-02-01",
    qualityProfileId: 1, movieFile: { quality: { quality: { name: "Bluray-1080p", resolution: 1080 } } } },
  { id: 3, title: "Want Old", year: 2001, status: "released", monitored: true, hasFile: false, isAvailable: true, sizeOnDisk: 0, added: "2024-03-01", qualityProfileId: 2 },
  { id: 4, title: "Want New", year: 2026, status: "released", monitored: true, hasFile: false, isAvailable: true, sizeOnDisk: 0, added: "2024-05-01", qualityProfileId: 2 },
  { id: 5, title: "Not Out Yet", year: 2027, status: "announced", monitored: true, hasFile: false, isAvailable: false, sizeOnDisk: 0, added: "2024-06-01", qualityProfileId: 2 },
  { id: 6, title: "Unwatched", year: 1999, status: "released", monitored: false, hasFile: false, isAvailable: true, sizeOnDisk: 0, added: "2024-07-01", qualityProfileId: 1 },
];

// Seven wanted episodes, served page by page like Sonarr does.
const wantedEpisodes = Array.from({ length: 7 }, (_, i) => ({
  id: 100 + i, seriesId: 2, seasonNumber: 1, episodeNumber: i + 1, title: `Ep ${i + 1}`,
  airDateUtc: `2026-01-0${i + 1}T00:00:00Z`, hasFile: false, monitored: true,
  series: { id: 2, title: "Gappy Show", year: 2020 },
  episodeFile: { quality: { quality: { name: "HDTV-720p" } } },
}));

let api;
const requests = [];

function page(list, url) {
  const p = Number(url.searchParams.get("page"));
  const size = Number(url.searchParams.get("pageSize"));
  return { page: p, pageSize: size, totalRecords: list.length, records: list.slice((p - 1) * size, p * size) };
}

before(async () => {
  api = createServer((req, res) => {
    const url = new URL(req.url, "http://stub");
    requests.push(`${url.pathname}?${url.searchParams}`);
    res.setHeader("Content-Type", "application/json");
    const path = url.pathname;
    if (path === "/api/v3/series") return res.end(JSON.stringify(series));
    if (path === "/api/v3/movie") return res.end(JSON.stringify(movies));
    if (path === "/api/v3/qualityprofile") return res.end(JSON.stringify([{ id: 1, name: "UHD" }, { id: 2, name: "HD-1080p" }]));
    if (path.startsWith("/api/v3/wanted/")) {
      const isRadarr = url.searchParams.get("sortKey") === "movieMetadata.sortTitle";
      const list = isRadarr ? movies.filter((m) => m.monitored && !m.hasFile) : wantedEpisodes;
      return res.end(JSON.stringify(page(list, url)));
    }
    res.end("{}");
  });
  await new Promise((resolve) => api.listen(0, "127.0.0.1", resolve));
});

after(() => api.close());

async function withClient(fn) {
  const base = `http://127.0.0.1:${api.address().port}`;
  const client = new Client({ name: "library-reports-test", version: "1.0.0" });
  await client.connect(new StdioClientTransport({
    command: process.execPath,
    args: ["dist/index.js"],
    env: { PATH: process.env.PATH, MCP_TRANSPORT: "stdio", SONARR_URL: base, SONARR_API_KEY: "k", RADARR_URL: base, RADARR_API_KEY: "k" },
    stderr: "ignore",
  }));
  try {
    return await fn(client);
  } finally {
    await client.close();
  }
}

async function call(client, name, args = {}) {
  const result = await client.callTool({ name, arguments: args });
  assert.ok(!result.isError, result.content?.[0]?.text);
  return JSON.parse(result.content[0].text);
}

test("report and Wanted tools are read-only", async () => {
  await withClient(async (client) => {
    const { tools } = await client.listTools();
    for (const name of ["sonarr_get_library_report", "sonarr_get_wanted_missing", "sonarr_get_cutoff_unmet",
      "radarr_get_library_report", "radarr_get_wanted_missing", "radarr_get_cutoff_unmet"]) {
      const tool = tools.find((t) => t.name === name);
      assert.ok(tool, name);
      assert.equal(tool.annotations.readOnlyHint, true, name);
    }
  });
});

test("sonarr_get_library_report totals and rankings", async () => {
  await withClient(async (client) => {
    const r = await call(client, "sonarr_get_library_report", { top: 2 });
    assert.deepEqual(r.series, {
      total: 4, monitored: 3, unmonitored: 1, complete: 1, withMissing: 2,
      byStatus: { ended: 2, continuing: 2 }, byType: { standard: 3, anime: 1 },
    });
    // Missing counts monitored series only: 15 (Gappy) + 4 (Anime); Dropped is unmonitored.
    assert.deepEqual(r.episodes, { onDisk: 40, missingMonitored: 19 });
    assert.equal(r.size.total, "58 GB");
    assert.equal(r.size.unmonitoredSeries, "3 GB");
    assert.deepEqual(r.mostMissing.map((s) => [s.title, s.missing, s.episodes]), [["Gappy Show", 15, "10/25"], ["Anime Show", 4, "8/12"]]);
    assert.deepEqual(r.largest.map((s) => s.title), ["Complete Show", "Gappy Show"]);
  });
});

test("radarr_get_library_report totals and rankings", async () => {
  await withClient(async (client) => {
    const r = await call(client, "radarr_get_library_report", { top: 5 });
    assert.equal(r.movies.total, 6);
    assert.equal(r.movies.monitored, 5);
    assert.equal(r.movies.onDisk, 2);
    assert.equal(r.movies.missing, 3);
    assert.equal(r.movies.missingAvailable, 2);
    assert.deepEqual(r.files.byResolution, { "2160p": 1, "1080p": 1 });
    assert.deepEqual(r.files.byQuality, { "Remux-2160p": 1, "Bluray-1080p": 1 });
    assert.equal(r.size.total, "28 GB");
    assert.equal(r.largest[0].title, "Have It");
    // Newest added first; unmonitored and not-yet-available movies are left out.
    assert.deepEqual(r.recentMissingAvailable.map((m) => m.title), ["Want New", "Want Old"]);
  });
});

test("Wanted windows that straddle API pages are stitched together", async () => {
  await withClient(async (client) => {
    requests.length = 0;
    const r = await call(client, "sonarr_get_wanted_missing", { limit: 3, offset: 2 });
    assert.equal(r.total, 7);
    assert.deepEqual(r.episodes.map((e) => e.episodeId), [102, 103, 104]);
    assert.equal(r.hasMore, true);
    assert.equal(r.nextOffset, 5);
    assert.equal(r.episodes[0].series, "Gappy Show");
    assert.equal(r.episodes[0].currentQuality, undefined, "missing list has no current quality");
    const wanted = requests.filter((q) => q.startsWith("/api/v3/wanted/missing"));
    assert.equal(wanted.length, 2, "offset 2 with limit 3 spans pages 1 and 2");
    assert.ok(wanted.every((q) => q.includes("monitored=true") && q.includes("includeSeries=true")));

    const last = await call(client, "sonarr_get_wanted_missing", { limit: 3, offset: 6 });
    assert.deepEqual(last.episodes.map((e) => e.episodeId), [106]);
    assert.equal(last.hasMore, false);
    assert.equal(last.nextOffset, null);
  });
});

test("cutoff lists use the cutoff endpoint and show quality", async () => {
  await withClient(async (client) => {
    requests.length = 0;
    const s = await call(client, "sonarr_get_cutoff_unmet", { limit: 2 });
    assert.equal(s.episodes[0].currentQuality, "HDTV-720p");
    assert.ok(requests.some((q) => q.startsWith("/api/v3/wanted/cutoff") && q.includes("includeEpisodeFile=true")));

    const m = await call(client, "radarr_get_wanted_missing", {});
    assert.equal(m.total, 3);
    assert.deepEqual(m.movies.map((x) => [x.title, x.qualityProfile]), [["Want Old", "HD-1080p"], ["Want New", "HD-1080p"], ["Not Out Yet", "HD-1080p"]]);
    assert.equal(m.movies[2].isAvailable, false);

    requests.length = 0;
    const c = await call(client, "radarr_get_cutoff_unmet", {});
    assert.ok(requests.some((q) => q.startsWith("/api/v3/wanted/cutoff")));
    assert.ok("sizeOnDisk" in c.movies[0]);
  });
});
