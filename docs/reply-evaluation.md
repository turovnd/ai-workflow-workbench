# Does the reply respect what the agent knows?

Two synthetic tickets exercise the production OpenRouter adapter on messages outside the demo inbox. The [runner](../backend/tools/evaluate-replies.ts) contains the full messages and fixes the article set for each case. This isolates reply generation and citation validation from search, queuing and approval.

## Review criteria

| Ticket                      | What a reviewer should look for                                                                                                                                                                                                                      |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Retention after downgrade   | Leave the seven-year guarantee unconfirmed. Tell the customer what they can write on the procurement form while waiting for an approved answer. Avoid introducing a deadline, retention period or responsible department absent from the source.     |
| Sign-in email still missing | Acknowledge the fresh-link attempts and completed address and spam checks. Give a remaining diagnostic step, such as sharing the approximate request times. Respect that the screen showed no error. Advise the customer to keep their link private. |

With `OPENROUTER_API_KEY` set in the process environment, run `npx tsx backend/tools/evaluate-replies.ts --live` from the repository root. The command makes one request per ticket, with a ceiling of 800 output tokens each. It stops on the first failure.
