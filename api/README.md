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

`ENGLISH_FREE` is the number of free sessions for each person, and `ENGLISH_DAILY` the number of free reviews for everybody a day. Paid sessions don't count there. A session counts only when its review is ready. The people in `ADMINS` can do any number of test sessions, up to 50 a day.

## The voice

**Listen to it** in an English review reads the better answer with a natural voice, from Cloudflare Workers AI (`say.js`). There's nothing to set up. The text comes from the saved review, and each browser keeps the sound, so hearing it again costs nothing.

Cloudflare gives some of this for free every day. With `aura-1` that's about 10 answers. On the free Workers plan, listeners after that hear the browser's own voice until the next day. On the paid plan it costs about $0.015 for 1,000 characters, and `VOICE_DAILY` is the limit for everybody.

## Payments

Payments are off until the keys below are set. The page then says that they open soon. `PACKS` in `wrangler.jsonc` decides what is charged, and `PACKS` in `ai_config.js` is what the page shows. A test checks that they're the same.

**Try it first, without real money.**

1. Make a [Razorpay](https://dashboard.razorpay.com/) account. In **Test mode**, open Account & Settings, API keys, and generate a key.
2. In Cloudflare, open the Worker `interview-revision-api`, Settings, Variables and Secrets. Add these, each with the type **Secret**:
   - `RAZORPAY_KEY_ID`, starting with `rzp_test_`
   - `RAZORPAY_KEY_SECRET`
   - `PAY_TESTERS`, your own Google email address. With test keys nobody else can buy, because a test payment costs nothing.
3. Sign in on the site with that address, open English sessions and pay with one of Razorpay's test cards or `success@razorpay` as the UPI ID.

**Go live.**

1. Finish Razorpay's KYC. It asks for links to the contact, pricing, terms, privacy and refund pages. They're all in the footer.
2. In Razorpay, under Payment Capture, choose automatic capture. Under Webhooks, add `https://interview-revision-api.kkumar8850.workers.dev/razorpay` with the events `order.paid` and `refund.processed`, and a long random secret.
3. In Cloudflare, replace the two keys with the live ones, and add the webhook's secret as `RAZORPAY_WEBHOOK_SECRET`.
4. Buy one pack yourself, check that the sessions arrive, and refund it in the Razorpay dashboard. The sessions disappear again.

To give money back, refund the full payment in the Razorpay dashboard. A part refund leaves the sessions as they are. To stop selling, delete `RAZORPAY_KEY_SECRET`.

## The list of users

`/admin/` on the site shows all users, their number of interviews and sessions, and the sales. It never shows answers. It needs a D1 database, which is free at this size.

1. In the Cloudflare dashboard, open **Storage & Databases**, **D1 SQL database**, **Create Database**. Name it `interview-revision`.
2. Copy its **Database ID** into `d1_databases` in `wrangler.jsonc`, and publish. The tables are made by themselves.
3. In the Worker's Settings, under Variables and Secrets, add the **Secret** `ADMINS` with your Google email address. Several addresses are separated by commas.
4. Sign out on the site, sign in again and open the **Users** tab of your dashboard.

Every change in a person's record is copied there. People from before the database appear the next time they sign in or finish an interview. When somebody deletes their account, the name, email and profile are removed from the list too. Only the payments stay.

## Limits

All in `wrangler.jsonc`: 30 answers a minute and 60 a day for one visitor, 2,000 a day for everybody, 4,000 characters an answer. Several people behind one office network count as one visitor.

## What is stored

One record for each person who signed in, under a scrambled Google account number: name, email, profile, logins for 30 days, used and bought sessions, payments, and the last 200 interviews with answers and feedback. People can download and delete it on their profile page. After that only the scrambled number, the sessions and the payments are left.

The list of users (D1) has a copy of the name, email, profile, numbers and payments, without answers.

Without a sign-in nothing is stored. The daily counter keeps a number for each visitor under a hash that changes every day, and deletes it after two days.

## Tests

`node --test tests/api.test.js tests/english.test.js tests/account.test.js` runs the Worker with a fake Claude, Google and Razorpay. It checks the limits, the errors and that the key never leaves the server. It doesn't check how well Claude marks: do that with `node --env-file=.env tools/ai_check.js`, which sends the answers in `tests/answers.js` and `tests/reversed.js` to the real API and costs a few cents. Keep `.env` out of git.
