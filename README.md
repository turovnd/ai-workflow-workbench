# Support Desk

Can an agent promise a customer that their records will be deleted after two years? A fluent answer is easy to generate. The agent needs to know whether anyone has actually approved that policy.

Support Desk prepares an editable reply from the customer’s message and the current help articles. The agent opens the sources, checks what the draft promises and approves the exact wording saved in the ticket history.

[Open the demo](https://turovnd-support-desk.vercel.app) · [API documentation](https://turovnd-support-desk.vercel.app/docs) · [Project docs](docs/README.md)

![An approved sign-in reply beside the current help article, with the exact edited wording saved in the ticket history](docs/images/reviewed-reply.jpg)

## Try two requests

Choose **Try the demo** to open a private workspace with 18 synthetic tickets. Choose a request from the inbox, then select **Prepare reply** to run OpenRouter.

| Request                         | What to check                                                                                                                                                                                                                                                                 |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Help a customer sign in**     | The customer opened the link half an hour after requesting it. Open the cited article and check the expiration time and what requesting a new link does to saved work. Edit and save the draft, then select **Review & approve**. The resolved ticket preserves your wording. |
| **Review a retention question** | The customer asks for a two-year guarantee. The articles contain no approved retention schedule. Review the clarification and select **Reply + escalation** to record the need for an internal policy review.                                                                 |

Approval saves the reviewed reply internally. The demo uses synthetic customers and does not send email.

## Engineering decisions

- **Human approval is the write boundary.** Draft edits use optimistic version checks. Approval, history and optional internal escalation commit in one database transaction; an idempotency receipt makes a repeated approval safe.
- **The database owns job state.** Creation persists the request and job together. Vercel Queues wakes the worker; a scheduled scan recovers missed notifications and expired leases. Fences reject late worker writes. External model calls can still be billed more than once after a crash.
- **Grounding is inspectable.** PostgreSQL full-text search retrieves current synthetic articles. Model output is validated against a strict schema and exact source quotations. This verifies citations, not the truth of every generated sentence; a person still reviews the reply.
- **A small corpus does not need a vector database.** Retrieval is topic-guided because this MVP starts from seeded tickets. It is not a general help-desk ingestion or knowledge-management system.
- **Independent deployment.** React, Fastify and a private worker run as Vercel services with a separate Neon PostgreSQL database. Docker runs the same API and job processor locally. No dependency on Feedback Desk.

In a [two-ticket model check](docs/reply-evaluation.md), the draft correctly withheld a retention promise and repeated a diagnostic question the customer had already answered. The second case shows what a reviewer still has to catch. See [architecture](docs/architecture.md) for transaction boundaries and [limits](docs/limits.md) for the scope of the demo.

## Run locally

Requires Node 24, npm and Docker Compose.

```sh
cp -n .env.example .env
# Replace POSTGRES_PASSWORD in .env with a URL-safe local password.
docker compose --profile local up --build --wait -d
```

Open `http://127.0.0.1:4173`. Local development defaults to an explicitly labelled sample provider so automated tests do not incur AI charges. To use real analysis, configure OpenRouter as described in [setup](docs/setup.md). There is no automatic fallback from OpenRouter to sample output.

```text
frontend/                  React pages, reusable components, API client and tests
backend/modules/api/       Fastify routes, schemas and HTTP concerns
backend/modules/worker/    Queue consumers and local worker loop
backend/common/            Contracts, data access, knowledge, configuration and queue transport
backend/migrations/        Ordered PostgreSQL migrations
backend/tests/             Tests mirroring backend ownership
```

[Planning: epics → stories → tasks](docs/planning/README.md) · [Testing](docs/testing.md) · [Deployment](docs/vercel.md)

Built independently with AI assistance and synthetic data. UI primitives come from shadcn/ui; attribution is in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
