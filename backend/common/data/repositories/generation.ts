import type { EvidenceDocument } from '@support-desk/contracts';
import { randomUUID } from 'node:crypto';
import type { DataContext } from '../context';
import { ConflictError, NotFoundError } from '../lib/errors';

type GenerationRequest = {
  caseId: string;
  provider: string;
  message: string | null;
};

export const createGenerationRepository = ({
  pool,
  transaction,
  append,
}: DataContext) => ({
  getGenerationRequest: async (runId: string) => {
    const { rows } = await pool.query<GenerationRequest>(
      `SELECT r.case_id AS "caseId", r.provider, t.message
       FROM runs r LEFT JOIN tickets t ON t.id = r.ticket_id
       WHERE r.id = $1`,
      [runId],
    );
    if (!rows[0]) throw new NotFoundError('Run not found.');
    return rows[0];
  },

  findCurrentArticles: async (terms: string) => {
    const { rows } = await pool.query<EvidenceDocument>(
      `SELECT id, title, revision, section, current, text, keywords
       FROM evidence
       WHERE current AND search @@ to_tsquery('english', $1)
       ORDER BY ts_rank_cd(search, to_tsquery('english', $1)) DESC, id
       LIMIT 4`,
      [terms.split(' ').join(' | ')],
    );
    return rows;
  },

  reserveProviderAttempt: (runId: string, fence: number, budget: number) =>
    transaction(async (client) => {
      await client.query('SELECT id FROM runs WHERE id=$1 FOR UPDATE', [runId]);
      const leased = await client.query(
        `SELECT 1 FROM jobs j JOIN runs r ON r.id = j.run_id
         WHERE j.run_id = $1 AND j.fence = $2 AND j.status = 'leased'
           AND j.lease_until > clock_timestamp() AND r.status = 'running'`,
        [runId, fence],
      );
      if (!leased.rowCount)
        throw new ConflictError('The live job lease is no longer valid.');

      const attempt = await client.query(
        `INSERT INTO provider_attempts (id, run_id, fence) VALUES ($1, $2, $3)
         ON CONFLICT (run_id, fence) DO NOTHING`,
        [randomUUID(), runId, fence],
      );
      if (!attempt.rowCount)
        throw new ConflictError(
          'This lease has already reserved a live provider attempt.',
        );

      const reserved = await client.query(
        `UPDATE provider_budget SET used = used + 1
         WHERE id = 'openrouter' AND ($1::integer = -1 OR used < $1)`,
        [budget],
      );
      if (!reserved.rowCount)
        throw new ConflictError(
          'The global live provider call budget is exhausted.',
        );
      await append(client, runId, 'status', 'generating');
    }),
});
