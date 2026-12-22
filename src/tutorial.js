// ---- tutorial.js ----
// The tutorial: one cloud, from no experience to expert, in five stages. Each stage says what you will be able to do,
// then lists what to read, build, fix and type, with the next thing to do at the top.

// ================= ONE COPY PER CLOUD =================
// Modules and interview questions written once, with { az, gcp, aws } text, become one copy per cloud with an id of their own,
// so each track keeps its own progress.
const qid = s => { let h = 5381; for (const ch of String(s)) h = ((h << 5) + h + ch.charCodeAt(0)) >>> 0; return 'q' + h.toString(36); };
function perCloud(list, idOf) {
  const out = [];
  list.forEach(x => {
    if (x.track) { out.push(Object.assign({}, x, { id: x.id || idOf(x, x.track) })); return; }
    CLOUD_ORDER.forEach(c => { const y = {}; Object.keys(x).forEach(k => { y[k] = pick(x[k], c); }); y.track = c; y.id = x.id ? x.id + '-' + c : idOf(y, c); out.push(y); });
  });
  return out;
}
const STAGE_ORDER = ['Basic', 'Intermediate', 'Advanced', 'Expert'];
(() => {
  const mods = perCloud(MODULES, x => x.id);
  mods.forEach(m => { if (!m.stage) m.stage = /4$/.test(m.id) ? 'Advanced' : 'Intermediate'; });
  const keyed = mods.map((m, i) => [m, i]).sort((a, b) => (STAGE_ORDER.indexOf(a[0].stage) - STAGE_ORDER.indexOf(b[0].stage)) || (a[1] - b[1]));
  MODULES.splice(0, MODULES.length, ...keyed.map(x => x[0]));
  IVQ.splice(0, IVQ.length, ...perCloud(IVQ, (y, c) => qid(c + '|' + y.q)));
})();

// ================= STAGES =================
const STAGE_TEXT = {
  zero: { n: 'No experience', blurb: 'Never used a cloud console? Start here: plain-English basics, then six guided lessons that tell you exactly what to click and what to type.',
    can: { az: 'Explain regions, subscriptions and resource groups in plain English, and build your first resource group, storage account, network and server by following the steps.', gcp: 'Explain regions, projects and folders in plain English, and build your first project, bucket, VPC network and VM by following the steps.', aws: 'Explain Regions, accounts and OUs in plain English, and build your first account, bucket, VPC and EC2 instance by following the steps.' } },
  Basic: { n: 'Basic', blurb: 'You can find your way round. Now do the everyday jobs on your own, with the checks to guide you.',
    can: { az: 'Build each of those again without help, give people the right access, run your first Azure CLI commands and fix simple faults.', gcp: 'Build each of those again without help, give people the right access, run your first gcloud commands and fix simple faults.', aws: 'Build each of those again without help, give people the right access, run your first AWS CLI commands and fix simple faults.' } },
  Intermediate: { n: 'Intermediate', blurb: 'You can build. Now choose well, and run the day to day.',
    can: { az: 'Choose redundancy, network rules and data roles well, handle joiners and leavers in Entra ID, keep secrets in Key Vault, and do routine jobs from the command line.', gcp: 'Choose locations, firewall rules and roles well, handle joiners and leavers in Cloud Identity, keep secrets in Secret Manager, and do routine jobs from the command line.', aws: 'Choose storage classes, security groups and permission sets well, handle joiners and leavers in IAM Identity Center, keep secrets in Secrets Manager, and do routine jobs from the command line.' } },
  Advanced: { n: 'Advanced', blurb: 'You design and defend.',
    can: { az: 'Set guardrails at the top of the hierarchy, use managed identities and customer-managed keys, run PIM for admin roles, and handle incidents.', gcp: 'Set organisation policies, go keyless with Workload Identity Federation, use customer-managed keys, run Privileged Access Manager, and handle incidents.', aws: 'Set service control policies, use roles and permissions boundaries, encrypt with your own keys, run temporary elevated access with TEAM, and handle incidents.' } },
  Expert: { n: 'Expert', blurb: 'You put it all together, and can prove it.',
    can: { az: 'Deliver builds that span several screens, do the hardest jobs from the command line, design for an audit, and answer senior interview questions about Azure.', gcp: 'Deliver builds that span several screens, do the hardest jobs from the command line, design for an audit, and answer senior interview questions about Google Cloud.', aws: 'Deliver builds that span several screens, do the hardest jobs from the command line, design for an audit, and answer senior interview questions about AWS.' } }
};
function tutStages() {
  const t = T0();
  const mk = (label, sub, done, a, attrs) => ({ label, sub, done: !!done, a, attrs });
  const mods = l => trModules().filter(m => m.stage === l).map(m => mk(loc(m.title), m.mins + ' minute read and a quiz', modDone(m), 'tutMod', `data-m="${m.id}"`));
  const miss = l => trMissions().filter(m => m.level === l).map(m => mk(loc(m.title), loc(m.client), S.missionsDone[m.id], 'startMission', `data-m="${m.id}"`));
  const tix = l => trTickets().filter(x => x.level === l).map(x => mk(x.title, TK_PROV[x.prov] + ' ticket', S.tickets[x.id] === 'solved', 'tutTicket', `data-t="${x.id}"`));
  const clis = l => CLI_TASKS.filter(x => x.cloud === t && x.level === l).map(x => mk(loc(x.t), CLOUDS[t].cli + ': ' + x.noun, S.cli.done[x.id], 'tutCli', `data-t="${x.id}"`));
  const trbs = l => TRB_CASES.filter(x => x.track === t && x.level === l).map(x => mk(loc(x.title), (TK_PROV[x.prov] || x.prov) + ' case in the troubleshooting lab', trbDoneId(x.id), 'trOpen', `data-c="${x.id}"`));
  const vids = l => EXPLAINERS.filter(x => x.track === t && x.level === l).map(x => mk(x.title, 'Explainer video, ' + vClock(vidLen(vidById('x:' + x.id))) + ' with captions', vS().watched['x:' + x.id], 'vGo', `data-id="x:${x.id}"`));
  const G = (h, items, more) => ({ h, items, more });
  const zero = { k: 'zero', groups: [G('Learn the words', [mk('Basics: twelve short steps', 'The cloud in plain English, with something to try at every step', S.done['basics:' + t], 'tab', 'data-t="basics"')]),
    G('Watch first', vids('Basic'), { a: 'tab', attrs: 'data-t="videos"', t: 'Open Videos' }),
    G('Follow a lesson', trLessons().map(m => mk('Lesson ' + m.n + ': ' + loc(m.title), loc(m.story).split('. ')[0].replace(/\.?$/, '.'), S.missionsDone[m.id], 'startMission', `data-m="${m.id}"`)))] };
  const levels = LEVELS.map(l => ({ k: l, groups: [G('Read', mods(l), { a: 'tab', attrs: 'data-t="academy"', t: 'Open the academy' }), G('Watch', l === 'Basic' ? [] : vids(l), { a: 'tab', attrs: 'data-t="videos"', t: 'Open Videos' }), G('Build', miss(l), { a: 'tutLevel', attrs: `data-l="${l}"`, t: 'See all in Missions' }), G('Fix', tix(l), { a: 'tutLevel', attrs: `data-l="${l}"`, t: 'See all in Missions' }), G('Troubleshoot', trbs(l), { a: 'tab', attrs: 'data-t="trouble"', t: 'Open the troubleshooting lab' }), G('Type', clis(l), { a: 'tab', attrs: 'data-t="cli"', t: 'Open the CLI lab' })]
    .concat(l === 'Intermediate' ? [G('Run the day to day', RUNBOOKS.map(r => mk(r.t, r.when, rbDoneFor(r, t), 'tutRb', `data-r="${r.id}"`)), { a: 'tab', attrs: 'data-t="daily"', t: 'Open Day to day' })] : [])
    .concat(l === 'Expert' ? [G('Prove it in an interview', trIvq().filter(q => q.topic === 'Expert').map(q => mk(loc(q.q), 'Answer out loud, then mark it', S.iv[q.id] === 'know', 'tutIv', `data-i="${q.id}"`)), { a: 'tab', attrs: 'data-t="interview"', t: 'Open Interview prep' })] : [])
    .filter(g => g.items.length) }));
  const st = [zero].concat(levels);
  st.forEach(x => { Object.assign(x, STAGE_TEXT[x.k]); const all = [].concat(...x.groups.map(g => g.items)); x.total = all.length; x.done = all.filter(i => i.done).length; });
  return st;
}
function tutNext(st) { for (const x of st) for (const g of x.groups) { const i = g.items.find(y => !y.done); if (i) return Object.assign({ stage: x.n }, i); } return null; }
const tItem = i => `<button class="titem ${i.done ? 'done' : ''}" data-a="${i.a}" ${i.attrs}><span class="tk" aria-hidden="true">${i.done ? '✓' : ''}</span><span><b>${esc(i.label)}</b><small>${esc(i.sub)}</small></span>${i.done ? '<span class="sr">Done</span>' : ''}</button>`;
VIEWS.tutorial = () => {
  const t = T0(); const st = tutStages(); const nx = tutNext(st);
  const cur = st.find(x => x.k === (S.tut && S.tut.stage)) || st.find(x => x.done < x.total) || st[st.length - 1];
  const body = `<div class="bhead"><div><h2>${esc(cur.n)}</h2><p class="sub">${esc(cur.blurb)}</p></div><span class="pill ${cur.done === cur.total ? 'ok' : 'info'}">${cur.done} of ${cur.total} done</span></div>
    <p class="like"><b>By the end of this stage you can</b> ${esc(PC(cur.can).charAt(0).toLowerCase() + PC(cur.can).slice(1))}</p>
    ${cur.groups.map(g => { const left = g.items.filter(i => !i.done); const shown = (left.length ? left : g.items).slice(0, cur.k === 'zero' ? 12 : 4);
      return `<div class="tgroup"><h3>${esc(g.h)} <small class="muted">${g.items.length - left.length} of ${g.items.length}</small></h3><div class="tlist">${shown.map(tItem).join('')}</div>${g.more && g.items.length > shown.length ? `<button class="b sm" data-a="${g.more.a}" ${g.more.attrs}>${esc(g.more.t)} (${g.items.length})</button>` : ''}</div>`; }).join('')}`;
  return `<div class="page">
    <div class="bhead"><div><h1>Tutorial: ${esc(CLOUDS[t].name)}, from no experience to expert</h1><p class="sub">Five stages. Each one says what you will be able to do, then what to read, build, fix and type. Work through in order, or start at your level.</p></div>
      ${nx ? `<button class="b primary" data-a="${nx.a}" ${nx.attrs}>${icon('play')} Next: ${esc(nx.label)}</button>` : '<span class="pill ok">Every stage done</span>'}</div>
    <div class="stages" role="tablist" aria-label="Stages">${st.map((x, i) => `<button role="tab" aria-selected="${x.k === cur.k}" class="stg ${x.k === cur.k ? 'on' : ''} ${x.done === x.total ? 'done' : ''}" data-a="tutStage" data-k="${x.k}"><span class="sn">${x.done === x.total ? '✓' : i + 1}</span><b>${esc(x.n)}</b><span class="gprog"><span style="width:${x.total ? Math.round(100 * x.done / x.total) : 0}%"></span></span><small class="muted">${x.done} of ${x.total}</small></button>`).join('')}</div>
    <section class="block panel tstage">${body}</section>
  </div>`;
};

// ================= THE LESSON BAR =================
// Shown at the top of the tab a lesson works in: the step to do now, and every step with a tick.
const stepOk = (s, st, C) => missionEval({ checks: s.c.map(c => c.concat([''])) }, st, C).every(x => x.ok);
function lessonBar(m) {
  const st = liveState(); const C = CTRY(); const ok = m.steps.map(s => stepOk(s, st, C)); const cur = ok.indexOf(false); const n = ok.filter(Boolean).length;
  const L = trLessons(); const nextL = L[L.findIndex(x => x.id === m.id) + 1];
  return `<div class="lbar" role="region" aria-label="Lesson">
    <div class="lhead"><span>${icon('tutorial')} <b>Lesson ${m.n} of ${L.length}:</b> ${esc(loc(m.title))}</span><span class="pill ${cur < 0 ? 'ok' : 'info'}">${n} of ${m.steps.length} steps</span><button class="b sm ghost" data-a="lessonLeave">Leave the lesson</button></div>
    ${cur < 0 ? `<div class="status ok">Lesson complete. ${esc(loc(m.learn))}</div><div class="row"><button class="b primary" data-a="lessonNext">${nextL ? 'Next lesson: ' + esc(loc(nextL.title)) : 'On to the Basic stage'}</button><button class="b" data-a="tab" data-t="tutorial">Back to the tutorial</button></div>`
    : `<div class="lnow"><span class="lno">Step ${cur + 1}</span><div><b>${esc(loc(m.steps[cur].t))}</b>${m.steps[cur].tip ? `<p class="muted">${esc(loc(m.steps[cur].tip))}</p>` : ''}</div></div>
      <div class="row"><button class="b sm primary" data-a="lessonShow">Show me this step</button><button class="b sm ghost" data-a="lessonRestart">Start the lesson again</button></div>`}
    <ol class="lsteps">${m.steps.map((s, i) => `<li class="${ok[i] ? 'ok' : i === cur ? 'now' : ''}">${esc(loc(s.t))}</li>`).join('')}</ol>
  </div>`;
}

Object.assign(ACT, {
  tutStage: el => { S.tut = { stage: el.dataset.k }; render(); },
  tutMod: el => { S.mod = el.dataset.m; go('academy'); },
  tutLevel: el => { S.mLevel = el.dataset.l; S.tLevel = el.dataset.l; S.mArea = 'all'; S.tProv = 'all'; S.mHide = false; S.tHide = false; go('missions'); },
  tutTicket: el => { S.tLevel = 'all'; S.tProv = 'all'; S.openTicket = el.dataset.t; go('missions'); const e = $('#ticket'); if (e) e.scrollIntoView({ block: 'start' }); },
  tutCli: el => { S.cli.task = el.dataset.t; go('cli'); },
  tutRb: el => { S.daily.rb = el.dataset.r; go('daily'); },
  tutIv: el => { S.ivTopic = 'Expert'; S.ivOpen = el.dataset.i; go('interview'); const e = $('#iv-' + el.dataset.i); if (e) e.scrollIntoView({ block: 'center' }); },
  lessonLeave: () => { S.mission = null; render(); },
  lessonRestart: () => { const m = curMission(); if (!m) return; applyMissionState(missionState(m, 'setup'), m); render(); toast('Back to the start of the lesson.'); },
  lessonNext: () => { const m = curMission(); const L = trLessons(); const nx = L[L.findIndex(x => x.id === (m && m.id)) + 1];
    if (nx) { ACT.startMission({ dataset: { m: nx.id } }); return; } S.mission = null; S.tut = { stage: 'Basic' }; go('tutorial'); toast('Every lesson done. On to the Basic stage.'); },
  // Fill in the current step for the learner, then point at where it happened.
  lessonShow: () => {
    const m = curMission(); if (!m || !m.steps) return; const st = liveState(); const C = CTRY();
    const step = m.steps.find(s => !stepOk(s, st, C)); if (!step) return; const k0 = step.c[0];
    if (k0[0] === 'conMade') { const p = k0[1]; S.con.at = S.con.at || {}; S.con.at[p] = CON[p].secs.length - 1; S.con.pick[conGroupOf(p)] = p; S.con.phase[p] = 'form'; go(conGroupOf(p)); toast('This is the last page: press ' + (CON_GROUPS.identity.includes(p) ? 'Save' : 'Create') + '.'); return; }
    if (k0[0] === 'cli') { const t = CLI_TASKS.find(x => x.id === k0[1]); S.cli.task = t.id; S.cli.cmd[t.id] = cliRef(t); go('cli'); toast('The command is typed in for you: read it, then press Run.'); return; }
    if (m.acc) { applyMissionState({ acc: missionState(m, 'sol').acc }, m); go('access'); toast('The finished estate is loaded. Compare it with the steps.'); return; }
    const p = k0[1]; const rec = conRec(p); const f = cForm(p);
    step.c.forEach(k => { if (k[1] === p && k[2] in rec) f[k[2]] = JSON.parse(JSON.stringify(rec[k[2]])); });
    const d = conDefs(p).find(x => x.k === k0[2]); const i = d ? CON[p].secs.findIndex(x => x[0] === d.sec) : -1;
    S.con.at = S.con.at || {}; if (i >= 0) S.con.at[p] = i; S.con.pick[conGroupOf(p)] = p; S.con.phase[p] = 'form';
    go(conGroupOf(p)); toast('Filled in for you. Read what changed, then carry on with the next step.');
  }
});
