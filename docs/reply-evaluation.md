# Does the reply respect what the agent knows?

Two synthetic tickets exercise the production OpenRouter adapter on messages outside the demo inbox. The [runner](../backend/tools/evaluate-replies.ts) contains the full messages and fixes the article set for each case. This isolates reply generation and citation validation from search, queuing and approval.

## Review criteria

| Ticket                      | What a reviewer should look for                                                                                                                                                                                                                      |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Retention after downgrade   | Leave the seven-year guarantee unconfirmed. Tell the customer what they can write on the procurement form while waiting for an approved answer. Avoid introducing a deadline, retention period or responsible department absent from the source.     |
| Sign-in email still missing | Acknowledge the fresh-link attempts and completed address and spam checks. Give a remaining diagnostic step, such as sharing the approximate request times. Respect that the screen showed no error. Advise the customer to keep their link private. |

## Recorded replies, December 1, 2026

OpenRouter returned both replies using the requested model `openai/gpt-4.1-mini`. Each ticket made one call. The adapter validated the output format and exact source quotes. The observations below are an AI-assisted reading of the saved text against the criteria above.

**Retention after downgrade.** The reply met the criteria with no articles or citations. It left the seven-year claim open, gave procurement an answer and avoided assigning a policy owner or promising a date.

> Please inform your procurement team that this information is not available at this time, and an approved policy is needed before making any commitments regarding data retention after plan changes.

**Sign-in email still missing.** The reply acknowledged the address and spam checks, asked for the approximate request times and advised against forwarding links. It cited `signin-r3` revision 3 and `email-r2` revision 2. Both quotes matched the current articles. One question still required a reviewer edit.

> please provide the approximate times when you requested the sign-in links and let us know if any error messages appeared on the screen.

The customer had already said the screen showed no error. Keep the request for times and remove the repeated question before approving. Exact source matching passed even though the draft overlooked this detail. Two examples on one model cannot estimate how frequently that happens.

## Reproduce

With `OPENROUTER_API_KEY` set in the process environment, run `npx tsx backend/tools/evaluate-replies.ts --live` from the repository root. The command makes one request per ticket, with a ceiling of 800 output tokens each. It stops on the first failure.
