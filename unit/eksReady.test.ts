import { test } from 'node:test';
import assert from 'node:assert/strict';
import { waitForCluster } from '../utils/eksReady';

test('one slow call at the start no longer decides the whole run: the cluster is asked again', async () => {
  let calls = 0; const said: string[] = [];
  const ok = await waitForCluster((m) => said.push(m), { gapMs: 0, probe: async () => ++calls >= 3 });
  assert.equal(ok, true); assert.equal(calls, 3);
  assert.match(said.join('\n'), /try 1 of 4/); assert.match(said.join('\n'), /answered on try 3/);
});

test('a cluster that answers at once costs no waiting and no message', async () => {
  let calls = 0; const said: string[] = [];
  assert.equal(await waitForCluster((m) => said.push(m), { gapMs: 0, probe: async () => { calls++; return true; } }), true);
  assert.equal(calls, 1); assert.equal(said.length, 0);
});

test('a cluster that never answers is tried 4 times, then the run goes on (never throws)', async () => {
  let calls = 0; const said: string[] = [];
  assert.equal(await waitForCluster((m) => said.push(m), { gapMs: 0, probe: async () => { calls++; return false; } }), false);
  assert.equal(calls, 4); assert.match(said[said.length - 1], /after 4 tries/);
  assert.equal(await waitForCluster(() => {}, { gapMs: 0, probe: async () => { throw new Error('boom'); } }), false); // a failing probe is an answer too
});
