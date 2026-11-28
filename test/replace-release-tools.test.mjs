import assert from 'node:assert/strict';
import test from 'node:test';
import { fixture, data } from './helpers/mock-mcp.mjs';

const writes = calls => calls.filter(c => c.method !== 'GET');

const GRAB_OLD = { id: 1, date: '2025-06-01T00:00:00Z', eventType: 'grabbed', sourceTitle: 'Older.Release', downloadId: 'dl-a' };
const GRAB_BAD = { id: 2, date: '2026-01-01T00:00:00Z', eventType: 'grabbed', sourceTitle: 'Bad.Release', downloadId: 'dl-b' };
const IMPORT_BAD = { id: 3, date: '2026-01-02T00:00:00Z', eventType: 'downloadFolderImported', sourceTitle: 'Bad.Release', downloadId: 'dl-b' };

function radarr({ history = [GRAB_OLD, GRAB_BAD, IMPORT_BAD], movieFile = { id: 7, relativePath: 'Movie (2000).mkv', dateAdded: '2026-01-02T00:00:00Z' }, failOn } = {}) {
  return call => {
    if (failOn && call.method === failOn.method && call.path.startsWith(failOn.path)) throw new Error('private');
    if (call.path === '/api/v3/movie/42') return { id: 42, title: 'Movie', year: 2000, monitored: true, movieFile };
    if (call.path.startsWith('/api/v3/history/movie?')) {
      const eventType = new URL(call.path, 'http://x').searchParams.get('eventType');
      return eventType === '1' ? history.filter(r => r.eventType === 'grabbed') : history;
    }
    if (call.path.startsWith('/api/v3/history/failed/')) return {};
    if (call.path === '/api/v3/command') return { id: 99 };
    if (call.method === 'DELETE') return undefined;
    throw new Error('unexpected ' + call.method + ' ' + call.path);
  };
}

test('replace-release tools register only for the configured service', async () => {
  const files = { radarr: 'movie_file', sonarr: 'episode_file', lidarr: 'track_file' };
  for (const service of Object.keys(files)) {
    const f = await fixture(service, () => []);
    try {
      const tools = (await f.client.listTools()).tools;
      for (const [other, file] of Object.entries(files)) {
        for (const name of [`${other}_get_history`, `${other}_mark_failed`, `${other}_delete_${file}`, `${other}_regrab`]) {
          const tool = tools.find(t => t.name === name);
          assert.equal(Boolean(tool), other === service, name);
          if (tool && name !== `${other}_get_history`) {
            assert.equal(tool.annotations.destructiveHint, true, name);
            assert.match(tool.description, /^DESTRUCTIVE/, name);
          }
        }
      }
    } finally { await f.close(); }
  }
});

test('radarr_get_history filters by movie and event type and returns compact records newest first', async () => {
  const f = await fixture('radarr', radarr());
  try {
    const records = data(await f.call('radarr_get_history', { movieId: 42, eventType: 1, limit: 1 }));
    assert.equal(f.calls[0].path, '/api/v3/history/movie?movieId=42&eventType=1');
    assert.deepEqual(records, [{ id: 2, date: '2026-01-01T00:00:00Z', eventType: 'grabbed', sourceTitle: 'Bad.Release' }]);
  } finally { await f.close(); }
});

test('mark_failed and delete_movie_file require confirmation', async () => {
  const f = await fixture('radarr', radarr());
  try {
    for (const confirmed of [undefined, false, 'true']) {
      assert.equal((await f.call('radarr_mark_failed', { historyId: 2, confirmed })).isError, true, String(confirmed));
      assert.equal((await f.call('radarr_delete_movie_file', { movieFileId: 7, confirmed })).isError, true, String(confirmed));
    }
    assert.deepEqual(f.calls, []);
  } finally { await f.close(); }
});

test('mark_failed and delete_movie_file call the documented endpoints', async () => {
  const f = await fixture('radarr', radarr());
  try {
    assert.equal(data(await f.call('radarr_mark_failed', { historyId: 2, confirmed: true })).success, true);
    // Radarr answers this DELETE with 200 and an empty body.
    assert.equal(data(await f.call('radarr_delete_movie_file', { movieFileId: 7, confirmed: true })).success, true);
    assert.deepEqual(f.calls.map(c => `${c.method} ${c.path}`), ['POST /api/v3/history/failed/2', 'DELETE /api/v3/moviefile/7']);
  } finally { await f.close(); }
});

test('radarr_regrab is a dry run that changes nothing unless confirmed', async () => {
  const f = await fixture('radarr', radarr());
  try {
    assert.equal(data(await f.call('radarr_regrab', { movieId: 42, confirmed: false })).dryRun, true);
    const report = data(await f.call('radarr_regrab', { movieId: 42 }));
    assert.equal(report.dryRun, true);
    assert.equal(report.grab.id, 2);
    assert.deepEqual(report.confirmWith, { movieId: 42, confirmed: true, expectedHistoryId: 2 });
    assert.deepEqual(report.actions.map(a => [a.step, a.status]), [['delete_movie_file', 'planned'], ['mark_failed', 'planned'], ['search', 'planned']]);
    assert.deepEqual(report.warnings, []);
    assert.deepEqual(writes(f.calls), []);
  } finally { await f.close(); }
});

test('radarr_regrab refuses a confirmed call that does not match the approved plan', async () => {
  const f = await fixture('radarr', radarr());
  try {
    for (const [args, pattern] of [[{}, /needs expectedHistoryId/], [{ expectedHistoryId: 1 }, /plan changed/]]) {
      const result = await f.call('radarr_regrab', { movieId: 42, confirmed: true, ...args });
      assert.equal(result.isError, true);
      assert.equal(data(result).dryRun, true);
      assert.match(data(result).warnings.join(' '), pattern);
    }
    assert.deepEqual(writes(f.calls), []);
  } finally { await f.close(); }
});

test('radarr_regrab deletes the file, fails the grab it came from, then searches', async () => {
  const f = await fixture('radarr', radarr());
  try {
    const report = data(await f.call('radarr_regrab', { movieId: 42, confirmed: true, expectedHistoryId: 2 }));
    assert.deepEqual(writes(f.calls).map(c => `${c.method} ${c.path}`), ['DELETE /api/v3/moviefile/7', 'POST /api/v3/history/failed/2', 'POST /api/v3/command']);
    assert.deepEqual(f.calls.at(-1).body, { name: 'MoviesSearch', movieIds: [42] });
    assert.ok(report.actions.every(a => a.status === 'done'));
    assert.equal(report.actions[2].commandId, 99);
  } finally { await f.close(); }
});

test('radarr_regrab blocklists the grab behind the file, not a newer one', async () => {
  const inFlight = { id: 4, date: '2026-01-03T00:00:00Z', eventType: 'grabbed', sourceTitle: 'Still.Downloading', downloadId: 'dl-c' };
  const f = await fixture('radarr', radarr({ history: [GRAB_OLD, GRAB_BAD, IMPORT_BAD, inFlight] }));
  try {
    const report = data(await f.call('radarr_regrab', { movieId: 42 }));
    assert.equal(report.grab.id, 2);
    assert.match(report.warnings.join(' '), /newer grab exists \(Still\.Downloading\)/);
  } finally { await f.close(); }
});

test('radarr_regrab changes nothing when no grab matches the file', async () => {
  const manual = { ...IMPORT_BAD, downloadId: undefined };
  for (const history of [[], [GRAB_OLD], [GRAB_OLD, manual]]) {
    const f = await fixture('radarr', radarr({ history }));
    try {
      const result = await f.call('radarr_regrab', { movieId: 42, confirmed: true, expectedHistoryId: 1 });
      assert.notEqual(result.isError, true);
      const report = data(result);
      assert.equal(report.grab, null);
      assert.deepEqual(report.actions, []);
      assert.match(report.warnings[0], /No grab in Radarr history matches the file/);
      assert.deepEqual(writes(f.calls), []);
    } finally { await f.close(); }
  }
});

test('radarr_regrab uses the newest grab when there is no file on disk', async () => {
  const f = await fixture('radarr', radarr({ movieFile: null, history: [GRAB_OLD, GRAB_BAD] }));
  try {
    const report = data(await f.call('radarr_regrab', { movieId: 42 }));
    assert.equal(report.grab.id, 2);
    assert.deepEqual(report.actions.map(a => a.step), ['mark_failed', 'search']);
    assert.match(report.warnings.join(' '), /no file on disk/);
  } finally { await f.close(); }
});

test('radarr_regrab reports completed steps and stops when a step fails', async () => {
  const f = await fixture('radarr', radarr({ failOn: { method: 'POST', path: '/api/v3/history/failed/' } }));
  try {
    const result = await f.call('radarr_regrab', { movieId: 42, confirmed: true, expectedHistoryId: 2 });
    assert.equal(result.isError, true);
    assert.doesNotMatch(result.content[0].text, /private-upstream-detail/);
    assert.deepEqual(data(result).actions.map(a => a.status), ['done', 'failed', 'not_run']);
    assert.equal(f.calls.some(c => c.path === '/api/v3/command'), false);
  } finally { await f.close(); }
});

test('sonarr_regrab replaces a multi-episode file and searches every episode in it', async () => {
  const f = await fixture('sonarr', call => {
    if (call.path === '/api/v3/episode/10') return { id: 10, seriesId: 3, seasonNumber: 1, episodeNumber: 1, title: 'Pilot', monitored: true, episodeFileId: 20 };
    if (call.path === '/api/v3/episodefile/20' && call.method === 'GET') return { id: 20, relativePath: 'S01E01-E02.mkv', dateAdded: '2026-01-02T00:00:00Z' };
    // Like Sonarr, seriesId wins over episodeFileId and returns the whole series.
    if (call.path.startsWith('/api/v3/episode?seriesId=3')) return [{ id: 10, episodeFileId: 20 }, { id: 11, episodeFileId: 20 }, { id: 12, episodeFileId: 21 }];
    if (call.path === '/api/v3/episode?episodeFileId=20') return [{ id: 10, episodeFileId: 20 }, { id: 11, episodeFileId: 20 }];
    if (call.path.startsWith('/api/v3/history?')) return { records: [
      { id: 6, date: '2026-01-02T00:00:00Z', eventType: 'downloadFolderImported', sourceTitle: 'Show.S01E01E02', downloadId: 'dl-s' },
      { id: 5, date: '2026-01-01T00:00:00Z', eventType: 'grabbed', sourceTitle: 'Show.S01E01E02', downloadId: 'dl-s' },
    ] };
    if (call.path.startsWith('/api/v3/history/failed/') || call.path === '/api/v3/command') return { id: 1 };
    if (call.method === 'DELETE' && call.path === '/api/v3/episodefile/20') return undefined;
    throw new Error('unexpected ' + call.method + ' ' + call.path);
  });
  try {
    const report = data(await f.call('sonarr_regrab', { episodeId: 10, confirmed: true, expectedHistoryId: 5 }));
    const history = new URL(f.calls.find(c => c.path.startsWith('/api/v3/history?')).path, 'http://x').searchParams;
    assert.equal(history.get('episodeId'), '10');
    assert.equal(history.get('sortDirection'), 'descending');
    assert.deepEqual(writes(f.calls).map(c => `${c.method} ${c.path}`), ['DELETE /api/v3/episodefile/20', 'POST /api/v3/history/failed/5', 'POST /api/v3/command']);
    assert.deepEqual(f.calls.at(-1).body, { name: 'EpisodeSearch', episodeIds: [10, 11] });
    assert.ok(report.actions.every(a => a.status === 'done'));
  } finally { await f.close(); }
});

test('lidarr_regrab deletes every track file of the album on API v1', async () => {
  const f = await fixture('lidarr', call => {
    if (call.path === '/api/v1/album/5') return { id: 5, artistId: 3, title: 'Album', monitored: true };
    if (call.path === '/api/v1/trackfile?albumId=5') return [{ id: 30, path: '/m/1.flac', dateAdded: '2026-01-02T00:00:00Z' }, { id: 31, path: '/m/2.flac', dateAdded: '2026-01-02T00:00:00Z' }];
    if (call.path === '/api/v1/history/artist?artistId=3&albumId=5') return [
      { id: 8, date: '2026-01-01T00:00:00Z', eventType: 'grabbed', sourceTitle: 'Artist-Album-FLAC', downloadId: 'dl-l' },
      { id: 9, date: '2026-01-02T00:00:00Z', eventType: 'trackFileImported', sourceTitle: 'Artist-Album-FLAC', downloadId: 'dl-l' },
    ];
    if (call.path === '/api/v1/history/failed/8' || call.path === '/api/v1/command') return { id: 1 };
    if (call.method === 'DELETE' && /^\/api\/v1\/trackfile\/3[01]$/.test(call.path)) return undefined;
    throw new Error('unexpected ' + call.method + ' ' + call.path);
  });
  try {
    data(await f.call('lidarr_regrab', { albumId: 5, confirmed: true, expectedHistoryId: 8 }));
    assert.deepEqual(writes(f.calls).map(c => `${c.method} ${c.path}`), ['DELETE /api/v1/trackfile/30', 'DELETE /api/v1/trackfile/31', 'POST /api/v1/history/failed/8', 'POST /api/v1/command']);
    assert.deepEqual(f.calls.at(-1).body, { name: 'AlbumSearch', albumIds: [5] });
  } finally { await f.close(); }
});
