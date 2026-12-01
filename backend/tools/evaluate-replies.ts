import {
  cases,
  createOpenRouterGenerator,
  documents,
} from '@support-desk/knowledge';

const model = 'openai/gpt-4.1-mini';
const tickets = [
  {
    name: 'Retention after downgrade',
    topic: 'retention-gap',
    articles: [],
    message:
      'We are moving from the enterprise plan to the standard plan. Our procurement form asks whether historical approval records will remain available for seven years after the downgrade. Can I tick yes? If you cannot confirm it today, what should I tell procurement?',
  },
  {
    name: 'Sign-in email still missing',
    topic: 'account-access',
    articles: ['signin-r3', 'email-r2'],
    message:
      'I requested a fresh sign-in email twice this afternoon. I checked the address against the one on my account and searched my spam folder. No email arrived and the screen shows no error. A colleague suggested forwarding my last sign-in link to support. What information would actually help you investigate?',
  },
] as const;

if (process.argv[2] !== '--live' || !process.env.OPENROUTER_API_KEY)
  throw new Error(
    'Supply OPENROUTER_API_KEY and pass --live to run two paid requests.',
  );

const generate = createOpenRouterGenerator({
  apiKey: process.env.OPENROUTER_API_KEY,
  model,
  maxTokens: 800,
});

for (const item of tickets) {
  const topic = cases.find(({ id }) => id === item.topic);
  if (!topic) throw new Error('Unknown evaluation topic.');
  const articles = item.articles.map((articleId) => {
    const article = documents.find(
      ({ id, current }) => id === articleId && current,
    );
    if (!article)
      throw new Error('Evaluation article is missing or superseded.');
    return article;
  });
  const result = await generate(
    { ...topic, description: item.message },
    articles,
  );
  console.log(
    JSON.stringify(
      {
        ticket: item.name,
        model,
        reply: result.reply,
        citations: result.citations.map(({ id, revision, quote }) => ({
          id,
          revision,
          quote,
        })),
      },
      null,
      2,
    ),
  );
}
