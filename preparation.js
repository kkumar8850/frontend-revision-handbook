// The lessons a visitor has marked as reviewed: one list for the plan, the lesson pages and the menus.
// It has its own key, so another tab that saves the reading history can't overwrite it.
const reviewedStore = {
  key: 'ir-reviewed-v1',
  read() {
    const ids = v => v.filter(id => typeof id === 'string');
    try {
      const own = JSON.parse(localStorage.getItem(this.key));
      if (Array.isArray(own)) return ids(own);
    } catch {}
    // Before this list existed, check-offs were kept in the plan.
    try {
      const plan = JSON.parse(localStorage.getItem('ir-preparation-v1'));
      return Array.isArray(plan?.done) ? ids(plan.done) : [];
    } catch { return []; }
  },
  save(ids) {
    try { localStorage.setItem(this.key, JSON.stringify(ids)); return true; } catch { return false; }
  }
};

// Store only preferences and explicit check-offs. Quiz history stays in its own store.
const prepStore = {
  key: 'ir-preparation-v1',
  read() {
    try {
      const p = JSON.parse(localStorage.getItem(this.key));
      const track = TRACKS.find(t => t.id === p?.track);
      if (!track || !Object.keys(LEVELS).includes(p.level) || ![15,30,60,90,120].includes(p.minutes)
          || !Array.isArray(p.topics) || !Array.isArray(p.done)
          || typeof p.date !== 'string' || (p.date && !/^\d{4}-\d\d-\d\d$/.test(p.date))) return null;
      // Date.parse normalises some impossible dates, including February 30.
      if (p.date && (!Number.isFinite(Date.parse(p.date)) || new Date(p.date).toISOString().slice(0,10) !== p.date)) return null;
      // Topics can come from every subject: a backend interview needs SQL as well.
      const role = roleOf(p);
      const topics = role ? roleTopics(role, p.pick) : TRACKS.flatMap(t => t.groups.flatMap(g => g[2])).filter(id => p.topics.includes(id));
      return topics.length ? {...p, role:role?.id, pick:role && rolePick(role, p.pick), topics, reopened:Array.isArray(p.reopened)?p.reopened:[], checked:Array.isArray(p.checked)?p.checked:[], done:reviewedStore.read()} : null;
    } catch { return null; }
  },
  save(p) {
    try {
      if (p) {
        localStorage.setItem(this.key, JSON.stringify(p));
        return reviewedStore.save(p.done);
      } else localStorage.removeItem(this.key);
      return true;
    } catch { return false; }
  }
};

function prepToday() {
  const now = new Date();
  return new Date(now - now.getTimezoneOffset()*60000).toISOString().slice(0,10);
}

function prepEvidence(topic, level) {
  let count = 0, sum = 0;
  for (const session of Array.isArray(IVP.hist) ? IVP.hist.slice(0,10) : []) {
    const group = session?.evidence?.[topic+':'+level];
    if (!Number.isInteger(group?.count) || group.count <= 0 || !Number.isFinite(group.sum)
        || group.sum < 0 || group.sum > 100*group.count) continue;
    count += group.count;
    sum += group.sum;
  }
  return count ? Math.round(sum/count)+'% automatic match · '+count+(count===1?' answer':' answers') : 'Not assessed';
}

// Interleave topics so a short plan doesn't spend every session on the first one.
function prepTasks(p, modules, today) {
  const days = p.date ? Math.round((Date.parse(p.date)-Date.parse(today))/86400000) : null;
  const focus = new Map();
  if (days !== null && days >= 0 && days <= 3) {
    const plans = PLANS.filter(plan => planTrack(plan) === p.track);
    const shortest = Math.min(...plans.map(plan => plan.days.length));
    for (const plan of plans.filter(plan => plan.days.length <= Math.max(3,shortest))) {
      // Keep the early days of week-long fallback plans ahead of the later ones.
      plan.days.forEach(([,ids],i) => {
        const boost = shortest <= 3 ? 2 : 2 * (shortest-i);
        for (const id of ids) focus.set(id, Math.max(boost,focus.get(id) || 0));
      });
    }
  }
  const queues = modules.map(m => {
    const matches = s => {
      const labels = LV[s.id] || '';
      // A role scenario may be the only one in an entire topic.
      if (p.level === 'l' || p.level === 'a') return Number(labels.includes(p.level))*100 + (focus.get(s.id) || 0);
      const levels = labels.replace(/[la]/g,'');
      const share = levels ? [...levels].filter(k => k === p.level).length / levels.length : 0;
      // Stable sort keeps the curriculum order within each priority group.
      return Number(share >= .5) + (focus.get(s.id) || 0);
    };
    return [...m.secs].sort((a,b) => matches(b)-matches(a)).map(s => ({m,s}));
  });
  const tasks = [];
  if (roleOf(p)) {
    for (const x of roleLessons(p)) {
      const m = modules.find(m => m.secs.some(s => s.id === x.id));
      if (m) tasks.push({m, s:m.secs.find(s => s.id === x.id), ...x});
    }
  } else while (queues.some(q => q.length)) {
    for (const q of queues) if (q.length) tasks.push(q.shift());
  }
  const remaining = tasks.filter(({s}) => !p.done.includes(s.id));
  const finished = tasks.filter(({s}) => p.done.includes(s.id) && p.day === today && p.checked?.includes(s.id));
  const limit = p.minutes / 15;
  // Study days are today up to the day before the interview. With three or more, the day before the last one has a mock interview.
  const study = days === null || days < 0 ? null : Math.max(1, days);
  const mockDay = study >= 3 ? study - 2 : -1;
  const room = day => limit - (day === mockDay ? Math.min(limit, 2) : 0);
  let keep = remaining;
  if (study !== null) {
    let space = -finished.length;
    for (let day = 0; day < study; day++) space += room(day);
    // Must-know lessons of every theme come before the extra ones, and the first of each theme before the second.
    const ranked = roleOf(p) ? [...remaining].sort((a,b) => a.tier-b.tier || a.rank-b.rank || a.theme-b.theme) : remaining;
    const chosen = new Set(ranked.slice(0, Math.max(0, space)));
    keep = remaining.filter(t => chosen.has(t));
  }
  // An explicit undo stays visible even after the daily allowance is used up.
  const reopened = remaining.filter(({s}) => p.day === today && p.reopened?.includes(s.id));
  const selected = new Set([...finished,...reopened]);
  for (const task of keep) {
    if (selected.size >= room(0)) break;
    selected.add(task);
  }
  const session = tasks.filter(task => selected.has(task));
  const later = keep.filter(t => !selected.has(t));
  const schedule = [{tasks:session, mock:mockDay === 0}];
  for (let day = 1; study === null ? later.length : day < study; day++) {
    schedule.push({tasks:later.splice(0, room(day)), mock:day === mockDay});
  }
  schedule.forEach((d,i) => { d.date = new Date(Date.parse(today) + i*86400000).toISOString().slice(0,10); });
  return {days, total:tasks.length, remaining:remaining.length, session, schedule,
    left:remaining.filter(t => !keep.includes(t) && !selected.has(t)),
    previous:tasks.filter(t => p.done.includes(t.s.id) && !finished.includes(t))};
}

const planModules = p => roleOf(p) ? M : p.topics.map(id => M.find(m => m.id === id));
const planHas = (p, id) => roleOf(p) ? roleLessons(p).some(x => x.id === id) : p.topics.some(t => M.find(m => m.id === t).secs.some(s => s.id === id));

// Marks a lesson as reviewed, or takes the mark away. Returns false when the browser can't save it.
function setReviewed(id, on) {
  const p = prepStore.read(), today = prepToday();
  const update = list => on ? [...new Set([...list,id])] : list.filter(x => x !== id);
  if (!p || !planHas(p, id)) return reviewedStore.save(update(reviewedStore.read()));
  const reopened = new Set(p.day === today ? p.reopened : []);
  if (on) reopened.delete(id);
  else reopened.add(id);
  return prepStore.save({...p, reopened:[...reopened], done:update(p.done), day:today,
    checked:update(p.day === today ? p.checked : [])});
}

// The next lesson of the plan that isn't reviewed yet, other than the one that's open.
function nextInPlan(except) {
  const p = prepStore.read();
  if (!p) return null;
  const task = prepTasks(p, planModules(p), prepToday()).schedule.flatMap(d => d.tasks).find(({s}) => s.id !== except && !p.done.includes(s.id));
  return task || null;
}

// The end of a lesson: mark it as reviewed, and go on with the plan.
function reviewHTML(id) {
  const on = reviewedStore.read().includes(id), next = nextInPlan(id);
  return `<div class="rv" data-rv="${id}"><button class="cta${on?' ghost':''}" data-review aria-pressed="${on}">${on?'Reviewed':'Mark as reviewed'}</button>
    ${next?`<p>Next in your plan: <a href="${H(next.s.id)}">${esc(next.s.h)}</a></p>`:`<p>${on?'You can take the mark away again.':'Try the interview questions first.'}</p>`}<p role="alert"></p></div>`;
}
// A role to start with, set by the link on a subject page.
let prepWish = '';

function mountPreparation() {
  const actions = $('.hero .hero-actions');
  if (!actions) return;
  const open = document.createElement('button');
  open.className = 'cta ghost';
  actions.prepend(open);
  const panel = document.createElement('section');
  panel.id = 'prep';
  panel.tabIndex = -1;
  panel.setAttribute('aria-label','My preparation');
  $('.hero').after(panel);
  const dialog = document.createElement('dialog');
  dialog.id = 'prep-editor';
  dialog.setAttribute('aria-labelledby','prep-title');
  panel.after(dialog);
  let profile = prepStore.read();
  const warning = 'Browser storage is unavailable. Changes could not be saved.';
  const reveal = () => { panel.focus({preventScroll:true}); panel.scrollIntoView(); };
  open.onclick = () => profile ? reveal() : edit();

  function edit() {
    profile = prepStore.read();
    render();
    const initial = profile;
    const today = prepToday();
    const options = (entries,value) => entries.map(([id,title]) =>
      `<option value="${id}" ${id===value?'selected':''}>${esc(title)}</option>`).join('');
    const chosen = new Set(profile && !profile.role ? profile.topics : []);
    const mode = profile ? profile.role || 'own' : prepWish || '';
    prepWish = '';
    dialog.innerHTML = `<form>
      <h2 id="prep-title">Plan your preparation</h2>
      <p>Saved in this browser only. No account needed.</p>
      <div class="prep-grid">
        <label class="wide">Your interview<select name="role"><option value="" ${mode?'':'selected'} disabled>Choose your role</option>${options([...ROLES.map(r=>[r.id,r.title]),['own','Another role: I’ll choose the topics']],mode)}</select></label>
        <label data-for="pick">Framework<select name="pick"></select></label>
        <label data-for="own">Interview area<select name="track">${options(TRACKS.map(t=>[t.id,t.title]),profile?.track)}</select></label>
        <label>Target level<select name="level">${options(Object.entries(LEVELS),profile?.level || 'm')}</select></label>
        <label>Interview date (optional)<input type="date" name="date" min="${today}" value="${profile?.date >= today ? profile.date : ''}"></label>
        <label>Daily study time<select name="minutes">${options([15,30,60,90,120].map(n=>[n,n+' minutes']),profile?.minutes || 60)}</select></label>
      </div>
      <fieldset data-for="own"><legend>Choose one or more topics</legend><p>You can change the area above and add topics from it as well.</p><div></div><p class="prep-also" role="status"></p></fieldset>
      <p role="alert"></p>
      <div class="hero-actions"><button class="cta">${profile?'Save changes':'Create my plan'}</button>
      <button type="button" class="cta ghost">Cancel</button></div></form>`;
    const form = $('form',dialog), {role:roleBox,track,pick} = form.elements, error = $('[role=alert]',form);
    const also = () => {
      const here = TRACKS.find(t=>t.id===track.value).groups.flatMap(g=>g[2]);
      const names = [...chosen].filter(id=>!here.includes(id)).map(id=>M.find(m=>m.id===id).title);
      $('.prep-also',form).textContent = names.length ? 'Also in your plan: '+names.join(', ')+'.' : '';
    };
    const topics = () => {
      const t = TRACKS.find(t=>t.id===track.value);
      $('fieldset div',form).innerHTML = trackStats(homeX(),t).ms.map(m =>
        `<label><input type="checkbox" name="topic" value="${m.id}" ${chosen.has(m.id)?'checked':''}><span>${esc(m.title)}</span></label>`).join('');
      also();
    };
    const roles = () => {
      const r = ROLES.find(r=>r.id===roleBox.value);
      form.querySelectorAll('[data-for=own]').forEach(e => { e.hidden = roleBox.value !== 'own'; });
      $('[data-for=pick]',form).hidden = !r?.choices;
      if (r?.choices) pick.innerHTML = options(r.choices, profile?.role === r.id ? profile.pick : r.choices[0][0]);
      error.textContent = '';
    };
    $('fieldset',form).onchange = e => {
      if (e.target.checked) chosen.add(e.target.value);
      else chosen.delete(e.target.value);
      also();
    };
    roleBox.onchange = roles;
    track.onchange = topics;
    topics();
    roles();
    $('.ghost',form).onclick = () => dialog.close();
    form.onsubmit = event => {
      event.preventDefault();
      const data = new FormData(form), r = ROLES.find(r=>r.id===roleBox.value);
      const selected = r ? roleTopics(r, pick.value) : TRACKS.flatMap(t=>t.groups.flatMap(g=>g[2])).filter(id=>chosen.has(id));
      if (!selected.length) {
        error.textContent = roleBox.value ? 'Choose at least one topic.' : 'Choose your role, or at least one topic of your own.';
        (roleBox.value ? $('fieldset input',form) : roleBox).focus();
        return;
      }
      const latest = prepStore.read();
      if (initial && !latest) {
        error.textContent = 'This plan is no longer available. Close the editor and reload the page.';
        return;
      }
      const next = {role:r?.id,pick:r?.choices?pick.value:undefined,track:r?r.track:track.value,level:data.get('level'),date:data.get('date'),
        minutes:Number(data.get('minutes')),topics:selected,done:latest?.done || reviewedStore.read(),
        day:latest?.day,reopened:latest?.reopened || [],checked:latest?.checked || []};
      // Preserve changes made elsewhere while this editor was open.
      if (latest && !initial) {
        error.textContent = 'A plan was created in another tab. Reopen this editor to see it.';
        return;
      }
      if (latest && initial) {
        for (const field of ['level','minutes','date']) {
          if (next[field] === initial[field]) next[field] = latest[field];
        }
        if (next.role === initial.role && next.pick === (initial.pick || undefined) && next.track === initial.track && selected.join() === initial.topics.join()) {
          for (const field of ['role','pick','track','topics']) next[field] = latest[field];
        }
      }
      if (!prepStore.save(next)) { error.textContent = warning; return; }
      profile = next;
      dialog.close();
      render();
      reveal();
    };
    dialog.showModal();
  }

  function render() {
    const p = profile;
    open.textContent = p ? 'My preparation' : 'Create a study plan';
    panel.hidden = !p;
    if (!p) { panel.replaceChildren(); return; }
    const mods = p.topics.map(id=>M.find(m=>m.id===id)).filter(Boolean), role = roleOf(p);
    const expanded = $('.prep-prev',panel)?.open;
    const {days,total,remaining,session,previous,schedule,left} = prepTasks(p,planModules(p),prepToday());
    // The hero button goes on with the plan, not with the last page that was opened.
    const next = session.find(({s}) => !p.done.includes(s.id)), go = $('.hero-actions .cta:not(.ghost)');
    if (next && go) { go.href = H(next.s.id); go.removeAttribute('data-go'); go.textContent = 'Next in my plan: '+next.s.h; }
    const dayName = (d,i) => i===0 ? 'Today' : i===1 ? 'Tomorrow' : new Date(d.date+'T00:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});
    const link = ({s}) => `<li><a href="${H(s.id)}"${p.done.includes(s.id)?' class="done"':''}>${esc(s.h)}${p.done.includes(s.id)?'<span class="vh"> (reviewed)</span>':''}</a></li>`;
    const dayHTML = (d,i) => `<li><h4>${dayName(d,i)}</h4>${role?`<small>${[...new Set(d.tasks.map(t=>t.title))].map(esc).join(', ')}</small>`:''}<ul>${d.tasks.map(link).join('')}
      ${d.mock?`<li class="mk"><a href="${H('mock-interview')}" data-prep-mock>30-minute mock interview</a></li>`:''}${!d.tasks.length&&!d.mock?'<li>Free: go over your flashcards and the questions you missed.</li>':''}</ul></li>`;
    const first = schedule.slice(0,7), more = schedule.slice(7);
    const deadline = days===null ? '' : days<0 ? ' · Update your interview date' :
      days===0 ? ' · Interview today' : ' · '+days+' day'+(days===1?'':'s')+' until interview';
    const row = ({s,m}) => `<div class="prep-row"><input type="checkbox" aria-label="Reviewed ${esc(s.h)}" value="${s.id}" ${p.done.includes(s.id)?'checked':''}>
        <a href="${H(s.id)}"><small>${esc(m.title)}</small>${esc(s.h)}</a></div>`;
    panel.innerHTML = `<header><div><p>${role?esc(role.title)+(role.choices?', '+esc(role.choices.find(c=>c[0]===p.pick)[1]):'')+' · ':''}${LEVELS[p.level]} · ${p.minutes} min/day${deadline}</p>
      <h2>Today’s preparation</h2></div><button class="cta ghost" data-edit>Edit plan</button></header>
      <div class="prep-grid"><div>
      <h3>${total-remaining} of ${total} lessons reviewed</h3>
      <p>Allow about 15 minutes per lesson. Try the interview questions before marking it done.</p>
      ${session.map(row).join('')}
      ${previous.length ? `<details class="prep-prev" ${expanded?'open':''}><summary>Previously reviewed (${previous.length})</summary>
        <p>Uncheck a lesson to return it to your study plan.</p>${previous.map(row).join('')}</details>` : ''}
      <p role="status">${!remaining?'All lessons reviewed. Test yourself with a quiz.':session.every(({s})=>p.done.includes(s.id))?'Today’s session is complete. Come back tomorrow for the next set.':''}</p>
      </div><div><h3>Readiness by topic</h3><p>Quiz results show your best score across levels. Mock results use only ${LEVELS[p.level]} questions from your last 10 interviews. Automatic matching can miss valid answers and mistakes.</p>
      <button class="btn" data-prep-mock>Start ${LEVELS[p.level]} mock interview</button>
      ${mods.map(m=>{
        const n = m.quiz.length, score = SC[m.id];
        const tested = Number.isInteger(score) && score>=0 && score<=n;
        return `<div class="prep-row"><div><strong>${esc(m.title)}</strong>
          <small>${LEVELS[p.level]} mock · ${prepEvidence(m.id,p.level)}</small>
          <small>Quiz · ${!n?'No quiz available':tested?score+' / '+n+' correct'+(score/n<0.7?' · Review recommended':''):'Not assessed'}</small></div>
          <a href="${H(n?'quiz-'+m.id:m.id)}">${!n?'Study':tested?'Retry quiz':'Take quiz'}</a></div>`;
      }).join('')}</div></div>
      ${remaining && days!==0 ? `<section class="prep-plan"><h3>Day by day</h3><p>${role&&days>0?'The must-know lessons of every part come first.':days>0?'Your topics take turns, so each one gets time.':'Add your interview date to fit the plan to it.'}${days>=3?' The mock interview leaves you a day to work on what it shows.':''} If you miss a day, the plan moves its lessons to the days that are left.</p>
        <ol class="prep-days">${first.map(dayHTML).join('')}</ol>${more.length?`<details class="prep-more"><summary>Show the other ${more.length} days</summary><ol class="prep-days">${more.map((d,i)=>dayHTML(d,i+7)).join('')}</ol></details>`:''}
        ${left.length?`<details class="prep-left"><summary>Skipped to fit your time: ${left.length} lesson${left.length===1?'':'s'}</summary><p>${role?'These matter less for this role. ':''}More study time each day brings some of them back.</p><ul>${left.map(link).join('')}</ul></details>`:''}</section>` : ''}
      <button class="btn" data-remove>Remove plan</button><p role="alert"></p>`;
    panel.querySelectorAll('[data-prep-mock]').forEach(b => b.onclick = e => {
      e.preventDefault();
      IVP.lvl = p.level;
      IVP.mods = [...p.topics];
      ivSave();
      goTo('mock-interview');
    });
    $('[data-edit]',panel).onclick = edit;
    $('[data-remove]',panel).onclick = () => {
      if (!confirm('Remove your plan? The lessons you’ve reviewed stay marked, and your quiz scores stay as well.')) return;
      if (!prepStore.save(null)) { $('[role=alert]',panel).textContent = warning; return; }
      profile = null;
      render();
      open.focus();
    };
  }
  panel.onchange = event => {
    const input = event.target;
    // A different tab may have checked a lesson, edited the plan or removed it.
    const latest = prepStore.read();
    if (!latest || !planHas(latest, input.value)) {
      profile = latest;
      render();
      open.focus();
      return;
    }
    if (!setReviewed(input.value, input.checked)) {
      input.checked = !input.checked;
      $('[role=alert]',panel).textContent = warning;
      return;
    }
    profile = prepStore.read();
    render();
    const same = Array.from(panel.querySelectorAll('input')).find(i=>i.value===input.value);
    (same || $('summary',panel) || $('[data-edit]',panel)).focus({preventScroll:true});
  };
  render();
  if (prepWish && !profile) edit();
}
