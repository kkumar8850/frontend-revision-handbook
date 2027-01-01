// Lists everything the interviewer can say, for tools/voice_build.py. Run build.sh first. Writes voice_list.json.
const fs = require('fs'), path = require('path'), D = path.join(__dirname, '..') + '/', R = f => fs.readFileSync(D + f, 'utf8');
const DATA = ['part2.js', 'part3.js', 'part5a.js', 'part5b.js', 'merge.js', 'ext_html.js', 'ext_js1.js', 'ext_js2.js', 'ext_next.js', 'ext_sd.js', 'ext_react.js', 'ext_rest1.js', 'ext_rest2.js', 'ext_new.js', 'answers.js', 'guides.js'];
const { M, ivAsk, ivSpeak, ivClip, IV_LINES } = new Function(DATA.concat('interview-score.js', 'interview-bank.js').map(R).join('\n') + '\nreturn {M,ivAsk,ivSpeak,ivClip,IV_LINES};')();
const out = {}, add = (t, k) => { const s = ivSpeak(t); out[ivClip(s)] = out[ivClip(s)] || { s, k }; };
Object.values(IV_LINES).flat().forEach(t => add(t, 'line'));
M.forEach(m => m.secs.forEach(s => (s.iq || []).forEach(q => add(ivAsk({ m, s, q }).say, m.id))));
new Function(R('english_bank.js') + '\nreturn EN_Q;')().forEach(q => add(q.q, 'english'));
fs.writeFileSync(path.join(__dirname, 'voice_list.json'), JSON.stringify(out));
const have = fs.existsSync(D + 'voice') ? new Set(fs.readdirSync(D + 'voice').map(f => f.replace('.mp3', ''))) : new Set(), ids = Object.keys(out);
console.log(ids.length + ' recordings needed, ' + ids.filter(i => !have.has(i)).length + ' missing, ' + [...have].filter(i => !out[i]).length + ' no longer used');
module.exports = out;
