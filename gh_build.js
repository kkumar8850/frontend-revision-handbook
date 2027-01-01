// Builds the GitHub Pages version: shared app.css / app.js and one pre-rendered page per route.
const fs = require('fs'), path = require('path');
const D = __dirname + '/', OUT = D + '_site/';
const GA_ID = (process.env.GA_ID || 'GTM-WQ4LP96G').trim();   // Google tag for Google Analytics 4
const GA = /^(G|GTM)-[A-Z0-9]+$/.test(GA_ID) ? (GA_ID.startsWith('GTM-')
  ? `<script async src="https://www.googletagmanager.com/gtm.js?id=${GA_ID}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());</script>`
  : `<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA_ID}');</script>`) : '';
const html = fs.readFileSync(D + 'index.html', 'utf8');
const SEO = new Function(fs.readFileSync(D + 'seo.js', 'utf8') + '\nreturn Object.assign(SEO,{__q:qTitle});')();
// Use the shorter title when the full one would be cut off in search results (over 60 characters).
const fit = (full, short) => full.length > 60 ? short : full;
const DESC = new Function(fs.readFileSync(D + 'descriptions.js', 'utf8') + '\nreturn DESC;')();
const { ROLES, PAGES, PLANS, TRACKS, homeHTML, subjectHTML, trackOf, trackStats, navHTML, moduleHTML, kindOf, bandHTML, hueOf, footer, mockPageHTML, talkPageHTML, accPageHTML, sayHTML, MOCK_FAQ, PROBS, PR_LANG, prRoute, prTitle, PR_HUB_TITLE, prHubDesc, codeHubHTML, codePageHTML, prRelHTML, compilerHTML, PR_IDE_TITLE, PR_IDE_DESC, PR_PATTERNS, PR_LIST_TITLE, prListDesc, dsaListHTML } = new Function(['ai_config.js', 'pages.js', 'roles.js', 'mock_samples.js', 'mocks.js', 'english_bank.js', 'english_pages.js', 'account_pages.js', 'problems.js', 'solutions.js', 'sample_db.js', 'java_run.js', 'coding_pages.js', 'pviz.js', 'pfilm.js', 'pkit.js', 'pscenes.js'].map(f => fs.readFileSync(D + f, 'utf8')).join('\n') + '\nreturn { ROLES, PAGES, PLANS, TRACKS, homeHTML, subjectHTML, trackOf, trackStats, navHTML, moduleHTML, kindOf, bandHTML, hueOf, footer, mockPageHTML, talkPageHTML, accPageHTML, sayHTML, MOCK_FAQ, PROBS, PR_LANG, prRoute, prTitle, PR_HUB_TITLE, prHubDesc, codeHubHTML, codePageHTML, prRelHTML, compilerHTML, PR_IDE_TITLE, PR_IDE_DESC, PR_PATTERNS, PR_LIST_TITLE, prListDesc, dsaListHTML };')();

// 1. Split the artifact build into shared assets
const sStart = html.indexOf('<script>\n{'), sEnd = html.indexOf('</script>', sStart);
const fullJs = html.slice(sStart + '<script>'.length, sEnd).trim() + '\n';   // the single-file app's script, kept for reference
// The site gets a smaller app.js: lesson text loads per module from data/, and d3 loads only on pages with visuals (see split.js).
const appJs = require('./split.js')(D, OUT).app;
const nonScript = html.slice(0, sStart) + html.slice(sEnd + 9);
// The fonts are served from this site (fonts/), not from Google Fonts, so pages don't wait on another server.
const fontCss = fs.readFileSync(D + 'fonts/fonts.css', 'utf8').trim();
const css = fontCss + '\n' + [...nonScript.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1].trim()).join('\n');
const shellA = nonScript.indexOf('<header class="topbar">'), mainOpen = nonScript.indexOf('<main class="main" id="main">', shellA);
const shellNav = nonScript.slice(shellA, mainOpen);

// 2. Load lesson data the same way the app does
let src = ['part2.js', 'part3.js', 'part5a.js', 'part5b.js', 'merge.js', 'ext_html.js', 'ext_js1.js', 'ext_js2.js', 'ext_next.js', 'ext_sd.js', 'ext_react.js', 'ext_rest1.js', 'ext_rest2.js', 'ext_new.js', 'answers.js', 'guides.js'].map(f => fs.readFileSync(D + f, 'utf8')).join('\n');
const eng = fs.readFileSync(D + 'engine.js', 'utf8');
src += '\n' + eng.slice(eng.indexOf('const GROUPS='), eng.indexOf('const OPEN=new Set()')) + '\nmodule.exports=M;module.exports.MC=MC;';
const TMP = require('os').tmpdir() + '/ghdata.js';
fs.writeFileSync(TMP, src);
delete require.cache[TMP];
const M = require(TMP);
M.forEach(m => { m.cards = m.secs.flatMap(x => (x.cards || []).map(c => ({ f: c[0], b: c[1], k: x.k, h: x.h }))); });
// {n} in a hand-written description becomes the live count for that page, so numbers never go stale.
const COUNT = {};
M.forEach(m => { COUNT[m.id] = m.secs.length; COUNT['questions-' + m.id] = m.secs.reduce((a, x) => a + x.iq.length, 0); COUNT['quiz-' + m.id] = m.quiz.length; COUNT['cards-' + m.id] = m.cards.length; });
const fillN = (id, d) => { if (!d.includes('{n}')) return d; if (COUNT[id] == null) throw new Error('No count for {n} in description of ' + id); return d.replace(/\{n\}/g, COUNT[id]); };

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const text = h => String(h || '').replace(/<\/?(code|b|i|em|strong|span|a)[^>]*>/g, '').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/\s+/g, ' ').replace(/\s+([,.;:)])/g, '$1').replace(/\(\s+/g, '(').trim();
const clip = (s, n = 155) => { if (s.length <= n) return s; const c = s.slice(0, n - 1); return c.slice(0, c.lastIndexOf(' ')).replace(/[,.;:]$/, '') + '…'; };
const SITE = 'Interview Revision';

// Question levels. A lesson whose questions and levels don't line up would show wrong levels, so the build stops.
const { LV, lvChip } = new Function(fs.readFileSync(D + 'levels.js', 'utf8') + '\nreturn { LV, lvChip };')();
for (const s of M.flatMap(m => m.secs)) if ((LV[s.id] || '').length !== (s.iq || []).length) throw new Error(`levels.js: ${s.id} has ${(s.iq || []).length} questions but ${(LV[s.id] || '').length} levels`);

// A content hash in the URL, so browsers never run a cached app.js with newer pages.
const ver = s => require('crypto').createHash('sha256').update(s).digest('hex').slice(0, 10);
const modOf = id => { const k = id.replace(/^(questions|quiz|cards)-/, ''), m = M.find(y => y.id === k || y.secs.some(s => s.id === id)); return m && m.id; };
const OG = ['og-image.png?v=4', SITE + ': lessons and a voice mock interview for frontend, backend, DevOps and testing'];
// Quizzes and flashcards are practice tools with little text of their own, and lessons and questions pages cover the same ground.
// They stay on the site but out of search results and the sitemap, so search engines spend their time on the pages that answer something.
// The feedback page is a form, and the account pages are empty without a sign-in, so they stay out of search results too.
const noindex = id => /^(quiz|cards)-/.test(id) || ['feedback', 'dashboard', 'interview-history', 'profile', 'admin'].includes(id);
function page({ id, title, desc, body, depth, ld, cur, og = OG }) {
  desc = DESC[id] ? fillN(id, DESC[id]) : desc;
  const R = depth ? '../' : './';
  const canon = '__SITE_URL__' + (id === 'home' ? '' : id + '/');
  const nav = shellNav.replace('href="#home"', `href="${R}"`).replace('href="#dashboard"', `href="${R}dashboard/"`).replace(/(<nav class="tnav"[^>]*>)/, (_, n) => n + navHTML(x => R + x + '/', cur || id));
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canon}">
<meta name="robots" content="${noindex(id) ? 'noindex' : 'index'}, follow">
<meta name="route" content="${id}">
<meta property="og:type" content="${id === 'home' ? 'website' : 'article'}">
<meta property="og:site_name" content="${SITE}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canon}">
<meta property="og:image" content="__SITE_URL__${og[0]}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(og[1])}">
<meta property="og:locale" content="en_IN">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="__SITE_URL__${og[0]}">
<meta name="theme-color" content="#0f172a">
<link rel="icon" href="${R}favicon.ico" sizes="48x48">
<link rel="icon" href="${R}favicon.svg" type="image/svg+xml">
<link rel="icon" href="${R}icon-192.png" sizes="192x192" type="image/png">
<link rel="apple-touch-icon" href="${R}apple-touch-icon.png">
<link rel="manifest" href="${R}site.webmanifest">
${GA}
<script>try{var t=localStorage.getItem('fe-theme');if(t==='light'||t==='dark'){document.documentElement.setAttribute('data-ui',t);document.documentElement.style.colorScheme=t}}catch(e){}</script>
<link rel="preload" href="${R}fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${R}app.css?v=${ver(css)}">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body data-page="${kindOf(M, id)}">
${nav}<main class="main" id="main"${modOf(id) ? ` style="--mc:${M.MC(modOf(id))}"` : ''}>
${body}
${footer(x => R + x + '/', id)}
</main>
</div>
<script defer src="${R}app.js?v=${ver(appJs)}"></script>
</body>
</html>
`;
}
const crumbsLd = items => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: '__SITE_URL__' + u })) });
// Sitemap dates: lastmod.json keeps a hash of each page's content, and the date moves only when that content changes.
// Run the build and commit lastmod.json together with content changes.
const LM = D + 'lastmod.json', lastmod = fs.existsSync(LM) ? JSON.parse(fs.readFileSync(LM, 'utf8')) : {}, today = process.env.LASTMOD || new Date().toISOString().slice(0, 10), dates = {};
const stamp = (id, s) => {
  const h = ver((s.match(/<title>.*?<\/title>/) || [''])[0] + s.slice(s.indexOf('<main'), s.indexOf('</main>')).replace(/<!--rel-->[\s\S]*?<!--\/rel-->|<footer[\s\S]*/g, ''));
  // LASTMOD_KEEP=1 is for design-only changes: the hash moves on but the date stays.
  dates[id] = lastmod[id] && (lastmod[id][0] === h || process.env.LASTMOD_KEEP) ? [h, lastmod[id][1]] : [h, today];
};
const write = (id, s) => { stamp(id, s); const f = id === 'home' ? OUT + 'index.html' : OUT + id + '/index.html'; fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const L = (R, id) => R + (id === 'home' ? '' : id + '/');
const pnav = (a, b) => `<nav class="pnav">${a ? `<a href="${a[0]}"><span>${a[1]}</span><b>${esc(a[2])}</b></a>` : ''}${b ? `<a href="${b[0]}"><span>${b[1]}</span><b>${esc(b[2])}</b></a>` : ''}</nav>`;

// Links to the rest of the module, so every page can be reached without JavaScript. The app replaces this with its sidebar.
const rel = (m, cur) => {
  const li = (id, t) => id === cur ? '' : `<li><a href="../${id}/">${esc(t)}</a></li>`;
  return `<!--rel--><nav class="sec" aria-label="More in this module"><h2 class="lh">More in ${esc(m.title)}</h2><ul>${m.secs.map(s => li(s.id, s.h)).join('')}${li('questions-' + m.id, m.title + ' interview questions')}${li('quiz-' + m.id, m.title + ' quiz')}${m.cards.length ? li('cards-' + m.id, m.title + ' flashcards') : ''}</ul></nav><!--/rel-->`;
};

// Home
const total = M.reduce((a, m) => a + m.secs.length, 0);
const known = new Set(M.flatMap(m => [m.id, ...m.secs.map(x => x.id)]));
for (const id of [...PLANS.flatMap(p => (p.days || []).flatMap(d => d[1])), ...ROLES.flatMap(r => r.topics.filter(t => t !== 'FW').concat((r.choices || []).map(c => c[0]), r.themes.flatMap(t => t.slice(1).flatMap(l => Array.isArray(l) ? l : Object.values(l).flat())))), ...TRACKS.flatMap(t => t.groups.flatMap(g => g[2]))]) if (!known.has(id)) throw new Error('pages.js: unknown lesson or module ' + id);
const totalQ = M.reduce((a, m) => a + m.secs.reduce((b, x) => b + (x.iq || []).length, 0), 0);
const inTrack = new Set(TRACKS.flatMap(t => t.groups.flatMap(g => g[2])));
for (const m of M) if (!inTrack.has(m.id)) throw new Error('pages.js: module ' + m.id + ' is in no subject, so it would be missing from the homepage');
let home = homeHTML({ M, H: id => L('./', id), MC: M.MC, esc, vis: [], last: null, sc: {} });
// Every lesson as a plain link, for readers and crawlers without JavaScript
home += '<!--rel--><section class="h-sec"><h2>All lessons</h2>' + M.map(m => `<h3>${esc(m.title)}</h3><ul>${m.secs.map(s => `<li><a href="${L('./', s.id)}">${esc(s.h)}</a></li>`).join('')}</ul>`).join('') + '</section><!--/rel-->';
write('home', page({ id: 'home', title: SEO.home, desc: `Free interview prep: ${total} lessons, ${totalQ.toLocaleString('en-IN')} questions and a mock interview you answer by voice. DSA, React, JavaScript, Node.js, Python, Docker, AWS, Selenium.`, body: home, depth: 0,
  ld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: SITE, alternateName: ['interviewrevision.in'], url: '__SITE_URL__', inLanguage: 'en' }, { '@context': 'https://schema.org', '@type': 'Organization', name: SITE, url: '__SITE_URL__', logo: '__SITE_URL__icon-512.png' }, { '@context': 'https://schema.org', '@type': 'Course', name: SITE, provider: { '@type': 'Organization', name: SITE, url: '__SITE_URL__' }, description: 'Free visual course for revising frontend, backend, DevOps, software testing and DSA: HTML to React, Next.js and system design, Node.js, Python, Docker, Kubernetes, AWS, Selenium and Playwright.', inLanguage: 'en', isAccessibleForFree: true, url: '__SITE_URL__', hasPart: M.map(m => ({ '@type': 'Course', name: m.title, url: '__SITE_URL__' + m.id + '/', description: m.lead, provider: { '@type': 'Organization', name: SITE, url: '__SITE_URL__' } })) }] }));
const routes = ['home'];
for (const [id, p] of Object.entries(PAGES)) {
  if (p.talk) write(id, page({ id, cur: 'interview-english', title: p.title, desc: p.desc, depth: 1, body: talkPageHTML({ M, H: i => L('../', i), MC: M.MC, esc }), ld: crumbsLd([['Home', ''], ['Interview English', 'interview-english/'], ['English mock interview', id + '/']]) }));
  else if (p.acc) write(id, page({ id, title: p.title, desc: p.desc, depth: 1, body: accPageHTML({ M, H: i => L('../', i), esc }, id), ld: crumbsLd([['Home', ''], [p.h, id + '/']]) }));
  else if (p.mock) {
    const X = { M, H: i => L('../', i), MC: M.MC, esc }, url = '__SITE_URL__' + id + '/', faq = MOCK_FAQ.slice(0, p.mock.id ? 4 : 6);
    write(id, page({ id, cur: p.mock.id ? 'mock-interview' : id, title: p.title, desc: p.desc, depth: 1, og: ['og-mock.png?v=1', 'Free mock interview with your voice: hear the question, speak your answer, see your score'], body: mockPageHTML(X, id), ld: [
      crumbsLd([['Home', ''], ['Mock interview', 'mock-interview/']].concat(p.mock.id ? [[p.mock.n, id + '/']] : [])),
      { '@context': 'https://schema.org', '@type': 'WebApplication', name: p.h === 'Mock interview' ? 'Interview Revision mock interview' : p.h, url, description: p.desc, applicationCategory: 'EducationalApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript. Voice answers need Chrome, Edge or Safari.', isAccessibleForFree: true, inLanguage: 'en', offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' }, featureList: ['Questions read aloud', 'Answers by voice or typing', 'Junior, mid-level and senior questions', '30, 45 or 60 minute timer', 'Score for each answer', 'Feedback on pace, pauses, filler words and volume'], publisher: { '@type': 'Organization', name: SITE, url: '__SITE_URL__' } },
      // FAQ markup only on the main mock interview page: the topic pages repeat the same questions.
      ...(p.mock.id ? [] : [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }])] }));
  } else write(id, page({ id, title: p.title, desc: p.desc, depth: 1, ld: crumbsLd([['Home', ''], [p.h, id + '/']]), body: `<header class="lhead"><h1>${p.h}</h1></header><div class="sec"><div class="prose">${p.html}</div></div>${id === 'about' ? bandHTML({ M, MC: M.MC }) : ''}` }));
  routes.push(id);
}

// Subject pages
for (const t of TRACKS) {
  if (known.has(t.id) || PAGES[t.id]) throw new Error('pages.js: the subject id ' + t.id + ' is already used by another page');
  const X = { M, H: id => L('../', id), MC: M.MC, esc, vis: [], last: null, sc: {} }, st = trackStats(X, t);
  const desc = t.desc.replace('{m}', st.ms.length).replace('{n}', st.n).replace('{q}', st.q.toLocaleString('en-IN'));
  write(t.id, page({ id: t.id, title: t.seo, desc, depth: 1, ld: crumbsLd([['Home', ''], [t.title, t.id + '/']]), body: subjectHTML(X, t) }));
  routes.push(t.id);
}

// Coding practice: the hub and one page per problem
{
  for (const id of ['practice', 'practice-problems']) if (known.has(id) || PAGES[id]) throw new Error('coding practice: the id ' + id + ' is already used');
  const X = { H: id => L('../', id), esc };
  for (const p of PROBS) {
    const id = prRoute(p);
    if (known.has(id) || PAGES[id]) throw new Error('coding practice: the id ' + id + ' is already used');
    for (const l of p.les) if (!known.has(l)) throw new Error('problems.js: ' + p.id + ' links to the unknown lesson ' + l);
  }
  write('practice', page({ id: 'practice', title: PR_IDE_TITLE, desc: PR_IDE_DESC, depth: 1, body: compilerHTML(X),
    ld: [crumbsLd([['Home', ''], ['Online compiler', 'practice/']]), { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Interview Revision online compiler', url: '__SITE_URL__practice/', description: PR_IDE_DESC, applicationCategory: 'DeveloperApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript.', isAccessibleForFree: true, inLanguage: 'en', offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' }, featureList: ['JavaScript', 'TypeScript with type checking', 'Python', 'Java', 'SQL with a sample database'], publisher: { '@type': 'Organization', name: SITE, url: '__SITE_URL__' } }] }));
  routes.push('practice');
  write('practice-problems', page({ id: 'practice-problems', title: PR_HUB_TITLE, desc: prHubDesc(), depth: 1, body: codeHubHTML(X, {}),
    ld: [crumbsLd([['Home', ''], ['DSA and coding problems', 'practice-problems/']]), { '@context': 'https://schema.org', '@type': 'ItemList', name: 'Coding interview practice problems', itemListElement: PROBS.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.t, url: '__SITE_URL__' + prRoute(p) + '/' })) }] }));
  routes.push('practice-problems');
  { const ids = PR_PATTERNS.flatMap(r => r[3]); ids.forEach(id => { if (!PROBS.find(p => p.id === id)) throw new Error('coding_pages.js: PR_PATTERNS names an unknown problem ' + id); });
    write('dsa-problem-list', page({ id: 'dsa-problem-list', title: PR_LIST_TITLE, desc: prListDesc(), depth: 1, body: dsaListHTML(X, {}, M),
      ld: [crumbsLd([['Home', ''], ['DSA', 'dsa/'], ['Problems by pattern', 'dsa-problem-list/']]), { '@context': 'https://schema.org', '@type': 'ItemList', name: 'DSA problems by pattern', itemListElement: ids.map((id, i) => { const p = PROBS.find(q => q.id === id); return { '@type': 'ListItem', position: i + 1, name: p.t, url: '__SITE_URL__' + prRoute(p) + '/' }; }) }] }));
    routes.push('dsa-problem-list'); }
  for (const p of PROBS) {
    const id = prRoute(p), title = prTitle(p);
    write(id, page({ id, title, desc: p.d, depth: 1, body: codePageHTML(X, p, M),
      ld: [crumbsLd([['Home', ''], ['DSA and coding problems', 'practice-problems/'], [p.t, id + '/']]), { '@context': 'https://schema.org', '@type': 'LearningResource', name: p.t + (p.alt ? '' : ' (' + PR_LANG[p.lang] + ')'), description: p.d, learningResourceType: 'Practice problem', programmingLanguage: p.alt ? [PR_LANG[p.lang], PR_LANG[p.alt.lang], ...(p.jv ? [PR_LANG.java] : [])] : PR_LANG[p.lang], inLanguage: 'en', isAccessibleForFree: true, isPartOf: { '@type': 'Course', name: SITE, url: '__SITE_URL__' }, url: '__SITE_URL__' + id + '/' }] }));
    routes.push(id);
  }
}

M.forEach((m, mi) => {
  const R = '../', T = trackOf(m.id), cur = T.id;
  // Module overview
  const ov = moduleHTML({ M, H: id => L(R, id), MC: M.MC, esc, vis: [], sc: {} }, m);
  write(m.id, page({ cur, id: m.id, title: SEO[m.id] || `${m.title} interview questions: ${m.secs.length} lessons`, desc: clip(m.lead + ' ' + m.secs.map(s => s.h).join(', ') + '.'), body: ov, depth: 1, ld: crumbsLd([['Home', ''], [T.title, T.id + '/'], [m.title, m.id + '/']]) }));
  routes.push(m.id);

  // Lessons
  m.secs.forEach((s, i) => {
    const g = m.groups.find(x => x[1].includes(s));
    let b = `<header class="lhead"><nav class="crumbs" aria-label="Breadcrumb"><a href="${R}">Home</a><span>/</span><a href="${L(R, T.id)}">${esc(T.title)}</a><span>/</span><a href="${L(R, m.id)}">${esc(m.title)}</a><span>/</span><span>${esc(g[0])}</span></nav><h1>${esc(s.h)}</h1><p class="lmeta"><span>Lesson ${i + 1} of ${m.secs.length}</span></p></header><section class="sec"><div class="wrap">`;
    if (s.ans) b += `<div class="why ans"><h2 class="lh">Short answer</h2><div class="prose">${s.ans}</div></div>`;
    if (s.why) b += `<div class="why"><h2 class="lh">Why it matters</h2><div class="prose">${s.why}</div></div>`;
    if (s.model) b += `<div class="model"><h2 class="lh">Mental model</h2><div class="prose">${s.model}</div></div>`;
    b += `${s.why ? '<h2 class="lh">How it works</h2>' : ''}<div class="prose">${s.body}</div>`;
    if (s.viz || s.play) b += `<p class="viz-s">This lesson includes ${[s.viz && 'an interactive visual', s.play && 'a live code playground'].filter(Boolean).join(' and ')}, which need${s.viz && s.play ? '' : 's'} JavaScript.</p>`;
    if (s.pitfalls) b += `<h2 class="lh">Common pitfalls</h2><div class="pits">${s.pitfalls.map(p => `<div class="pit"><b>${p[0]}</b><p>${p[1]}</p></div>`).join('')}</div>`;
    if (s.iq) b += `<h2 class="lh">Interview questions</h2>${s.iq.map((q, i) => `<details class="iq"><summary><span>${q[0]}${lvChip(s.id, i)}</span></summary><div class="prose">${q[1]}</div></details>`).join('')}${sayHTML({ H: id => L(R, id), esc }, m)}`;
    if (s.take) b += `<div class="take"><h2 class="lh">Key takeaways</h2><ol>${s.take.map(t => `<li>${t}</li>`).join('')}</ol></div>`;
    const pr = prRelHTML({ H: id => L(R, id), esc }, s.id);
    if (pr) b += '<!--rel-->' + pr + '<!--/rel-->';   // a link list, kept out of the content hash like the other related links
    b += '</div></section>';
    const prev = m.secs[i - 1], next = m.secs[i + 1];
    b += pnav(prev ? [L(R, prev.id), 'Previous lesson', prev.h] : [L(R, m.id), 'Back to', m.title], next ? [L(R, next.id), 'Next lesson', next.h] : [L(R, 'quiz-' + m.id), 'Last lesson done', 'Take the ' + m.title + ' quiz']);
    b += rel(m, s.id);
    const desc = DESC[s.id] || clip(text(s.why || s.body));
    write(s.id, page({ cur, id: s.id, title: SEO[s.id] || `${s.h}: ${m.title} interview questions`, desc, body: b, depth: 1,
      ld: [crumbsLd([['Home', ''], [T.title, T.id + '/'], [m.title, m.id + '/'], [s.h, s.id + '/']]), { '@context': 'https://schema.org', '@type': 'LearningResource', name: s.h, description: desc, learningResourceType: 'Lesson', educationalLevel: 'Intermediate to advanced', inLanguage: 'en', isAccessibleForFree: true, isPartOf: { '@type': 'Course', name: SITE, url: '__SITE_URL__' }, url: '__SITE_URL__' + s.id + '/' }] }));
    routes.push(s.id);
  });

  // All interview questions
  const nq = m.secs.reduce((a, x) => a + x.iq.length, 0);
  write('questions-' + m.id, page({ cur, id: 'questions-' + m.id, title: SEO.__q(m, nq), desc: clip(`${nq} ${m.title} interview questions with model answers, grouped by topic: ${m.secs.map(s => s.h).join(', ')}.`), depth: 1, ld: crumbsLd([['Home', ''], [T.title, T.id + '/'], [m.title, m.id + '/'], ['Interview questions', 'questions-' + m.id + '/']]),
    body: `<header class="lhead"><nav class="crumbs"><a href="${R}">Home</a><span>/</span><a href="${L(R, T.id)}">${esc(T.title)}</a><span>/</span><a href="${L(R, m.id)}">${esc(m.title)}</a><span>/</span><span>Interview questions</span></nav><h1>${nq} ${esc(m.title)} interview questions</h1></header>${m.qnote ? `<div class="sec prose qnote">${m.qnote}</div>` : ''}<div class="sec iqp">${m.secs.map(s => `<section class="iq-g"><h2><a href="${L(R, s.id)}">${esc(s.h)}</a></h2>${s.iq.map((q, i) => `<details class="iq"><summary><span>${q[0]}${lvChip(s.id, i)}</span></summary><div class="prose">${q[1]}</div></details>`).join('')}</section>`).join('')}</div>` + rel(m, 'questions-' + m.id) }));
  routes.push('questions-' + m.id);

  // Quiz
  let q = `<header class="lhead"><nav class="crumbs"><a href="${R}">Home</a><span>/</span><a href="${L(R, T.id)}">${esc(T.title)}</a><span>/</span><a href="${L(R, m.id)}">${esc(m.title)}</a><span>/</span><span>Quiz</span></nav><h1>${esc(m.title)} quiz</h1></header><section class="quiz" style="margin-top:0;border-top:0"><div class="wrap">`;
  q += m.quiz.map((x, i) => `<div class="qcard"><p class="qn">Question ${i + 1} of ${m.quiz.length}</p>${x.c ? `<pre class="nocopy"><code>${esc(x.c)}</code></pre>` : ''}<p class="qp">${esc(x.q)}</p><ol>${x.o.map(o => `<li>${esc(o)}</li>`).join('')}</ol></div>`).join('') + '</div></section>' + rel(m, 'quiz-' + m.id);
  write('quiz-' + m.id, page({ cur, id: 'quiz-' + m.id, title: fit(`${m.title} Quiz: ${m.quiz.length} Interview MCQs with Answers`, `${m.title} Quiz: ${m.quiz.length} MCQs with Answers`), desc: clip(`Test your ${m.title} knowledge with ${m.quiz.length} interview-style questions with explanations. ` + m.quiz.slice(0, 2).map(x => x.q).join(' ')), body: q, depth: 1, ld: crumbsLd([['Home', ''], [T.title, T.id + '/'], [m.title, m.id + '/'], ['Quiz', 'quiz-' + m.id + '/']]) }));
  routes.push('quiz-' + m.id);

  // Flashcards
  if (m.cards.length) {
    let c = `<header class="lhead"><nav class="crumbs"><a href="${R}">Home</a><span>/</span><a href="${L(R, T.id)}">${esc(T.title)}</a><span>/</span><a href="${L(R, m.id)}">${esc(m.title)}</a><span>/</span><span>Flashcards</span></nav><h1>${esc(m.title)} flashcards</h1></header><section class="band"><div class="wrap"><dl>`;
    c += m.cards.map(x => `<dt><b>${x.f}</b></dt><dd>${x.b}</dd>`).join('') + '</dl></div></section>' + rel(m, 'cards-' + m.id);
    write('cards-' + m.id, page({ cur, id: 'cards-' + m.id, title: fit(`${m.title} Flashcards: ${m.cards.length} Quick Revision Cards`, `${m.title} Flashcards: ${m.cards.length} Cards`), desc: clip(`${m.cards.length} ${m.title} flashcards for interview revision. ` + m.cards.slice(0, 2).map(x => text(x.f)).join(' ')), body: c, depth: 1, ld: crumbsLd([['Home', ''], [T.title, T.id + '/'], [m.title, m.id + '/'], ['Flashcards', 'cards-' + m.id + '/']]) }));
    routes.push('cards-' + m.id);
  }
});

fs.mkdirSync(OUT, { recursive: true });
// The 404 page: its digits are drawn with bars in the topic colours.
const spectrum = [...M].map(m => M.MC(m.id)).sort((a, b) => hueOf(a) - hueOf(b));
const DIGIT = { 4: [[0, 5], [4, 5], [4, 5], [0, 9], [0, 9]], 0: [[1, 8], [0, 9], [0, 1.6, 7.4, 9], [0, 9], [1, 8]] }, rects = [];
[4, 0, 4].forEach((d, k) => DIGIT[d].forEach((c, i) => { const n = k * 5 + i; for (let j = 0; j < c.length; j += 2) rects.push(`<rect x="${k * 340 + i * 60}" y="${c[j] * 36}" width="52" height="${(c[j + 1] - c[j]) * 36}" rx="6" fill="${spectrum[Math.floor(n * spectrum.length / 15)]}"/>`); }));
fs.writeFileSync(OUT + '404.html', fs.readFileSync(D + '404.html', 'utf8').replace('__DIGITS__', `<svg class="d" viewBox="0 0 972 324" role="img" aria-label="404">${rects.join('')}</svg>`).replace('__LINKS__', TRACKS.map(t => `<li><a href="__SITE_URL__${t.id}/">${t.title}</a></li>`).join('')));
for (const f of fs.readdirSync(D + 'icons')) fs.copyFileSync(D + 'icons/' + f, OUT + f);
// The interviewer's recordings. A question without one is spoken by the browser instead, so a missing file is only worth a note.
if (fs.existsSync(D + 'voice')) {
  fs.mkdirSync(OUT + 'voice', { recursive: true });
  const F = new Function(['interview-score.js', 'interview-bank.js'].map(f => fs.readFileSync(D + f, 'utf8')).join('\n') + '\nreturn { ivAsk, ivSpeak, ivClip, IV_LINES };')();
  const EN_Q = new Function(fs.readFileSync(D + 'english_bank.js', 'utf8') + '\nreturn EN_Q;')();   // the English interview
  const need = new Set(Object.values(F.IV_LINES).flat().concat(M.flatMap(m => m.secs.flatMap(s => s.iq.map(q => F.ivAsk({ m, s, q }).say))), EN_Q.map(q => q.q)).map(t => F.ivClip(F.ivSpeak(t)) + '.mp3'));
  let miss = 0; for (const f of need) if (fs.existsSync(D + 'voice/' + f)) fs.copyFileSync(D + 'voice/' + f, OUT + 'voice/' + f); else miss++;
  console.log('voice:', need.size - miss, 'recordings' + (miss ? ', ' + miss + ' missing (see tools/voice_build.py)' : ''));
}
fs.mkdirSync(OUT + 'javac', { recursive: true });
for (const f of fs.readdirSync(D + 'javac')) fs.copyFileSync(D + 'javac/' + f, OUT + 'javac/' + f);   // the Java compiler (java_run.js)
fs.mkdirSync(OUT + 'fonts', { recursive: true });
for (const f of fs.readdirSync(D + 'fonts')) if (f !== 'fonts.css') fs.copyFileSync(D + 'fonts/' + f, OUT + 'fonts/' + f);
fs.writeFileSync(OUT + 'fonts/fonts.css', fontCss.replace(/url\(fonts\//g, 'url(') + '\n');   // for the 404 page, which has no app.css   // favicons and manifest live at the site root
fs.writeFileSync(OUT + '.nojekyll', '');
fs.writeFileSync(OUT + 'app.css', css + '\n');
fs.writeFileSync(OUT + 'app.js', appJs);
fs.writeFileSync(OUT + 'routes.txt', routes.filter(r => !noindex(r)).map(r => r + ' ' + dates[r][1]).join('\n') + '\n');
fs.writeFileSync(LM, '{\n' + Object.keys(dates).sort().map(k => JSON.stringify(k) + ':' + JSON.stringify(dates[k])).join(',\n') + '\n}\n');
console.log('pages:', routes.length, '(' + routes.filter(r => !noindex(r)).length + ' in the sitemap)', 'app.js', appJs.length, '(single file was ' + fullJs.length + ')', 'app.css', css.length);
