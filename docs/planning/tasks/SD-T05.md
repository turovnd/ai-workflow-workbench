---
id: SD-T05
type: task
is_task_of: SD-S03
---

# Real OpenRouter generation

Story: [SD-S03](../stories/SD-S03.md).

Dependencies: [SD-T04](SD-T04.md).

## Acceptance criteria

- Send the actual customer message and retrieved articles to OpenRouter.
- Validate structured output and exact source quotes; never substitute sample output on failure.
- Ask for clarification when knowledge is missing; bound time, bytes, tokens and retries.

## Evidence and status

Verified locally with OpenRouter / openai/gpt-4.1-mini: three requests completed, including a source-backed reply and a missing-policy clarification. The instruction was tightened after observing unsupported assumptions. Unit tests cover fabricated quotes, bounded response bytes, provider rejection and interrupted responses. This is a small live check, not a general model-quality benchmark.

Hosted verification on 2026-11-17: one preview request and two production requests completed with OpenRouter. Production covered an expired sign-in link and an unsupported retention-policy question. Both jobs finished in one provider attempt; the latter asked for clarification without promising a retention period. Source review, edited approval, internal escalation and persistence after reload were verified through the public UI.

- [backend/common/knowledge/openrouter/index.ts](../../../backend/common/knowledge/openrouter/index.ts)
- [backend/common/knowledge/openrouter/transport.ts](../../../backend/common/knowledge/openrouter/transport.ts)

A [separate two-ticket evaluation](../../reply-evaluation.md) records the inputs, review criteria and excerpts from live model replies. The sign-in case passed citation checks and still needed an edit to reflect the customer’s message.

Verification locations:

- [backend/tests/common/knowledge/provider.unit.test.ts](../../../backend/tests/common/knowledge/provider.unit.test.ts)
- [backend/tests/common/data/repositories/generation.integration.test.ts](../../../backend/tests/common/data/repositories/generation.integration.test.ts)
