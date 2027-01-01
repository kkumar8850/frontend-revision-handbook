// The address of the scoring API, for example 'https://interview-revision-api.your-name.workers.dev/score'. Setup: api/README.md.
// While it's empty, the site doesn't show the AI check and the privacy page doesn't mention it.
const AI_URL='https://interview-revision-api.kkumar8850.workers.dev/score';
const PACKS=[{id:'p5',n:5,rs:99}];   // English sessions to buy, and the price in rupees. Keep it the same as PACKS in api/wrangler.jsonc, which decides what is charged
// For the English interview: the client ID of the Google sign-in, ending in .apps.googleusercontent.com. It isn't a secret. Setup: api/README.md.
// While it's empty, nobody has to sign in, and the English interview has no AI review.
const GOOGLE_ID='546135692491-939ovi0906dkbq6qc29laulk2rl46mfr.apps.googleusercontent.com';
