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
      const topics = track.groups.flatMap(g => g[2]).filter(id => p.topics.includes(id));
      return topics.length ? {...p, topics, reopened:Array.isArray(p.reopened)?p.reopened:[], checked:Array.isArray(p.checked)?p.checked:[], done:p.done.filter(id => typeof id === 'string')} : null;
    } catch { return null; }
  },
  save(p) {
    try {
      if (p) localStorage.setItem(this.key, JSON.stringify(p));
      else localStorage.removeItem(this.key);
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
function prepTasks(p, modules, today, ratings = []) {
  const due = new Set(ratings.filter(r => r.due <= today).map(r => r.lesson));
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
    return [...m.secs].sort((a,b) => Number(due.has(b.id))-Number(due.has(a.id)) || matches(b)-matches(a)).map(s => ({m,s}));
  });
  const tasks = [];
  while (queues.some(q => q.length)) {
    for (const q of queues) if (q.length) tasks.push(q.shift());
  }
  const remaining = tasks.filter(({s}) => !p.done.includes(s.id));
  const finished = tasks.filter(({s}) => p.done.includes(s.id) && p.day === today && p.checked?.includes(s.id));
  const limit = p.minutes / 15;
  // An explicit undo stays visible even after the daily allowance is used up.
  const reopened = remaining.filter(({s}) => p.day === today && p.reopened?.includes(s.id));
  const selected = new Set([...finished,...reopened]);
  for (const task of remaining) {
    if (selected.size >= limit) break;
    selected.add(task);
  }
  return {days, total:tasks.length, remaining:remaining.length,
    previous:tasks.filter(t => p.done.includes(t.s.id) && !finished.includes(t)),
    session:tasks.filter(task => selected.has(task))};
}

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
    dialog.innerHTML = `<form>
      <h2 id="prep-title">Plan your preparation</h2>
      <p>Saved in this browser only. No account needed.</p>
      <div class="prep-grid">
        <label>Interview area<select name="track">${options(TRACKS.map(t=>[t.id,t.title]),profile?.track)}</select></label>
        <label>Target level<select name="level">${options(Object.entries(LEVELS),profile?.level || 'm')}</select></label>
        <label>Interview date (optional)<input type="date" name="date" min="${today}" value="${profile?.date >= today ? profile.date : ''}"></label>
        <label>Daily study time<select name="minutes">${options([15,30,60,90,120].map(n=>[n,n+' minutes']),profile?.minutes || 30)}</select></label>
      </div>
      <fieldset><legend>Choose one or more topics</legend><div></div></fieldset>
      <p role="alert"></p>
      <div class="hero-actions"><button class="cta">${profile?'Save changes':'Create my plan'}</button>
      <button type="button" class="cta ghost">Cancel</button></div></form>`;
    const form = $('form',dialog), track = form.elements.track, error = $('[role=alert]',form);
    const topics = () => {
      const t = TRACKS.find(t=>t.id===track.value);
      $('fieldset div',form).innerHTML = trackStats(homeX(),t).ms.map(m =>
        `<label><input type="checkbox" name="topic" value="${m.id}" ${profile?.topics.includes(m.id)?'checked':''}><span>${esc(m.title)}</span></label>`).join('');
    };
    track.onchange = topics;
    topics();
    $('.ghost',form).onclick = () => dialog.close();
    form.onsubmit = event => {
      event.preventDefault();
      const data = new FormData(form);
      const selected = data.getAll('topic');
      if (!selected.length) {
        error.textContent = 'Choose at least one topic.';
        $('fieldset input',form).focus();
        return;
      }
      const latest = prepStore.read();
      if (initial && !latest) {
        error.textContent = 'This plan is no longer available. Close the editor and reload the page.';
        return;
      }
      const next = {track:track.value,level:data.get('level'),date:data.get('date'),
        minutes:Number(data.get('minutes')),topics:selected,done:latest?.done || [],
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
        if (next.track === initial.track && selected.join() === initial.topics.join()) {
          next.track = latest.track;
          next.topics = latest.topics;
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
    const mods = p.topics.map(id=>M.find(m=>m.id===id));
    const expanded = $('details',panel)?.open;
    const {days,total,remaining,session,previous} = prepTasks(p,mods,prepToday(),Object.values(reviewState()));
    const deadline = days===null ? '' : days<0 ? ' · Update your interview date' :
      days===0 ? ' · Interview today' : ' · '+days+' day'+(days===1?'':'s')+' until interview';
    const row = ({s,m}) => `<div class="prep-row"><input type="checkbox" aria-label="Reviewed ${esc(s.h)}" value="${s.id}" ${p.done.includes(s.id)?'checked':''}>
        <a href="${H(s.id)}"><small>${esc(m.title)}</small>${esc(s.h)}</a></div>`;
    panel.innerHTML = `<header><div><p>${LEVELS[p.level]} · ${p.minutes} min/day${deadline}</p>
      <h2>Today’s preparation</h2></div><button class="cta ghost" data-edit>Edit plan</button></header>
      <div class="prep-grid"><div>
      <h3>${total-remaining} of ${total} lessons reviewed</h3>
      <p>Allow about 15 minutes per lesson. Lessons with questions due for review come first in each topic.</p>
      ${session.map(row).join('')}
      ${previous.length ? `<details ${expanded?'open':''}><summary>Previously reviewed (${previous.length})</summary>
        <p>Uncheck a lesson to return it to your study plan.</p>${previous.map(row).join('')}</details>` : ''}
      <p role="status">${!remaining?'All lessons reviewed. Test yourself with a quiz.':session.every(({s})=>p.done.includes(s.id))?'Today’s session is complete. Come back tomorrow for the next set.':''}</p>
      ${days!==null && days>=0 && remaining>Math.max(1,days)*p.minutes/15?'<p>At this pace some lessons may be left over. Narrow your topics or add study time.</p>':''}
      </div><div><h3>Readiness by topic</h3><p>Quiz results show your best score across levels. Mock results use only ${LEVELS[p.level]} questions from your last 10 interviews. Automatic matching can miss valid answers.</p>
      <button class="btn" data-prep-mock>Start ${LEVELS[p.level]} mock interview</button>
      ${mods.map(m=>{
        const n = m.quiz.length, score = SC[m.id];
        const tested = Number.isInteger(score) && score>=0 && score<=n;
        return `<div class="prep-row"><div><strong>${esc(m.title)}</strong>
          <small>${LEVELS[p.level]} mock · ${prepEvidence(m.id,p.level)}</small>
          <small>Quiz · ${!n?'No quiz available':tested?score+' / '+n+' correct'+(score/n<0.7?' · Review recommended':''):'Not assessed'}</small></div>
          <a href="${H(n?'quiz-'+m.id:m.id)}">${!n?'Study':tested?'Retry quiz':'Take quiz'}</a></div>`;
      }).join('')}</div></div>
      <button class="btn" data-remove>Remove plan</button><p role="alert"></p>`;
    $('[data-prep-mock]',panel).onclick = () => {
      IVP.lvl = p.level;
      IVP.mods = [...p.topics];
      ivSave();
      goTo('mock-interview');
    };
    $('[data-edit]',panel).onclick = edit;
    $('[data-remove]',panel).onclick = () => {
      if (!confirm('Remove your plan and lesson checkmarks? Your quiz scores and reading history will stay.')) return;
      if (!prepStore.save(null)) { $('[role=alert]',panel).textContent = warning; return; }
      profile = null;
      render();
      open.focus();
    };
  }
  panel.onchange = event => {
    const input = event.target, today = prepToday();
    // A different tab may have checked a lesson, edited the plan or removed it.
    const latest = prepStore.read();
    if (!latest || !latest.topics.some(id => M.find(m=>m.id===id).secs.some(s=>s.id===input.value))) {
      profile = latest;
      render();
      open.focus();
      return;
    }
    const update = list => input.checked ? [...new Set([...list,input.value])] : list.filter(id=>id!==input.value);
    const reopened = new Set(latest.day === today ? latest.reopened : []);
    if (input.checked) reopened.delete(input.value);
    else reopened.add(input.value);
    const next = {...latest,reopened:[...reopened],done:update(latest.done),day:today,
      checked:update(latest.day===today?latest.checked:[])};
    if (!prepStore.save(next)) {
      input.checked = !input.checked;
      $('[role=alert]',panel).textContent = warning;
      return;
    }
    profile = next;
    render();
    const same = Array.from(panel.querySelectorAll('input')).find(i=>i.value===input.value);
    (same || $('summary',panel) || $('[data-edit]',panel)).focus({preventScroll:true});
  };
  render();
}
