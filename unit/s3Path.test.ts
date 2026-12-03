import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildRunBase } from '../utils/s3Path';

const ids = { tenant_id: 'T', project_id: 'P', repository_id: 'R', branch_id: 'B', branch_name: 'br', commit_sha: 'c1', run_id: 'r1' };

test('dev: wb/artifacts sits between the tenant and the project', () => {
  assert.equal(buildRunBase('cells/cell-001/', 'wb/artifacts/', ids), 'cells/cell-001/T/wb/artifacts/P/R/B/br/c1/r1/');
});

test('qa: no segment between the tenant and the project', () => {
  assert.equal(buildRunBase('cells/cell-001/qa/cell-001/', '', ids), 'cells/cell-001/qa/cell-001/T/P/R/B/br/c1/r1/');
});
