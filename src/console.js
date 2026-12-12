// ---- console.js ----
// The console framework used by the Build it, Storage and Identity & SSO tabs: wizard pages, live checks, review, create and test.
const conDefs = p => CON[p].fields();
function conDefaults(p) { const f = {}; conDefs(p).forEach(d => { f[d.k] = Array.isArray(d.def) ? d.def.slice() : typeof d.def === 'string' ? loc(d.def) : d.def; }); return f; }
function conRec(p) { const f = {}; conDefs(p).forEach(d => { f[d.k] = Array.isArray(d.rec) ? d.rec.slice() : typeof d.rec === 'string' ? loc(d.rec) : d.rec; }); return f; }
const cForm = p => { if (!S.con.forms[p]) S.con.forms[p] = conDefaults(p); else { const d = conDefaults(p); Object.keys(d).forEach(k => { if (!(k in S.con.forms[p])) S.con.forms[p][k] = d[k]; }); } return S.con.forms[p]; };
function conIssues(p) { return conIssuesFor(p, cForm(p)); }
function conIssuesFor(p, f) { const out = {}; conDefs(p).forEach(d => { if (d.show && !d.show(f)) return; const r = d.chk && d.chk(f); if (r) out[d.k] = { lvl: r[0], msg: r[1], sec: d.sec, label: d.label }; }); return out; }
const curGroup = () => CON_GROUPS[S.tab] ? S.tab : 'build';
const curP = () => { const g = curGroup(); const ps = groupProds(g); let p = S.con.pick[g]; if (!ps.includes(p)) p = S.con.pick[g] = ps[0]; return p; };
const secOf = p => { S.con.at = S.con.at || {}; return clamp(S.con.at[p] || 0, 0, CON[p].secs.length - 1); };
function conField(p, d, f, iss) {
  if (d.show && !d.show(f)) return '';
  const v = f[d.k]; const id = 'cf-' + d.k; const is = S.con.checked ? iss[d.k] : null; let ctl;
  if (d.type === 'text') ctl = `<input id="${id}" data-cf="${d.k}" value="${esc(v)}" placeholder="${esc(loc(d.ph || ''))}" autocomplete="off" spellcheck="false">`;
  else if (d.type === 'num') ctl = `<input id="${id}" type="number" data-cf="${d.k}" data-num value="${esc(v)}" min="${d.min}" max="${d.max}" inputmode="numeric">`;
  else if (d.type === 'sel') ctl = `<select id="${id}" data-cf="${d.k}">${d.opts.map(([a, b]) => `<option value="${esc(a)}" ${String(v) === String(a) ? 'selected' : ''}>${esc(loc(b))}</option>`).join('')}</select>`;
  else if (d.type === 'radio') ctl = `<div class="opts" role="radiogroup" aria-label="${esc(loc(d.label))}">${d.opts.map(([a, b]) => `<label><input type="radio" name="${id}" data-cf="${d.k}" value="${esc(a)}" ${v === a ? 'checked' : ''}> ${esc(loc(b))}</label>`).join('')}</div>`;
  else if (d.type === 'chk') ctl = `<label class="chk"><input id="${id}" type="checkbox" data-cf="${d.k}" ${v ? 'checked' : ''}> ${esc(loc(d.l))}</label>`;
  else ctl = `<div class="opts col" role="group" aria-label="${esc(loc(d.label))}">${d.opts.map(([a, b]) => `<label><input type="checkbox" data-cfm="${d.k}" value="${esc(a)}" ${v.includes(a) ? 'checked' : ''}> ${esc(loc(b))}</label>`).join('')}</div>`;
  const open = S.con.show[p + ':' + d.k];
  const lab = ['text', 'num', 'sel'].includes(d.type) ? `<label for="${id}">${esc(loc(d.label))}</label>` : `<span class="fl">${esc(loc(d.label))}</span>`;
  const side = d.why ? `<button class="st qbtn ${is ? is.lvl : ''}" data-a="cWhy" data-k="${d.k}" aria-label="Why ${esc(loc(d.label))} matters" aria-expanded="${!!open}">?</button>` : is ? `<span class="st ${is.lvl}" aria-hidden="true">${is.lvl === 'bad' ? '✕' : '!'}</span>` : S.con.checked ? '<span class="st ok" aria-hidden="true">✓</span>' : '<span></span>';
  return `<div class="fld ${is ? is.lvl : ''}">${lab}<div class="ctl">${ctl}</div>${side}${is ? `<div class="msg ${is.lvl}">${esc(loc(is.msg))}</div>` : ''}${open && d.why ? `<div class="why">${esc(loc(d.why))}</div>` : ''}</div>`;
}
function ruleList(p, f) { return `<ul class="rule5s">${CON[p].rule(f).map(([n, ok, t]) => `<li class="${ok === 'ok' || ok === true ? 'ok' : ok === 'part' ? 'part' : 'no'}"><b>${esc(loc(n))}</b><span>${esc(loc(t))}</span></li>`).join('')}</ul>`; }
function conReview(p) {
  const f = cForm(p); const iss = conIssues(p); const defs = conDefs(p); const bad = Object.values(iss).filter(x => x.lvl === 'bad'); const warn = Object.values(iss).filter(x => x.lvl === 'warn');
  const val = d => { const v = f[d.k]; if (d.type === 'chk') return v ? 'Yes' : 'No'; if (d.type === 'multi') return v.length ? v.map(x => loc(optName(d.opts, x))).join('; ') : 'None'; if (d.opts) return loc(optName(d.opts, v)) || 'Not set'; return v === '' ? 'Not set' : String(v); };
  return `<h2>${esc(CON[p].secs[CON[p].secs.length - 1][1])}</h2>
    ${bad.length ? `<div class="status bad">${bad.length} problem${bad.length > 1 ? 's' : ''} to fix before you create it.</div>` : warn.length ? `<div class="status warn">Ready, with ${warn.length} warning${warn.length > 1 ? 's' : ''}. Each one is a real risk: fix them or be ready to explain why not.</div>` : '<div class="status ok">All checks pass.</div>'}
    <ul class="checks">${Object.entries(iss).map(([k, x]) => `<li class="${x.lvl === 'warn' ? 'warn' : ''}"><b>${esc(loc(x.label))}</b>: ${esc(loc(x.msg))} <button class="linkb" data-a="cGo" data-k="${k}">Fix</button></li>`).join('')}</ul>
    <div class="kv" style="margin-top:12px">${defs.filter(d => !d.show || d.show(f)).map(d => `<span>${esc(loc(d.label))}</span><b>${esc(val(d))}</b>`).join('')}</div>
    <div class="row" style="margin-top:12px"><button class="b primary" data-a="cCreate" ${bad.length ? 'disabled' : ''}>${CON_GROUPS.identity.includes(p) ? 'Save' : 'Create'}</button></div>`;
}
let conTimer = null;
const GROUP_TEXT = {
  network: { h1: 'Network: private by default, open only where needed', sub: 'Build the network the servers live in: an Azure virtual network, a Google Cloud VPC and an Amazon VPC. Pick ranges that will not clash, keep servers off the internet, give admins a safe way in and the servers a controlled way out, and log the traffic.',
    tools: [['Azure Network Watcher', 'IP flow verify, next hop and NSG diagnostics: why a packet was allowed or blocked.', 'Troubleshooting "it cannot connect".'], ['Google Cloud Connectivity Tests', 'Traces a path between two endpoints through firewall rules and routes.', 'Proving a firewall change before you make it.'], ['AWS Reachability Analyzer', 'Checks whether one resource can reach another, and which rule blocks it.', 'Security group and route table puzzles.'], ['Flow logs everywhere', 'VNet, VPC and VPC flow logs record accepted and rejected connections.', 'Investigations and audits.']] },
  compute: { h1: 'Compute: servers that are patched, private and backed up', sub: 'Create one server three ways: an Azure virtual machine, a Compute Engine VM and an EC2 instance. Right-size it, keep it off the internet, give it its own identity, encrypt it, patch it and back it up. The start values include real console defaults.',
    tools: [['Azure Update Manager', 'Assesses missing patches every day and installs them in maintenance windows.', 'Patching Windows and Linux at scale.'], ['VM Manager (OS Config)', 'Google Cloud patch jobs, inventory and OS policies.', 'Compute Engine fleets.'], ['AWS Systems Manager', 'Session Manager, Patch Manager, Run Command and Inventory in one place.', 'Running servers without SSH or RDP.'], ['Azure Backup, Backup and DR, AWS Backup', 'Policies that back up servers on a schedule and keep copies for a set time.', 'Restores you have tested.']] },
  secrets: { h1: 'Secrets: passwords and keys out of code and config', sub: 'Store an app\'s database password three ways: Azure Key Vault, Google Cloud Secret Manager and AWS Secrets Manager. Decide who can read it, how it is rotated, how deletes are recovered and how reads are logged.',
    tools: [['Managed identities and service accounts', 'Let apps sign in without any secret at all, then read the secrets they need.', 'Removing the first secret.'], ['Key Vault references', 'App Service and Functions read secrets straight from Key Vault.', 'Azure web apps.'], ['Secret Manager and Secrets Manager rotation', 'Pub/Sub notifications or Lambda functions that change the password and store the new one.', 'Regular rotation without outages.'], ['Secret scanning', 'GitHub, Azure DevOps and others block pushes that contain keys.', 'Catching leaks before they ship.']] },
  build: { h1: 'Build it: the places resources live', sub: 'Create the containers everything else goes in: an Azure resource group, a Google Cloud project and an AWS account. Name them, tag them, guard them and decide who gets in. Each screen starts on values a busy admin might leave, and some are unsafe or wrong for the brief: spot them, create it, then test what you built.',
    tools: [['Bicep or ARM templates', 'Azure\'s own infrastructure as code: the same resource group, tags, locks and policy assignments every time.', 'Repeatable environments and code review.'], ['Terraform', 'One tool and language for Azure, Google Cloud and AWS.', 'Teams that run more than one cloud.'], ['AWS CloudFormation and Control Tower', 'Templates, plus an account factory that vends new accounts with guardrails already on.', 'Many AWS accounts with the same baseline.'], ['Azure landing zones and Google Cloud setup', 'Microsoft\'s landing zone designs and the Google Cloud console\'s guided foundation setup.', 'Building the hierarchy, policies and logging before the first workload.']] },
  storage: { h1: 'Storage: private, recoverable, in the right place', sub: 'Create an Azure storage account, a Cloud Storage bucket and an Amazon S3 bucket for the same job: Finance\'s signed contracts. The screens follow each console\'s own wizard and setting names. Start values include real defaults and some unsafe choices: fix them against the brief, then run the tests.',
    tools: [['Azure Storage Explorer', 'A free desktop app to browse and manage blobs, files and queues across accounts.', 'Day-to-day file work without the portal.'], ['az storage, gcloud storage and aws s3', 'Command-line uploads, copies and setting changes.', 'Scripts and bulk work: see the CLI lab.'], ['Azure Policy, organisation policies and SCPs', 'Enforce settings such as no public access across every account and subscription.', 'Making the secure setting the only setting.'], ['Defender for Storage, Security Command Center and Amazon Macie', 'Spot unusual access, risky settings and sensitive data in storage.', 'Finding the bucket someone else made public.']] },
  identity: { h1: 'Identity and single sign-on', sub: 'Microsoft Entra ID as the one front door: create a new starter properly, close every door when someone leaves, and federate sign-in and provisioning into AWS IAM Identity Center and Google Cloud. Each screen starts with common mistakes in place.',
    tools: [['Microsoft Graph PowerShell', 'Create, update and offboard users in bulk, for example with Revoke-MgUserSignInSession.', 'Joiners and leavers at scale.'], ['Lifecycle workflows (Microsoft Entra ID Governance)', 'Runs joiner, mover and leaver tasks from HR dates.', 'Making the leaver checklist happen by itself.'], ['HR-driven provisioning', 'Creates Entra users from the HR system, such as Workday or SuccessFactors.', 'Starters who exist before their first day.'], ['Access reviews', 'Managers or owners confirm who still needs each group or app.', 'Catching access nobody remembers granting.']] }
};
const CON_DOT = { az: 'az', gcp: 'gcp', aws: 'aws', entra: 'entra' };
function conView(g) {
  const p = curP(); const P = CON[p]; const secs = P.secs; const i = secOf(p); const sec = secs[i][0]; const f = cForm(p); const iss = conIssues(p); const T = Object.assign({}, GROUP_TEXT[g]); if (trk()) T.sub = 'The ' + CLOUDS[trk()].name + ' screen follows the ' + CLOUDS[trk()].portal + '\'s own pages and setting names. Start values include real defaults and some unsafe choices: fix them against the brief, create it, then test what you built.';
  const cnt = {}; Object.values(iss).forEach(x => { cnt[x.sec] = cnt[x.sec] || { bad: 0, warn: 0 }; cnt[x.sec][x.lvl]++; });
  const ph = S.con.phase[p] || 'form'; let body;
  if (ph === 'creating' && !conTimer) S.con.phase[p] = 'form';
  if (ph === 'creating') body = `<div class="conform"><h2>Deploying</h2><ul class="log">${(S.con.log || []).map((x, j, a) => `<li class="${j < a.length - 1 ? 'done' : ''}">${esc(x)}</li>`).join('')}</ul></div>`;
  else if (ph === 'done') body = conDone(p);
  else body = `<div class="conbody"><nav class="connav" aria-label="Wizard pages">${secs.map(([id, l], j) => { const n = cnt[id]; return `<button class="${id === sec ? 'on' : ''}" data-a="cSec" data-i="${j}">${l}${S.con.checked && n && n.bad ? `<i class="bad">${n.bad}</i>` : S.con.checked && n && n.warn ? `<i class="warn">${n.warn}</i>` : ''}</button>`; }).join('')}</nav>
      <div class="conform">${sec === 'review' ? conReview(p) : `<h2>${esc(secs[i][1])}</h2><p class="ghint">Press ? to see why a setting matters. "Show me" fills this page with the safe answer for the brief.</p>${conDefs(p).filter(d => d.sec === sec).map(d => conField(p, d, f, iss)).join('')}`}</div>
      <aside class="consum"><h3>${esc(P.ruleTitle)}</h3>${ruleList(p, f)}<p class="muted">Live: it changes as you fill in the form.</p></aside></div>
      <div class="confoot"><div class="row"><button class="b" data-a="cSec" data-i="${Math.max(0, i - 1)}" ${i === 0 ? 'disabled' : ''}>Previous</button>${sec === 'review' ? '' : `<button class="b primary" data-a="cSec" data-i="${i + 1}">Next: ${esc(secs[i + 1][1])}</button>`}</div>
      <div class="row"><button class="b" data-a="cShow">Show me</button><button class="b" data-a="cCheck">${S.con.checked ? 'Hide checks' : 'Check my settings'}</button><button class="b" data-a="cSolve">Fill all for the brief</button><button class="b ghost" data-a="cReset">Reset</button></div></div>`;
  return `<div class="page">${missionBar()}
    <div class="bhead"><div><h1>${esc(T.h1)}</h1><p class="sub">${esc(T.sub)}</p></div></div>
    <div class="seg conpick" role="group" aria-label="Screen">${groupProds(g).map(x => `<button class="${p === x ? 'on' : ''}" data-a="cProv" data-p="${x}"><span class="pdot ${CON_DOT[CON[x].cloud]}"></span> ${esc(CON[x].label)}${S.done['con:' + x] ? ' ✓' : ''}</button>`).join('')}</div>
    <div class="status info" style="margin-top:12px"><b>The brief:</b> ${esc(loc(P.brief))}</div>
    <div class="con"><div class="conbar"><b>${esc(P.title)}</b><span class="crumb">${esc(P.crumb)}</span><span class="pill info sim">Simulation: not connected</span></div>${body}</div>
    <section class="block" style="margin-top:22px"><h2>Other ways to do it</h2><p class="sub">The console is the best way to learn. At scale, teams also use these.</p>
      <div class="scroll"><table><thead><tr><th>Tool</th><th>What it does</th><th>When it helps</th></tr></thead><tbody>${T.tools.map(v => `<tr><td><b>${esc(v[0])}</b></td><td>${esc(v[1])}</td><td>${esc(v[2])}</td></tr>`).join('')}</tbody></table></div></section>
  </div>`;
}
VIEWS.build = () => conView('build');
VIEWS.storage = () => conView('storage');
VIEWS.identity = () => conView('identity');
VIEWS.network = () => conView('network');
VIEWS.compute = () => conView('compute');
VIEWS.secrets = () => conView('secrets');
function conDone(p) {
  const f = cForm(p); const iss = conIssues(p); const P = CON[p]; const act = S.con.act[p]; const warns = Object.values(iss);
  return `<div class="conform"><div class="bhead"><div><h2>${CON_GROUPS.identity.includes(p) ? 'Saved' : 'Created'}</h2><span class="muted">${esc(P.label)}: ${warns.length ? warns.length + ' warning' + (warns.length > 1 ? 's' : '') + ' left' : 'all checks pass'}</span></div><span class="pill ${warns.length ? 'warn' : 'ok'}">${warns.length ? 'Works, with risks' : 'Ready for production'}</span></div>
    <div class="two" style="margin-top:8px"><div><h3>${esc(P.ruleTitle)}</h3>${ruleList(p, f)}</div>
      <div><h3>Now put it to the test</h3><p class="muted">Each button runs a simulated event against your settings.</p>
        <div class="acts">${P.acts.map(a => `<button class="b ${a[3] || ''}" data-a="cAct" data-k="${a[0]}">${icon(a[2])} ${esc(loc(a[1]))}</button>`).join('')}</div></div></div>
    ${act ? `<div class="simres ${act.res.lvl}" style="margin-top:14px"><div class="bhead"><h3 style="margin:0">${esc(loc(act.res.title))}</h3><span class="pill ${act.res.lvl}">${act.res.lvl === 'ok' ? 'Passed' : act.res.lvl === 'warn' ? 'Passed with risks' : 'Failed'}</span></div><ul class="log">${act.res.lines.map(l => `<li>${esc(loc(l))}</li>`).join('')}</ul></div>` : ''}
    ${warns.length ? `<h3>Still to fix</h3><ul class="checks">${Object.entries(iss).map(([k, x]) => `<li class="${x.lvl === 'warn' ? 'warn' : ''}"><b>${esc(loc(x.label))}</b>: ${esc(loc(x.msg))}</li>`).join('')}</ul>` : ''}
    <div class="row" style="margin-top:14px"><button class="b" data-a="cBack">Back to the settings</button><button class="b ghost" data-a="cReset">Start again from the defaults</button></div></div>`;
}
Object.assign(ACT, {
  cProv: el => { S.con.pick[curGroup()] = el.dataset.p; render(); },
  cSec: el => { S.con.at = S.con.at || {}; S.con.at[curP()] = +el.dataset.i; render(); const c = $('.con'); if (c && c.getBoundingClientRect().top < 0) c.scrollIntoView({ behavior: 'smooth' }); },
  cWhy: el => { const k = curP() + ':' + el.dataset.k; S.con.show[k] = !S.con.show[k]; render(); },
  cCheck: () => { S.con.checked = !S.con.checked; render(); },
  cShow: () => { const p = curP(); const i = secOf(p); const sec = CON[p].secs[i][0]; if (sec === 'review') { toast('Nothing to fill on this page'); return; } const rec = conRec(p); const f = cForm(p); conDefs(p).filter(d => d.sec === sec).forEach(d => { f[d.k] = JSON.parse(JSON.stringify(rec[d.k])); }); toast('Filled ' + CON[p].secs[i][1] + ' for the brief. Press ? to see why.'); render(); },
  cSolve: () => { const p = curP(); S.con.forms[p] = conRec(p); S.con.at = S.con.at || {}; S.con.at[p] = CON[p].secs.length - 1; toast('Every page filled for the brief. Review it, then create it.'); render(); },
  cReset: () => { const p = curP(); S.con.forms[p] = conDefaults(p); S.con.at = S.con.at || {}; S.con.at[p] = 0; S.con.phase[p] = 'form'; delete S.con.act[p]; render(); },
  cGo: el => { const p = curP(); const d = conDefs(p).find(x => x.k === el.dataset.k); const i = CON[p].secs.findIndex(x => x[0] === d.sec); S.con.at = S.con.at || {}; if (i >= 0) S.con.at[p] = i; S.con.checked = true; render(); const e = document.getElementById('cf-' + d.k) || $('[data-cf="' + d.k + '"]') || $('[data-cfm="' + d.k + '"]'); if (e) e.focus(); },
  cBack: () => { S.con.phase[curP()] = 'form'; render(); },
  cCreate: () => {
    const p = curP(); const tab = S.tab; const f = cForm(p); const lines = CON[p].created(f).map(loc); let i = 0; S.con.phase[p] = 'creating'; S.con.log = []; delete S.con.act[p];
    const finish = () => { clearTimeout(conTimer); conTimer = null; S.con.phase[p] = 'done'; S.done['con:' + p] = true; render(); };
    const tick = () => { if (S.con.phase[p] !== 'creating' || curP() !== p || S.tab !== tab) { finish(); return; } S.con.log.push(lines[i++]); render(); conTimer = setTimeout(i < lines.length ? tick : finish, i < lines.length ? 240 : 380); };
    conTimer = setTimeout(tick, 120); render();
  },
  cAct: el => { const p = curP(); const k = el.dataset.k; S.con.act[p] = { k, res: CON[p][k](cForm(p)) }; render(); const r = $('.conform .simres'); if (r) r.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
});
ON_CHANGE.push(el => {
  if (el.dataset.cf) { const f = cForm(curP()); f[el.dataset.cf] = el.type === 'checkbox' ? el.checked : el.hasAttribute('data-num') ? (parseFloat(el.value) || 0) : el.value; if (textLike(el)) softRender(); else render(); return true; }
  if (el.dataset.cfm) { const f = cForm(curP()); const arr = f[el.dataset.cfm]; const i = arr.indexOf(el.value); if (el.checked && i < 0) arr.push(el.value); if (!el.checked && i >= 0) arr.splice(i, 1); render(); return true; }
  return false;
});
ON_INPUT.push(el => { if (el.dataset.cf && textLike(el)) { const f = cForm(curP()); f[el.dataset.cf] = el.hasAttribute('data-num') ? (parseFloat(el.value) || 0) : el.value; return true; } return false; });
