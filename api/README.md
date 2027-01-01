# AI scoring API

Marks a mock interview answer with Claude. The site works without it: while `AI_URL` in `ai_config.js` is empty, nothing about it is shown.

**It's running** as `interview-revision-api` on Cloudflare. Cloudflare publishes this folder from GitHub whenever `main` changes. The key is the secret `ANTHROPIC_API_KEY` under Settings, and editing it there is how to change it.

## Set it up from scratch

You need a free [Cloudflare](https://dash.cloudflare.com/sign-up) account and an API key from the [Claude Console](https://platform.claude.com/).

1. In the Claude Console, **set a monthly spend limit first**. That is the last safety net if everything below fails.
2. From this folder:

       npx wrangler@4 login
       npx wrangler@4 deploy
       npx wrangler@4 secret put ANTHROPIC_API_KEY

   Paste the key when wrangler asks for it. **Never put it in a file or in the site's code.**
3. `deploy` prints an address. Put it into `AI_URL` in `ai_config.js`, with `/score` at the end, build and publish.
4. Do a short mock interview and press **Check my answers with AI**.

`npx wrangler@4 tail` shows errors while they happen. To switch it off, empty `AI_URL`, or run `npx wrangler@4 delete`.

## Limits

All in `wrangler.jsonc`: 30 answers a minute and 60 a day for one visitor, 2,000 a day for everybody, 4,000 characters an answer. Several people behind one office network count as one visitor.

## What is stored

Nothing about the answers. The daily counter keeps a number for each visitor under a hash that changes every day, and deletes it after two days.

## Tests

`node --test tests/api.test.js` runs the Worker with a fake Claude. It checks the limits, the errors and that the key never leaves the server. It doesn't check how well Claude marks: do that with `node --env-file=.env tools/ai_check.js`, which sends the answers in `tests/answers.js` and `tests/reversed.js` to the real API and costs a few cents. Keep `.env` out of git.
