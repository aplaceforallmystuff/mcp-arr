import assert from 'node:assert/strict';
import test from 'node:test';
import { fixture, data } from './helpers/mock-mcp.mjs';

// Radarr answers DELETE /queue/{id} with 200 and an empty body.
test('radarr_delete_queue_item succeeds when the service returns an empty body', async () => {
  const f = await fixture('radarr', () => undefined);
  try {
    const result = await f.call('radarr_delete_queue_item', { queueId: 5, blocklist: true });
    assert.notEqual(result.isError, true, result.content[0].text);
    assert.equal(data(result).success, true);
    assert.equal(f.calls[0].method, 'DELETE');
    assert.match(f.calls[0].path, /^\/api\/v3\/queue\/5\?/);
  } finally { await f.close(); }
});
