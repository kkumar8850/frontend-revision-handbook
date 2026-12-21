// Loads the lessons, the question layer and the scoring in Node, the way the site does in the browser.
const fs = require('fs'), path = require('path'), os = require('os'), D = path.join(__dirname, '..') + '/', R = f => fs.readFileSync(D + f, 'utf8');
if (!fs.existsSync(D + 'ext_new.js')) throw new Error('Run bash build.sh first.');
const files = ['part2.js', 'part3.js', 'part5a.js', 'part5b.js', 'merge.js', 'ext_html.js', 'ext_js1.js', 'ext_js2.js', 'ext_next.js', 'ext_sd.js', 'ext_react.js', 'ext_rest1.js', 'ext_rest2.js', 'ext_new.js', 'answers.js', 'guides.js'];
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'iv-')), 'bank.js');
fs.writeFileSync(tmp, files.map(R).join('\n') + '\nmodule.exports=M;');
const M = require(tmp), { LV } = new Function(R('levels.js') + '\nreturn { LV };')();
const F = new Function(R('interview-score.js') + '\n' + R('interview-bank.js') + '\nreturn { ivText, ivScore, ivFreq, ivAsk, ivPool, ivPick, ivPlain, ivFix, ivSpeak, ivClip, IV_FIXK, IV_IMPL, IV_LINES };')();
const level = (s, i) => (LV[s] || '')[i] || 'm';
const all = F.ivPool(M, M, level), freq = F.ivFreq(M.flatMap(m => m.secs.flatMap(s => s.iq.map(q => q[1]))));
// One question by lesson and the start of the lesson's own question.
const find = key => { const [id, st] = key.split('|'); return all.find(x => x.s.id === id && F.ivPlain(F.ivText(x.q[0])).startsWith(F.ivPlain(st))); };
module.exports = { D, R, M, F, level, all, freq, find };
