import { createReplyPreparer } from '@support-desk/worker/prepare';
import { createRepository } from '@support-desk/data';
import { buildBrief, ProviderError } from '@support-desk/knowledge';
import { processJob } from '@support-desk/worker/process';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pool } from '../../common/data/helpers';

test('transient provider failures retry through a fresh lease, then duplicate delivery is a no-op', async () => {
  let calls = 0;
  const repository = createRepository(pool);
  const prepareReply = createReplyPreparer(repository, {
    generate: async (ticket, evidence) => {
      calls++;
      if (calls === 1)
        throw new ProviderError(
          'provider_http',
          'Temporary provider failure',
          503,
        );
      return buildBrief(ticket, evidence);
    },
    budget: -1,
  });
  const { workspaceId } = await repository.createSession();
  const id = await repository.createRun(
    workspaceId,
    'account-access',
    null,
    'openrouter',
  );
  await processJob(repository, prepareReply, id);
  assert.equal(await repository.isPending(id), true);
  await pool.query('UPDATE jobs SET available_at=now() WHERE run_id=$1', [id]);
  await processJob(repository, prepareReply, id);
  assert.equal((await repository.getRun(workspaceId, id)).status, 'ready');
  assert.equal(await processJob(repository, prepareReply, id), false);
  assert.equal(calls, 2);
});

test('invalid provider output is diagnosable without logging customer data or retrying', async (t) => {
  const errors = t.mock.method(console, 'error', () => undefined);
  let calls = 0;
  const repository = createRepository(pool);
  const prepareReply = createReplyPreparer(repository, {
    generate: async () => {
      calls++;
      throw new ProviderError(
        'provider_output',
        'Private text copied from an invalid response',
      );
    },
    budget: -1,
  });
  const { workspaceId } = await repository.createSession();
  const id = await repository.createRun(
    workspaceId,
    'account-access',
    null,
    'openrouter',
  );
  await processJob(repository, prepareReply, id);
  const run = await repository.getRun(workspaceId, id);
  assert.equal(run.status, 'failed');
  assert.equal(run.brief, null);
  assert.equal(await processJob(repository, prepareReply, id), false);
  assert.equal(calls, 1);
  assert.equal(errors.mock.callCount(), 1);
  const event = JSON.parse(errors.mock.calls[0].arguments[0]);
  assert.deepEqual(event, {
    event: 'job_failed',
    category: 'provider_output',
    runId: id,
    attempt: 1,
    durationMs: event.durationMs,
  });
  assert.ok(Number.isInteger(event.durationMs) && event.durationMs >= 0);
});
