// ---- app.js ----
// ================= UTILITIES =================
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ICONS = {
  start: 'M4 11l8-7 8 7v9H4z M10 20v-6h4v6',
  basics: 'M12 3l9 4.5-9 4.5-9-4.5z M3 12l9 4.5 9-4.5 M3 16.5l9 4.5 9-4.5',
  translate: 'M4 7h10 M4 7l3-3 M4 7l3 3 M20 17H10 M20 17l-3-3 M20 17l-3 3',
  build: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z',
  storage: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6 M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  identity: 'M3 5h18v14H3z M8.5 12a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4z M5 16.5a3.6 3.6 0 0 1 7 0 M14 9h4 M14 12.5h4',
  access: 'M6 11V8a6 6 0 0 1 12 0v3 M5 11h14v10H5z M12 15v3',
  cli: 'M3 4h18v16H3z M7 9l3 3-3 3 M12 15h5',
  daily: 'M4 5h16v15H4z M4 9h16 M8 3v4 M16 3v4 M8 14l2.5 2.5L16 12',
  missions: 'M5 21V4 M5 4h11l-2 4 2 4H5',
  academy: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z M4 21V5 M8 7h7',
  interview: 'M4 4h16v12H8l-4 4z M8 9h8 M8 12h5',
  arrow: 'M5 12h14 M13 6l6 6-6 6',
  cloud: 'M7 18h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.3 9.3 4.4 4.4 0 0 0 7 18z',
  shield: 'M12 3l8 3v6c0 4.6-3.4 8.3-8 9-4.6-.7-8-4.4-8-9V6z',
  copy: 'M8 8h12v12H8z M4 16V4h12',
  check: 'M5 12l5 5 9-10',
  users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M2 20a7 7 0 0 1 14 0 M16 4a3.5 3.5 0 0 1 0 7 M18 13.5a6.5 6.5 0 0 1 4 6.5',
  alert: 'M12 3l10 18H2z M12 10v5 M12 18h.01',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 7v5l3 2',
  play: 'M7 4l12 8-12 8z',
  refresh: 'M20 11a8 8 0 0 0-14.9-3.9 M4 4v4h4 M4 13a8 8 0 0 0 14.9 3.9 M20 20v-4h-4',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4z M10 21h4',
  key: 'M14 10a4 4 0 1 0-1.2 2.8L20 20 M17 17l2-2 M15 15l2-2',
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M3 12h18 M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z',
  trash: 'M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13',
  value: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M15 8.5c-.6-1-1.7-1.5-3-1.5-1.7 0-3 .9-3 2.3 0 3 6 1.7 6 4.6 0 1.4-1.3 2.4-3 2.4-1.4 0-2.6-.6-3.2-1.6 M12 5.5V7 M12 17v1.5',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1 M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'
};
const icon = (k, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[k] || ''}"/></svg>`;

let toastT = null;
function toast(msg) { const t = $('#toast'); if (!t) return; t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2800); }
function modal(html) { const m = $('#modal'); m.innerHTML = `<div class="scrim" data-a="closeModal"></div><div class="dialog" role="dialog" aria-modal="true">${html}</div>`; m.hidden = false; const f = m.querySelector('button,input,select'); if (f) f.focus(); }
function closeModal() { const m = $('#modal'); m.hidden = true; m.innerHTML = ''; }
async function copyText(txt) { try { await navigator.clipboard.writeText(txt); toast('Copied to the clipboard'); } catch (e) { toast('Copy was blocked here. Select the text and copy it yourself.'); } }
const topLevel = (() => { try { return window.self === window.top; } catch (e) { return false; } })();
// Saving files: inside the Claude artifact viewer the page asks the downloads capability; opened on its own (GitHub Pages, a local file) it uses a normal download link.
let DL = null;
try { if (window.claude && typeof window.claude.use === 'function') window.claude.use('downloads').then(d => { if (d) { DL = d; if (['cli', 'daily'].includes(S.tab)) render(); } }).catch(() => { }); } catch (e) { }
const viewerOk = name => /\.(md|txt|json|csv)$/i.test(name);
function canSave(name) { return (!!DL && viewerOk(name)) || topLevel; }
function download(name, text) {
  if (DL && viewerOk(name)) {
    DL.save({ filename: name, data: text }).then(r => { if (r && r.status === 'saved') toast('Saved ' + name); }).catch(e => {
      const c = e && e.code;
      if (c === 'declined') return;
      if (c === 'rate_limited') { toast('A save is already waiting for you. Try again in a moment.'); return; }
      if (c === 'too_large' || c === 'bad_request' || c === 'transform_error') { toast('That file could not be saved. Use Copy.'); return; }
      DL = null; render();
      toast(c === 'host_unavailable' ? 'This app cannot save files. Open the lab in a browser, or use Copy.' : 'Saving is not available here. Use Copy.');
    });
    return;
  }
  if (!topLevel) { toast('Download is not available here. Use Copy.'); return; }
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); } catch (e) { toast('Download is not available here. Use Copy.'); }
}

// ================= STATE =================
const KEY = 'mcadmin:v1';
function freshState() {
  return { tab: 'start', country: detectCountry(),
    con: { pick: { build: 'az-lz', storage: 'az-st', identity: 'entra-user' }, at: {}, forms: {}, show: {}, checked: false, phase: {}, act: {} },
    acc: accFresh(), cli: { task: 'az1', cmd: {}, done: {}, ran: {}, hint: {}, fresh: {} },
    tr: { q: '', cloud: 'all', fc: null, fcRight: 0, fcSeen: 0 }, daily: { rb: 'rb1', cloud: 'az', done: {} },
    mission: null, missionsDone: {}, tickets: {}, quiz: {}, iv: {}, mod: 'm1', ivTopic: 'all', done: {}, hint: {}, solShown: {},
    mLevel: 'all', mArea: 'all', mHide: false, tLevel: 'all', tProv: 'all', tHide: false,
    bg: 'default', bgCustom: '#2f5fd0', bx: { i: 0 } };
}
let S = {};
function load() {
  S = freshState();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const v = JSON.parse(raw); const f = freshState(); S = Object.assign(f, v);
      S.con = Object.assign(f.con, v.con || {}); S.con.pick = Object.assign(freshState().con.pick, (v.con || {}).pick || {});
      S.acc = accMerge(v.acc); S.cli = Object.assign(f.cli, v.cli || {}); S.tr = Object.assign(f.tr, v.tr || {}); S.daily = Object.assign(f.daily, v.daily || {}); S.bx = Object.assign(f.bx, v.bx || {});
    }
  } catch (e) { /* storage may be unavailable */ }
  try { if (window.claude && window.claude.hot && window.claude.hot.data && window.claude.hot.data.S) S = Object.assign(S, window.claude.hot.data.S); } catch (e) { }
}
let saveT = null;
function save() { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }, 250); }
try { window.claude && window.claude.hot && window.claude.hot.snapshot && window.claude.hot.snapshot(() => ({ S })); } catch (e) { }

// ================= COUNTRY =================
function detectCountry() { try { return /^America\//.test(Intl.DateTimeFormat().resolvedOptions().timeZone || '') ? 'us' : 'uk'; } catch (e) { return 'uk'; } }
const CTRY = () => COUNTRIES[S.country] || COUNTRIES.uk;
const sym = () => CTRY().sym;
// Country words in briefs, commands and tickets: {azr} (uksouth or eastus), {awr}, {gcr}, {dom}, {m:500/650} (£500 in the UK, $650 in the US) and so on.
function loc(s) {
  if (s == null || String(s).indexOf('{') < 0) return s;
  const C = CTRY();
  return String(s).replace(/\{(\w+)(?::(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?))?\}/g, (all, k, uk, us) => {
    if (k === 'm' && uk) { const n = C.key === 'us' ? us : uk; return C.sym + (n.indexOf('.') >= 0 ? (+n).toFixed(2) : (+n).toLocaleString('en-GB')); }
    return C[k] != null && typeof C[k] !== 'object' ? C[k] : all;
  });
}

// ================= PROGRESS =================
function modDone(m) { return m.quiz.every((q, i) => S.quiz[m.id + ':' + i] === q.a); }
function progress() {
  const items = [S.done.basics, S.done.translate, S.done.access].concat(CON_ALL.map(p => S.done['con:' + p]), CLOUD_ORDER.map(c => cliTrackDone(c)), MODULES.map(modDone));
  const md = MISSIONS.filter(m => S.missionsDone[m.id]).length; const ts = TICKETS.filter(t => S.tickets[t.id] === 'solved').length; const rb = RUNBOOKS.filter(r => S.daily.done[r.id]).length;
  return Math.round(100 * (items.filter(Boolean).length + 10 * md / MISSIONS.length + 6 * ts / TICKETS.length + 4 * rb / RUNBOOKS.length) / (items.length + 20));
}

// ================= SHELL =================
const TABS = [['start', 'Start here'], ['basics', 'Basics'], ['translate', 'Translate'], ['build', 'Build it'], ['storage', 'Storage'], ['identity', 'Identity & SSO'], ['access', 'Access'], ['cli', 'CLI lab'], ['daily', 'Day to day'], ['missions', 'Missions'], ['academy', 'Academy'], ['interview', 'Interview prep']];
const VIEWS = {};
const after = [];
// Input handlers registered by each view: each returns true when it handled the event.
const ON_CHANGE = [], ON_INPUT = [], ON_KEY = [];
const BGS = [['default', 'Default', '#ffffff'], ['sky', 'Sky', '#3b82f6'], ['mint', 'Mint', '#10b981'], ['sand', 'Sand', '#d4a017'], ['lilac', 'Lilac', '#8b5cf6'], ['rose', 'Rose', '#f43f5e'], ['slate', 'Slate', '#64748b']];
const HEX = /^#[0-9a-f]{6}$/i;
function applyBg() {
  const r = document.documentElement;
  const k = S.bg === 'custom' || BGS.some(b => b[0] === S.bg) ? S.bg : 'default';
  r.setAttribute('data-bg', k);
  if (k === 'custom' && HEX.test(S.bgCustom || '')) r.style.setProperty('--tint', S.bgCustom); else r.style.removeProperty('--tint');
  $$('.bgsw .sw').forEach(b => { const on = (b.dataset.c || 'custom') === k; b.classList.toggle('on', on); if (b.tagName === 'BUTTON') b.setAttribute('aria-pressed', on); });
}
function renderTop() {
  applyBg();
  const pc = progress();
  $('#ring').style.setProperty('--p', pc); $('#ring span').textContent = pc + '%';
  $('#ring').setAttribute('aria-label', 'Progress ' + pc + ' per cent');
  $$('.curseg button').forEach(b => { const on = b.dataset.c === S.country; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  const md = MISSIONS.filter(m => S.missionsDone[m.id]).length;
  $('#tabs').innerHTML = TABS.map(([id, l]) => `<button role="tab" class="${S.tab === id ? 'on' : ''}" data-a="tab" data-t="${id}" aria-selected="${S.tab === id}">${icon(id)}${l}${id === 'missions' ? ` <i class="badge ${md ? 'ok' : ''}">${md}/${MISSIONS.length}</i>` : ''}</button>`).join('');
}
function render() {
  const ae = document.activeElement; const fid = ae && ae.id; let selr = null;
  try { if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA') && typeof ae.selectionStart === 'number') selr = [ae.selectionStart, ae.selectionEnd]; } catch (e) { }
  evalMission();
  renderTop();
  const v = $('#view'); v.dataset.tab = S.tab;
  v.innerHTML = (VIEWS[S.tab] || VIEWS.start)();
  while (after.length) { try { after.shift()(); } catch (e) { console.error(e); } }
  if (fid) { const el = document.getElementById(fid); if (el) { el.focus({ preventScroll: true }); if (selr) try { el.setSelectionRange(selr[0], selr[1]); } catch (e) { } } }
  save();
}
function go(tab) { S.tab = tab; try { if (location.hash !== '#' + tab) history.replaceState(null, '', '#' + tab); } catch (e) { } render(); window.scrollTo({ top: 0 }); }
function codeBox(title, code, file) { return `<div class="codehead"><b>${esc(title)}</b><div class="row"><button class="b sm" data-a="copy" data-c="${esc(code)}">${icon('copy')} Copy</button>${file && canSave(file) ? `<button class="b sm" data-a="dl" data-f="${esc(file)}" data-c="${esc(code)}">Download</button>` : ''}</div></div><pre>${esc(code)}</pre>`; }

// ================= START =================
VIEWS.start = () => {
  const pc = progress(); const C = CTRY();
  const conDone = g => CON_GROUPS[g].some(p => S.done['con:' + p]);
  const path = [
    ['basics', 'Learn the basics', 'Twelve short steps: the cloud model, regions, the hierarchy, naming, identity, access, storage, SSO and guardrails, in plain English.', S.done.basics],
    ['translate', 'Learn the three dialects', 'The same idea has three names. A side-by-side table and flashcards.', S.done.translate],
    ['build', 'Create the foundations', 'A resource group, a Google Cloud project and an AWS account, named, tagged and protected.', conDone('build')],
    ['storage', 'Build secure storage', 'A storage account, a bucket and an S3 bucket: private, recoverable and in the right place.', conDone('storage')],
    ['identity', 'Set up identity and SSO', 'A new starter, a leaver, and Entra ID single sign-on into AWS and Google Cloud.', conDone('identity')],
    ['access', 'Control who can do what', 'Assign roles at the right scope and test what each person can really reach.', S.done.access],
    ['cli', 'Practise the command line', 'Checked tasks with az, gcloud and aws.', CLOUD_ORDER.some(cliTrackDone)],
    ['daily', 'Run the day to day', 'Ten runbooks for the requests that fill an infrastructure engineer\'s week.', Object.keys(S.daily.done).length > 0],
    ['missions', 'Take on missions', 'Fifty scenario briefs at basic, intermediate and advanced level, and twenty fault tickets.', Object.keys(S.missionsDone).length > 0]];
  return `<div class="page">
  <section class="hero">
    <div>
      <h1>Administer Azure, Google Cloud and AWS side by side</h1>
      <p class="lede">For IT engineers moving into infrastructure. Create the places resources live, build storage that stays private and recoverable, give people the access they need and nothing more, and sign everyone in with one identity. The same jobs in all three clouds, from basic to advanced.</p>
      <div class="gprog" aria-hidden="true"><span style="width:${pc}%"></span></div>
      <p class="muted">${pc}% of the lab complete. Your progress stays in this browser.</p>
      <p class="muted">Set for the ${esc(C.label)}: ${esc(C.azrN)}, ${esc(C.gcrN)} and ${esc(C.awrN)} regions, ${esc(C.dom)}, money in ${C.cur === 'GBP' ? 'pounds' : 'dollars'}. <button class="linkb" data-a="country" data-c="${C.key === 'uk' ? 'us' : 'uk'}">Switch to the ${C.key === 'uk' ? 'US' : 'UK'}</button></p>
      <div class="row" style="margin-top:12px"><button class="b primary" data-a="tab" data-t="basics">${icon('basics')} Start with the basics</button><button class="b" data-a="tab" data-t="storage">Build secure storage</button><button class="b" data-a="tab" data-t="missions">See the missions</button></div>
    </div>
    <div>${cloudFigure('hero')}</div>
  </section>
  <section class="block"><h2>Your path</h2><p class="sub">Work through in order, or jump in anywhere.</p>
    <div class="path">${path.map((p, i) => `<button class="pcard ${p[3] ? 'done' : ''}" data-a="tab" data-t="${p[0]}"><span class="pn">${p[3] ? '✓' : i + 1}</span><b>${p[1]}</b><span>${p[2]}</span></button>`).join('')}</div></section>
  <section class="block two">
    <div class="panel"><h2>Moving into infrastructure? Think of a building</h2>
      <p class="like"><b>Think of it like this.</b> A cloud is a huge serviced office building. The organisation is the lease, the floors are your management groups, folders or OUs, each office is a subscription, project or account with its own meter, and the desks are your resources. Identity is the security desk that issues badges; access control decides which doors each badge opens; storage is the filing room. Your job as an admin: build the offices, lock the filing room, and give every badge exactly the doors it needs.</p>
      <div class="rule5">${[['1', 'Organise', 'Hierarchy, names and tags.'], ['2', 'Identify', 'Users, groups and SSO.'], ['3', 'Authorise', 'Roles at the right scope.'], ['4', 'Protect', 'Private, encrypted, recoverable.'], ['5', 'Operate', 'Runbooks, reviews and logs.']].map(x => `<div><b>${x[0]}</b><span><strong>${x[1]}</strong>${x[2]}</span></div>`).join('')}</div>
    </div>
    <div class="panel"><h2>What you need</h2>
      <p class="muted">Nothing to install to use this lab: the consoles, the access checker and the terminal are simulations. To practise for real:</p>
      <div class="grid3" style="grid-template-columns:minmax(0,1fr)">
        <div class="tool"><b>${icon('cloud')} Free accounts</b><span class="muted">Azure, Google Cloud and AWS all offer free credit or free tiers for new accounts. Set a budget alert on day one.</span></div>
        <div class="tool"><b>${icon('cli')} The three CLIs, or Cloud Shell</b><span class="muted">Azure CLI, Google Cloud CLI and AWS CLI v2. Each portal also has a browser shell with them installed.</span></div>
        <div class="tool"><b>${icon('identity')} A Microsoft Entra test tenant</b><span class="muted">A Microsoft 365 developer or trial tenant lets you practise users, groups and SSO without touching production.</span></div>
      </div>
    </div>
  </section>
  <section class="block"><h2>Levels</h2><p class="sub">Every mission and ticket has a level, so you can start where you are.</p>
    <div class="cards">
      <div class="card"><h3>${icon('basics')} Basic</h3><p>You know Windows, Microsoft 365 and a service desk. You are learning what a subscription, a bucket and a role assignment are, and doing them safely in the portal.</p></div>
      <div class="card"><h3>${icon('build')} Intermediate</h3><p>You can build things. Now you choose well: redundancy, network rules, data roles versus management roles, SCIM, and doing it from the command line.</p></div>
      <div class="card"><h3>${icon('shield')} Advanced</h3><p>You design and defend: guardrails at the top of the hierarchy, customer-managed keys, certificate and token renewals, access reviews and incidents across all three clouds.</p></div>
    </div></section>
  </div>`;
};

// ================= MISSIONS =================
function curMission() { return S.mission && MISSIONS.find(x => x.id === S.mission); }
function liveState() { const m = curMission(); const acc = {}; CLOUD_ORDER.forEach(c => { acc[c] = { b: S.acc.b[c], set: S.acc.set[c] }; }); return { con: m && m.con ? { [m.con]: cForm(m.con) } : {}, acc, cli: S.cli.fresh || {} }; }
function missionChecks(m) { return missionEval(m, liveState(), CTRY()).map(x => ({ ok: x.ok, text: loc(x.text) })); }
function evalMission() {
  const m = curMission(); if (!m || S.missionsDone[m.id]) return;
  if (missionChecks(m).every(x => x.ok)) { S.missionsDone[m.id] = true; setTimeout(() => toast('Mission complete: ' + loc(m.title)), 50); }
}
const TAB_NAME = { build: 'Build it', storage: 'Storage', identity: 'Identity & SSO', access: 'Access', cli: 'CLI lab' };
function missionBar() {
  const m = curMission(); if (!m || !m.go.includes(S.tab)) return '';
  const res = missionChecks(m); const n = res.filter(x => x.ok).length;
  return `<div class="mbar"><span>${icon('missions')} <b>Mission:</b> ${esc(loc(m.title))}</span><span class="pill ${n === res.length ? 'ok' : 'info'}">${n} of ${res.length} checks</span><button class="b sm" data-a="tab" data-t="missions">Open the brief</button></div>`;
}
const LEVELS = ['Basic', 'Intermediate', 'Advanced'];
const M_AREAS = [['all', 'All areas'], ['build', 'Build it'], ['storage', 'Storage'], ['identity', 'Identity & SSO'], ['access', 'Access'], ['cli', 'CLI lab']];
VIEWS.missions = () => {
  const m = curMission(); const tk = S.openTicket && TICKETS.find(t => t.id === S.openTicket);
  const md = MISSIONS.filter(x => S.missionsDone[x.id]).length; const ts = TICKETS.filter(t => S.tickets[t.id] === 'solved').length;
  const res = m ? missionChecks(m) : [];
  const ml = MISSIONS.filter(x => (S.mLevel === 'all' || x.level === S.mLevel) && (S.mArea === 'all' || x.go[0] === S.mArea) && !(S.mHide && S.missionsDone[x.id]));
  const tl = TICKETS.filter(t => (S.tLevel === 'all' || t.level === S.tLevel) && (S.tProv === 'all' || t.prov === S.tProv) && !(S.tHide && S.tickets[t.id] === 'solved'));
  const lv = l => MISSIONS.filter(x => x.level === l); const lvDone = l => lv(l).filter(x => S.missionsDone[x.id]).length;
  return `<div class="page">
    <div class="bhead"><div><h1>Missions and fault tickets</h1><p class="sub">Missions are client briefs: start one, then work in the tab it names, and the checklist ticks itself. Tickets are support cases to diagnose.</p></div><span class="pill ${md === MISSIONS.length ? 'ok' : 'info'}">${md} of ${MISSIONS.length} missions, ${ts} of ${TICKETS.length} tickets</span></div>
    <div class="lvbar">${LEVELS.map(l => `<div><b>${l}</b><div class="gprog"><span style="width:${lv(l).length ? 100 * lvDone(l) / lv(l).length : 0}%"></span></div><small class="muted">${lvDone(l)} of ${lv(l).length}</small></div>`).join('')}</div>
    ${m ? `<section class="block panel mbrief" id="brief"><div class="bhead"><div><span class="muted">${esc(m.level)} mission, ${esc(loc(m.client))}</span><h2 style="margin-top:4px">${esc(loc(m.title))}</h2></div><button class="b ghost sm" data-a="endMission">Leave mission</button></div>
      <p class="lede" style="font-size:16px">${esc(loc(m.story))}</p>
      <div class="two"><div><h3>The brief</h3><ul class="notes">${m.reqs.map(x => `<li>${esc(loc(x))}</li>`).join('')}</ul>
        <div class="row" style="margin-top:12px">${m.go.map((t, i) => `<button class="b ${i ? '' : 'primary'}" data-a="tab" data-t="${t}">${icon(t)} Open ${TAB_NAME[t]}</button>`).join('')}</div>
        <div class="row" style="margin-top:8px"><button class="b sm" data-a="mHint">${S.hint[m.id] ? 'Hide the hint' : 'Show a hint'}</button><button class="b sm ghost" data-a="mSolve">Show a solution</button><button class="b sm ghost" data-a="mRestart">Start again</button></div>
        ${S.hint[m.id] ? `<p class="why" style="margin-top:8px"><b>Hint.</b> ${esc(loc(m.hint))}</p>` : ''}
        ${S.solShown[m.id] ? '<p class="muted" style="margin-top:8px">A working solution is loaded. Open the tab to see it, then try changing it.</p>' : ''}</div>
        <div><h3>Checklist</h3><ul class="objl">${res.map(x => `<li class="${x.ok ? 'ok' : 'no'}">${esc(x.text)}</li>`).join('')}</ul>
        ${S.missionsDone[m.id] ? `<div class="status ok" style="margin-top:10px">Mission complete. ${m.learn ? esc(loc(m.learn)) : 'Pick the next brief.'}</div>` : ''}</div></div>
    </section>` : ''}
    <section class="block"><div class="bhead"><h2>Client missions</h2><div class="filters"><div class="seg">${['all'].concat(LEVELS).map(l => `<button class="${S.mLevel === l ? 'on' : ''}" data-a="mFilter" data-k="mLevel" data-v="${l}">${l === 'all' ? 'All levels' : l}</button>`).join('')}</div><select data-b="mArea" aria-label="Area" style="width:auto">${M_AREAS.map(([k, v]) => `<option value="${k}" ${S.mArea === k ? 'selected' : ''}>${v}</option>`).join('')}</select><label class="chk"><input type="checkbox" data-b="mHide" ${S.mHide ? 'checked' : ''}> Hide done</label><button class="b sm" data-a="mRandom">Random mission</button></div></div>
      <div class="cards">${ml.map(x => `<div class="card mcard lv-${x.level.toLowerCase()}"><div class="row" style="justify-content:space-between;margin-top:0;padding-top:0"><small class="muted">${esc(x.level)}, ${x.go.map(t => TAB_NAME[t]).join(' + ')}${x.clouds ? ', ' + x.clouds.map(c => CLOUDS[c].name).join(' and ') : ''}</small>${S.missionsDone[x.id] ? '<span class="pill ok">Done</span>' : ''}</div><h3>${esc(loc(x.title))}</h3><p>${esc(loc(x.client))}</p><p>${esc(loc(x.story).split('. ')[0])}.</p><div class="row"><button class="b ${S.mission === x.id ? 'primary' : ''}" data-a="startMission" data-m="${x.id}">${S.mission === x.id ? 'In progress' : 'Start mission'}</button></div></div>`).join('') || '<p class="muted">Nothing left here. Untick "Hide done" or change the filters.</p>'}</div></section>
    ${tk ? ticketView(tk) : ''}
    <section class="block"><div class="bhead"><h2>Fault tickets</h2><div class="filters"><select data-b="tProv" aria-label="Area" style="width:auto"><option value="all">All areas</option>${Object.entries(TK_PROV).map(([k, v]) => `<option value="${k}" ${S.tProv === k ? 'selected' : ''}>${v}</option>`).join('')}</select><div class="seg">${['all'].concat(LEVELS).map(l => `<button class="${S.tLevel === l ? 'on' : ''}" data-a="mFilter" data-k="tLevel" data-v="${l}">${l === 'all' ? 'All levels' : l}</button>`).join('')}</div><label class="chk"><input type="checkbox" data-b="tHide" ${S.tHide ? 'checked' : ''}> Hide solved</label></div></div>
      <p class="sub">Each is based on a common real-world case. Read the evidence, pick the cause, then see the fix in the console and on the command line.</p>
      <div class="cards">${tl.map(t => `<div class="card"><div class="row" style="justify-content:space-between;margin-top:0;padding-top:0"><small class="muted">${esc(TK_PROV[t.prov])}, ${esc(t.level)}</small>${S.tickets[t.id] === 'solved' ? '<span class="pill ok">Solved</span>' : ''}</div><h3>${esc(t.title)}</h3><p>${esc(loc(t.ticket))}</p><div class="row"><button class="b" data-a="openTicket" data-t="${t.id}">Open ticket</button></div></div>`).join('') || '<p class="muted">No tickets match these filters.</p>'}</div></section>
  </div>`;
};
function ticketView(t) {
  const st = S.tickets[t.id + ':pick'];
  return `<section class="block panel mbrief" id="ticket"><div class="bhead"><div><span class="muted">${esc(TK_PROV[t.prov])} ticket, ${esc(t.level)}</span><h2 style="margin-top:4px">${esc(t.title)}</h2></div><button class="b ghost sm" data-a="closeTicket">Close</button></div>
    <p>${esc(loc(t.ticket))}</p><h3>Evidence</h3><div class="evidence">${esc(loc(t.evidence))}</div>
    <fieldset class="quiz" style="margin-top:12px"><legend>${esc(loc(t.q))}</legend>${t.opts.map((o, i) => `<button class="qo ${st != null ? (i === t.a ? 'right' : i === st ? 'wrong' : '') : ''}" data-a="pickTicket" data-t="${t.id}" data-i="${i}" ${st != null ? 'disabled' : ''}>${esc(loc(o))}</button>`).join('')}
    ${st != null ? `<p class="why"><b>${st === t.a ? 'Correct.' : 'Not quite.'}</b> ${esc(loc(t.why))}</p><h3>In the console</h3><p>${esc(loc(t.fix.portal))}</p><div class="codehead"><b>On the command line</b><button class="b sm" data-a="copy" data-c="${esc(loc(t.fix.cli))}">${icon('copy')} Copy</button></div><pre>${esc(loc(t.fix.cli))}</pre>${st !== t.a ? '<button class="b sm" data-a="retryTicket" data-t="' + t.id + '">Try again</button>' : ''}` : ''}</fieldset></section>`;
}
// Only what a mission uses is reset, so starting one never wipes work elsewhere.
function applyMissionState(st, m) {
  Object.keys(st.con || {}).forEach(p => { S.con.forms[p] = JSON.parse(JSON.stringify(st.con[p])); const g = conGroupOf(p); if (g) S.con.pick[g] = p; S.con.at = S.con.at || {}; S.con.at[p] = 0; S.con.phase[p] = 'form'; delete S.con.act[p]; });
  if (st.acc) { Object.keys(st.acc).forEach(c => { S.acc.b[c] = JSON.parse(JSON.stringify(st.acc[c].b)); S.acc.set[c] = Object.assign({}, ACC[c].setDef, st.acc[c].set); }); S.acc.cloud = Object.keys(st.acc)[0]; if (m && m.target) S.acc.target[S.acc.cloud] = m.target; }
  const ids = Object.keys(st.cli || {});
  if (ids.length) {
    S.cli.fresh = S.cli.fresh || {};
    ids.forEach(id => { if (st.cli[id]) { S.cli.fresh[id] = true; S.cli.done[id] = true; const t = CLI_TASKS.find(x => x.id === id); if (t) { S.cli.cmd[id] = cliRef(t); S.cli.ran[id] = true; } } else { delete S.cli.fresh[id]; delete S.cli.ran[id]; S.cli.cmd[id] = ''; } });
    S.cli.task = ids[0];
  }
}

// ================= ACADEMY =================
VIEWS.academy = () => {
  const m = MODULES.find(x => x.id === S.mod) || MODULES[0];
  return `<div class="page">
    <div class="bhead"><div><h1>Academy</h1><p class="sub">Eight short modules: an analogy, the points that matter at work and in interviews, and a quick quiz.</p></div><span class="pill info">${MODULES.filter(modDone).length} of ${MODULES.length} quizzes passed</span></div>
    <div class="mods">${MODULES.map((x, i) => `<button class="mod ${x.id === m.id ? 'on' : ''} ${modDone(x) ? 'done' : ''}" data-a="mod" data-m="${x.id}"><span class="mn">${modDone(x) ? '✓' : i + 1}</span><span><b>${esc(loc(x.title))}</b><small>${x.mins} min read</small></span></button>`).join('')}</div>
    <section class="block panel reader" style="margin-top:16px"><h2>${esc(loc(m.title))}</h2><p class="lede" style="font-size:16.5px">${esc(loc(m.intro))}</p>
      <p class="like"><b>Think of it like this.</b> ${esc(m.like)}</p>
      <ul class="points" style="margin-top:14px">${m.points.map(p => `<li>${esc(loc(p))}</li>`).join('')}</ul>
      <h3>Quick quiz</h3>${m.quiz.map((q, qi) => { const k = m.id + ':' + qi; const ans = S.quiz[k]; return `<fieldset class="quiz"><legend>${esc(loc(q.q))}</legend>${q.o.map((o, i) => `<button class="qo ${ans != null ? (i === q.a ? 'right' : i === ans ? 'wrong' : '') : ''}" data-a="quiz" data-k="${k}" data-i="${i}" ${ans != null ? 'disabled' : ''}>${esc(loc(o))}</button>`).join('')}${ans != null ? `<p class="why"><b>${ans === q.a ? 'Right.' : 'Not quite.'}</b> ${esc(loc(q.why))}</p>${ans !== q.a ? `<button class="b sm" data-a="quizReset" data-k="${k}">Try again</button>` : ''}` : ''}</fieldset>`; }).join('')}
    </section>
    <section class="block"><h2>Sources and accuracy</h2><p class="sub">Product facts in this lab were checked against the providers' documentation on ${esc(META.checked)}. Clouds change every month: check the page before you rely on a detail for a client.</p>
      <div class="scroll"><table><thead><tr><th>Fact</th><th>Source</th></tr></thead><tbody>${SOURCES.map(s => `<tr><td>${esc(s[0])}</td><td><a href="${esc(s[2])}" target="_blank" rel="noopener">${esc(s[1])}</a></td></tr>`).join('')}</tbody></table></div></section>
  </div>`;
};

// ================= INTERVIEW =================
VIEWS.interview = () => {
  const topics = ['all'].concat([...new Set(IVQ.map(q => q.topic))]);
  const list = IVQ.map((q, i) => ({ q, i })).filter(x => S.ivTopic === 'all' || x.q.topic === S.ivTopic);
  const known = IVQ.filter((q, i) => S.iv[i] === 'know').length;
  return `<div class="page">
    <div class="bhead"><div><h1>Interview prep</h1><p class="sub">Questions that come up for infrastructure, cloud engineer and cloud administrator roles. Answer out loud first, then open the model answer and mark how you did.</p></div><span class="pill ${known === IVQ.length ? 'ok' : 'info'}">${known} of ${IVQ.length} marked as known</span></div>
    <div class="filters"><div class="seg">${topics.map(t => `<button class="${S.ivTopic === t ? 'on' : ''}" data-a="ivTopic" data-v="${esc(t)}">${t === 'all' ? 'All topics' : esc(t)}</button>`).join('')}</div><button class="b sm" data-a="ivRandom">Random question</button></div>
    <div class="cards" style="grid-template-columns:repeat(auto-fill,minmax(300px,1fr))">${list.map(({ q, i }) => `<div class="card ivq ${S.iv[i] || ''}" id="iv${i}"><small class="muted">${esc(q.topic)}</small><h3>${esc(loc(q.q))}</h3>
      <details ${S.ivOpen === i ? 'open' : ''}><summary>Model answer</summary><p style="margin-top:8px">${esc(loc(q.a))}</p><p class="muted"><b>Mention:</b> ${q.k.map(esc).join(', ')}</p></details>
      <div class="row"><button class="b sm ${S.iv[i] === 'know' ? 'primary' : ''}" data-a="ivMark" data-i="${i}" data-v="know">I know this</button><button class="b sm ${S.iv[i] === 'revise' ? 'primary' : ''}" data-a="ivMark" data-i="${i}" data-v="revise">Revise</button></div></div>`).join('')}</div>
  </div>`;
};

// ================= ACTIONS =================
const ACT = {
  tab: el => go(el.dataset.t),
  country: el => {
    const c = el.dataset.c; if (!COUNTRIES[c] || c === S.country) return;
    S.country = c; if (!$('#modal').hidden) closeModal(); render();
    const C = COUNTRIES[c]; toast(C.label + ': ' + C.azrN + ', ' + C.gcrN + ' and ' + C.awrN + ' regions, money in ' + (c === 'us' ? 'US dollars' : 'pounds') + '.');
  },
  closeModal: () => closeModal(),
  copy: el => copyText(el.dataset.c || ''),
  dl: el => download(el.dataset.f, el.dataset.c || ''),
  startMission: el => {
    const m = MISSIONS.find(x => x.id === el.dataset.m); S.mission = m.id; delete S.solShown[m.id];
    applyMissionState(missionState(m, 'setup'), m);
    go('missions'); const b = $('#brief'); if (b) b.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },
  endMission: () => { S.mission = null; render(); },
  mHint: () => { const m = curMission(); if (m) { S.hint[m.id] = !S.hint[m.id]; render(); } },
  mSolve: () => { const m = curMission(); if (!m) return; applyMissionState(missionState(m, 'sol'), m); S.solShown[m.id] = true; render(); toast('A working solution is loaded into the ' + m.go.map(t => TAB_NAME[t]).join(' and ') + ' tab' + (m.go.length > 1 ? 's' : '') + '.'); },
  mRestart: () => { const m = curMission(); if (!m) return; applyMissionState(missionState(m, 'setup'), m); delete S.solShown[m.id]; render(); toast('Back to the starting point for this mission.'); },
  mFilter: el => { S[el.dataset.k] = el.dataset.v; render(); },
  mRandom: () => { const left = MISSIONS.filter(x => !S.missionsDone[x.id] && (S.mLevel === 'all' || x.level === S.mLevel)); const pool = left.length ? left : MISSIONS; ACT.startMission({ dataset: { m: pool[Math.floor(Math.random() * pool.length)].id } }); },
  openTicket: el => { S.openTicket = el.dataset.t; render(); const t = $('#ticket'); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
  closeTicket: () => { S.openTicket = null; render(); },
  pickTicket: el => { const t = TICKETS.find(x => x.id === el.dataset.t); const i = +el.dataset.i; S.tickets[t.id + ':pick'] = i; if (i === t.a) S.tickets[t.id] = 'solved'; render(); },
  retryTicket: el => { delete S.tickets[el.dataset.t + ':pick']; render(); },
  mod: el => { S.mod = el.dataset.m; render(); },
  quiz: el => { S.quiz[el.dataset.k] = +el.dataset.i; render(); },
  quizReset: el => { delete S.quiz[el.dataset.k]; render(); },
  ivTopic: el => { S.ivTopic = el.dataset.v; render(); },
  ivMark: el => { const i = +el.dataset.i; S.iv[i] = S.iv[i] === el.dataset.v ? null : el.dataset.v; render(); },
  ivRandom: () => { const i = Math.floor(Math.random() * IVQ.length); S.ivTopic = 'all'; S.ivOpen = i; render(); const c = $('#iv' + i); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' }); },
  menu: () => { modal(`<h2>Lab settings</h2>
    <h3>Your country</h3><p class="muted">Sets the regions (UK South, London and eu-west-2, or East US, us-east1 and us-east-1), the company domain, money in pounds or dollars, and the names in every tab, command and mission.</p>
    <div class="seg" role="group" aria-label="Country" style="margin-bottom:14px">${Object.values(COUNTRIES).map(c => `<button class="${S.country === c.key ? 'on' : ''}" data-a="country" data-c="${c.key}" aria-pressed="${S.country === c.key}">${c.label}</button>`).join('')}</div>
    <h3>Background colour</h3><p class="muted">Pick a colour for the page background. The lab uses a soft shade of it and keeps following your device's light or dark setting, so text stays easy to read.</p>
    <div class="bgsw" role="group" aria-label="Background colour">${BGS.map(([k, l, c]) => `<button class="sw" data-a="bgPick" data-c="${k}" style="--sw:${c}"><i aria-hidden="true"></i>${l}</button>`).join('')}<label class="sw"><input type="color" id="bgPick" value="${HEX.test(S.bgCustom || '') ? S.bgCustom : '#2f5fd0'}" aria-label="Choose your own background colour">Your own</label></div>
    <p class="muted">Your builds, access settings, commands, missions, quiz answers and colour choice are saved in this browser only.</p>
    <div class="row"><button class="b danger" data-a="resetAll">Reset all progress</button><button class="b" data-a="closeModal">Close</button></div>
    <h3>About</h3><p class="muted">8/24 Elite Multi-Cloud Admin Lab. Facts checked against Microsoft, Google Cloud and AWS documentation on ${META.checked}. The consoles, the access checker and the terminal are simulations: nothing here connects to a cloud or a tenant. Microsoft, Azure and Entra are trademarks of Microsoft; Google Cloud is a trademark of Google LLC; AWS is a trademark of Amazon.com, Inc. or its affiliates. This lab is independent and not endorsed by them.</p>`); applyBg(); },
  bgPick: el => { S.bg = el.dataset.c; applyBg(); save(); },
  resetAll: () => { try { localStorage.removeItem(KEY); } catch (e) { } S = freshState(); closeModal(); go('start'); }
};

function setPath(path, val) { const ks = path.split('.'); let o = S; for (let i = 0; i < ks.length - 1; i++) o = o[ks[i]]; o[ks[ks.length - 1]] = val; }
function bindVal(el) { if (el.type === 'checkbox') return el.checked; if (el.hasAttribute('data-n')) { const n = parseFloat(el.value); const mn = parseFloat(el.min), mx = parseFloat(el.max); return isNaN(n) ? (isNaN(mn) ? 0 : mn) : clamp(n, isNaN(mn) ? -Infinity : mn, isNaN(mx) ? Infinity : mx); } return el.value; }
// Text boxes re-render on change, but never between a press and a release, so the click still lands.
let ptrDown = false, pendRender = false;
const ptrUp = () => { ptrDown = false; if (pendRender) { pendRender = false; setTimeout(render, 0); } };
document.addEventListener('pointerdown', () => { ptrDown = true; }, true);
document.addEventListener('pointerup', ptrUp, true);
document.addEventListener('pointercancel', ptrUp, true);
function textLike(el) { return el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !['checkbox', 'radio', 'button', 'submit', 'color', 'range'].includes(el.type)); }
function softRender() { if (ptrDown) pendRender = true; else setTimeout(render, 0); }

function boot(data) {
  load();
  if (data && data.S) S = Object.assign(S, data.S);
  if (!COUNTRIES[S.country]) S.country = 'uk';
  const h = (location.hash || '').slice(1); if (TABS.some(t => t[0] === h)) S.tab = h;
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-a]'); if (!el) return;
    const fn = ACT[el.dataset.a];
    if (fn) { if (el.tagName === 'A') e.preventDefault(); fn(el, e); }
  });
  document.addEventListener('change', e => {
    const el = e.target;
    if (el.id === 'bgPick') { S.bg = 'custom'; S.bgCustom = el.value; applyBg(); save(); return; }
    if (el.dataset.b) { setPath(el.dataset.b, bindVal(el)); if (textLike(el)) softRender(); else render(); return; }
    for (const fn of ON_CHANGE) if (fn(el, e)) return;
  });
  document.addEventListener('input', e => { if (e.target.id === 'bgPick') { S.bg = 'custom'; S.bgCustom = e.target.value; applyBg(); save(); return; } for (const fn of ON_INPUT) if (fn(e.target, e)) return; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden) closeModal(); for (const fn of ON_KEY) if (fn(e)) return; });
  window.addEventListener('hashchange', () => { const t = (location.hash || '').slice(1); if (TABS.some(x => x[0] === t) && t !== S.tab) { S.tab = t; render(); } });
  render();
}
