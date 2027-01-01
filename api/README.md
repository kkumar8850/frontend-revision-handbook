# AI scoring API

Marks a mock interview answer with Claude, and reviews the English in the English mock interview. The site works without it: while `AI_URL` in `ai_config.js` is empty, nothing about it is shown.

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

## The English review

Each person gets one free session, so people sign in with Google. Until this is set up, the English interview works without a sign-in and without a review.

1. In the [Google Cloud console](https://console.cloud.google.com/), create a project, open **Google Auth Platform** and fill in the app name and your email. Choose **External**, and publish the app. No extra permissions (scopes) are needed.
2. Create a **client** of the type **Web application**. Under **Authorised JavaScript origins**, add `https://interviewrevision.in` and `https://www.interviewrevision.in`. Redirect addresses stay empty.
3. Put the client ID, ending in `.apps.googleusercontent.com`, into `GOOGLE_ID` in `ai_config.js` **and** `GOOGLE_CLIENT_ID` in `wrangler.jsonc`. It isn't a secret. The client secret isn't needed: don't put it anywhere.
4. Publish both, then do an interview with your own account.

`ENGLISH_FREE` is the number of free sessions for each person, and `ENGLISH_DAILY` the number of reviews for everybody a day. A session counts only when its review is ready. The record of each person already has a field for paid sessions, but nothing fills it yet.

## Limits

All in `wrangler.jsonc`: 30 answers a minute and 60 a day for one visitor, 2,000 a day for everybody, 4,000 characters an answer. Several people behind one office network count as one visitor.

## What is stored

Nothing about the answers. For the English interview: a scrambled Google account number, the number of used sessions, logins for 30 days, and the finished review for one day. The daily counter keeps a number for each visitor under a hash that changes every day, and deletes it after two days.

## Tests

`node --test tests/api.test.js tests/english.test.js` runs the Worker with a fake Claude. It checks the limits, the errors and that the key never leaves the server. It doesn't check how well Claude marks: do that with `node --env-file=.env tools/ai_check.js`, which sends the answers in `tests/answers.js` and `tests/reversed.js` to the real API and costs a few cents. Keep `.env` out of git.
