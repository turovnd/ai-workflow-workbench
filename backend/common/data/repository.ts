import type { Pool } from 'pg';
import { createDataContext } from './context';
import { createGenerationRepository } from './repositories/generation';
import { createJobsRepository } from './repositories/jobs';
import { createLifecycleRepository } from './repositories/lifecycle';
import { createRunsRepository } from './repositories/runs';
import { createTaskApprovalsRepository } from './repositories/task-approvals';

export const createRepository = (pool: Pool) => {
  const context = createDataContext(pool);
  return {
    ...createLifecycleRepository(context),
    ...createRunsRepository(context),
    ...createJobsRepository(context),
    ...createGenerationRepository(context),
    ...createTaskApprovalsRepository(context),
  };
};

export type Repository = ReturnType<typeof createRepository>;
