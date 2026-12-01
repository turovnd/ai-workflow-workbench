import type { Brief } from '@support-desk/contracts';
import { NotFoundError, type Repository } from '@support-desk/data';
import {
  buildBrief,
  cases,
  type ReplyGenerator,
} from '@support-desk/knowledge';

type LiveProvider = { generate: ReplyGenerator; budget: number };

export type PrepareReply = (runId: string, fence: number) => Promise<Brief>;

export const createReplyPreparer =
  (repository: Repository, live?: LiveProvider): PrepareReply =>
  async (runId, fence) => {
    const request = await repository.getGenerationRequest(runId);
    const topic = cases.find(({ id }) => id === request.caseId);
    if (!topic) throw new NotFoundError('Ticket topic not found.');

    const articles = await repository.findCurrentArticles(topic.query);
    const ticket = {
      ...topic,
      description: request.message ?? topic.description,
    };

    if (request.provider === 'deterministic')
      return buildBrief(ticket, articles);
    if (request.provider !== 'openrouter' || !live)
      throw new Error('The requested reply provider is unavailable.');

    await repository.reserveProviderAttempt(runId, fence, live.budget);
    return live.generate(ticket, articles);
  };
