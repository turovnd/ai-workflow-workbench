import type { Brief } from '@support-desk/contracts';
import { ConflictError, type Repository } from '@support-desk/data';
import { ProviderError } from '@support-desk/knowledge';
import type { PrepareReply } from './prepare';

const failureDetails = (error: unknown) => {
  if (error instanceof ProviderError)
    return { category: error.category, providerStatus: error.status };
  return { category: error instanceof ConflictError ? 'admission' : 'worker' };
};

export const processJob = async (
  repository: Repository,
  prepareReply: PrepareReply,
  runId?: string,
) => {
  const job = await repository.claim(runId);
  if (!job) return false;

  const started = performance.now();
  const context = () => ({
    runId: job.run_id,
    attempt: job.attempts,
    durationMs: Math.round(performance.now() - started),
  });
  let brief: Brief;
  try {
    brief = await prepareReply(job.run_id, job.fence);
  } catch (error) {
    const retryable = error instanceof ProviderError && error.retryable;
    const saved = retryable
      ? await repository.retry(job.run_id, job.fence)
      : await repository.fail(
          job.run_id,
          job.fence,
          'We could not prepare a verified reply. Please try again; no response was approved.',
        );
    const event = retryable ? 'job_retry' : 'job_failed';
    console.error(
      JSON.stringify({
        event: saved ? event : 'job_fenced',
        ...context(),
        ...failureDetails(error),
      }),
    );
    return true;
  }

  const saved = await repository.complete(job.run_id, job.fence, brief);
  console.info(
    JSON.stringify({
      event: saved ? 'job_complete' : 'job_fenced',
      ...context(),
    }),
  );
  return true;
};
