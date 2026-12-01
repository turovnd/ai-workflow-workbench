import type { ZodType } from 'zod';

type FailureCategory = 'provider_network' | 'provider_http' | 'provider_output';

export class ProviderError extends Error {
  constructor(
    readonly category: FailureCategory,
    message: string,
    readonly status?: number,
  ) {
    super(message);
  }

  get retryable(): boolean {
    return (
      this.category === 'provider_network' ||
      (this.category === 'provider_http' &&
        (this.status === 429 || (this.status ?? 0) >= 500))
    );
  }
}

export const readProviderJson = <T>(schema: ZodType<T>, body: string): T => {
  let value: unknown;
  try {
    value = JSON.parse(body);
  } catch {
    throw new ProviderError(
      'provider_output',
      'The provider returned invalid JSON.',
    );
  }
  const parsed = schema.safeParse(value);
  if (!parsed.success)
    throw new ProviderError(
      'provider_output',
      'The provider response did not match the requested format.',
    );
  return parsed.data;
};
