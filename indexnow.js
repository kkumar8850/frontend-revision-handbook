// Tells Bing and other IndexNow search engines which pages changed. Runs after each deployment.
// Compares lastmod.json with the version before the push. Sends every page on the first run, or with --all.
// Usage: node indexnow.js <site url> <commit before the push> [--all] [--dry]
const fs = require('fs'), { execFileSync } = require('child_process');
const [base, before] = process.argv.slice(2).map(s => s.replace(/\/$/, ''));
const all = process.argv.includes('--all'), dry = process.argv.includes('--dry');
const keyFile = fs.readdirSync(__dirname + '/icons').find(f => /^[0-9a-f]{32}\.txt$/.test(f)), key = keyFile.slice(0, -4);
const old = f => { try { return execFileSync('git', ['show', `${before}:${f}`], { cwd: __dirname, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1e8 }).toString(); } catch { return null; } };

const now = JSON.parse(fs.readFileSync(__dirname + '/lastmod.json', 'utf8'));
const prev = !all && old('icons/' + keyFile) ? JSON.parse(old('lastmod.json') || '{}') : {};
// New and changed pages, plus removed ones so that they are dropped from the index
const ids = [...Object.keys(now).filter(id => !prev[id] || prev[id][0] !== now[id][0]), ...Object.keys(prev).filter(id => !now[id])];
const urlList = ids.map(id => base + '/' + (id === 'home' ? '' : id + '/'));
console.log(urlList.length ? `IndexNow: ${urlList.length} pages\n${urlList.slice(0, 10).join('\n')}` : 'IndexNow: no pages changed');

(async () => {
  if (!urlList.length || dry) return;
  const keyLocation = `${base}/${keyFile}`;
  for (let i = 0; i < 12; i++) {                       // wait until the key file is live
    const r = await fetch(keyLocation).catch(() => null);
    if (r && r.ok && (await r.text()).trim() === key) break;
    await new Promise(f => setTimeout(f, 5000));
  }
  const r = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(base).host, key, keyLocation, urlList }),
  });
  console.log('Response:', r.status, await r.text());  // 200 or 202 means accepted
  if (!r.ok) process.exitCode = 1;
})();
