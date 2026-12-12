// ---- tracks.js ----
// The start page and the track switch: pick one cloud and every tab follows it.
const TRACK_TEXT = {
  az: { h1: 'The Azure administrator track', lede: 'Everything an infrastructure engineer does in Azure and Microsoft Entra ID: resource groups and guardrails, storage accounts, virtual networks and Bastion, virtual machines, Key Vault, starters, leavers and roles, the Azure CLI and the weekly routine.', shell: 'Azure Cloud Shell', free: 'An Azure free account gives credit for the first 30 days and some services free for 12 months. Set a budget alert on day one.', tenant: 'A Microsoft 365 developer or trial tenant gives you Entra ID to practise users, groups and roles without touching production.' },
  gcp: { h1: 'The Google Cloud administrator track', lede: 'Projects, folders and organisation policies, Cloud Storage, VPC networks and IAP, Compute Engine, Secret Manager, service accounts and Workload Identity Federation, single sign-on from Entra ID, IAM at every level, gcloud and the weekly routine.', shell: 'Cloud Shell in the Google Cloud console', free: 'New Google Cloud customers get free trial credit, and some products have an always-free tier. Set a budget alert on day one.', tenant: 'A Cloud Identity Free account and a test domain let you practise users, groups and SSO.' },
  aws: { h1: 'The AWS administrator track', lede: 'Accounts, organisational units and service control policies, S3, VPCs and Session Manager, EC2, Secrets Manager, IAM roles for workloads, IAM Identity Center with Entra ID, the AWS CLI and the weekly routine.', shell: 'AWS CloudShell', free: 'The AWS Free Tier covers small amounts of many services. Turn on AWS Budgets alerts on day one.', tenant: 'AWS Organizations with a sandbox account lets you practise accounts, SCPs and IAM Identity Center safely.' } };
function trackCounts(c) {
  const ms = MISSIONS.filter(m => mTrack(m) === c);
  return { m: ms.length, lv: ['Basic', 'Intermediate', 'Advanced'].map(l => ms.filter(m => m.level === l).length), t: TICKETS.filter(t => (t.track || 'az') === c).length, cli: CLI_TASKS.filter(t => t.cloud === c).length, mod: MODULES.filter(m => !m.track || m.track === c).length, iv: IVQ.filter(q => !q.track || q.track === c).length, scr: CON_ALL.filter(p => prodTrack(p) === c).length };
}
function trackChooser() {
  return `<div class="choose">${CLOUD_ORDER.map(c => { const n = trackCounts(c); return `<button class="ccard ${c} ${S.track === c ? 'on' : ''}" data-a="track" data-c="${c}"><span class="row" style="gap:8px">${cloudChip(c)}${S.track === c ? '<span class="pill ok">Your track</span>' : ''}</span><h3>${esc(CLOUDS[c].name)}</h3>
      <ul><li>${n.m} missions: ${n.lv[0]} basic, ${n.lv[1]} intermediate, ${n.lv[2]} advanced</li><li>${n.scr} console screens and ${n.t} fault tickets</li><li>${n.cli} CLI tasks with ${esc(CLOUDS[c].cli)}</li><li>${n.mod} academy modules, ${n.iv} interview questions</li></ul><span class="go">${S.track === c ? 'Continue' : 'Start the ' + esc(CLOUDS[c].name) + ' track'} ${icon('arrow')}</span></button>`; }).join('')}</div>
    <div class="panel allcard"><div><b>Need all three?</b> <span class="muted">Compare the clouds side by side, with the phrasebook that translates between them. Best once you know one cloud well.</span></div><button class="b ${S.track === 'all' ? 'primary' : ''}" data-a="track" data-c="all">${S.track === 'all' ? '✓ All three' : 'Use all three'}</button></div>`;
}
VIEWS.start = () => {
  const pc = progress(); const C = CTRY(); const t = trk(); const T = t ? TRACK_TEXT[t] : null; const chosen = !!S.track;
  const done = g => groupProds(g).some(p => S.done['con:' + p]);
  const screens = g => groupProds(g).map(p => CON[p].label).join(', ');
  const ms = trMissions();
  const path = [
    ['basics', 'Learn the basics', 'Twelve short steps in plain English: the cloud model, regions, the hierarchy, naming, identity, access, storage, SSO and guardrails.', S.done.basics]]
    .concat(t ? [] : [['translate', 'Learn the three dialects', 'The same idea has three names. A side-by-side table and flashcards.', S.done.translate]])
    .concat([['build', 'Create the foundations', screens('build') + ': named, tagged, guarded and on budget.', done('build')], ['storage', 'Build secure storage', screens('storage') + ': private, recoverable and in the right place.', done('storage')],
      ['network', 'Build the network', screens('network') + ': no clashes, nothing exposed, a safe way in and a controlled way out.', done('network')], ['compute', 'Run a server properly', screens('compute') + ': right-sized, private, patched and backed up.', done('compute')],
      ['secrets', 'Keep secrets secret', screens('secrets') + ': who reads, how it rotates, how deletes are recovered.', done('secrets')], ['identity', 'Identity and SSO', screens('identity') + '.', done('identity')],
      ['access', 'Control who can do what', 'Assign roles at the right scope in ' + trName() + ', and test what each person can really reach.', trClouds().every(c => S.done['access:' + c])], ['cli', 'Practise the command line', trClouds().map(c => CLOUDS[c].cli).join(', ') + ': checked tasks from your first command to a full build.', trClouds().every(cliTrackDone)],
      ['daily', 'Run the day to day', 'Ten runbooks for the requests that fill an infrastructure engineer\'s week, and the checks to repeat.', RUNBOOKS.some(r => trClouds().some(c => rbDoneFor(r, c)))], ['missions', 'Take on missions', ms.length + ' client briefs at basic, intermediate and advanced level, and ' + trTickets().length + ' fault tickets.', ms.some(m => S.missionsDone[m.id])],
      ['academy', 'Revise in the academy', trModules().length + ' short modules with quizzes.', trModules().every(modDone)], ['interview', 'Prepare for interviews', trIvq().length + ' questions with model answers.', trIvq().some(x => S.iv[x.i] === 'know')]]);
  const hero = !chosen ? `<section class="block"><h1>Pick your cloud, then master it</h1>
      <p class="lede">Specialise before you spread. Choose Azure, Google Cloud or AWS and the whole lab becomes that cloud's administrator track: every screen, mission, ticket, command and interview question, from basic to advanced. You can switch at any time, and your progress in each track is kept.</p>
      ${trackChooser()}</section>`
    : `<section class="hero">
    <div>
      <h1>${t ? esc(T.h1) : 'Administer Azure, Google Cloud and AWS side by side'}</h1>
      <p class="lede">${t ? esc(T.lede) : 'For IT engineers moving into infrastructure. The same jobs in all three clouds: create the places resources live, build storage, networks and servers that stay private and recoverable, keep secrets, give people the access they need and nothing more, and sign everyone in with one identity.'}</p>
      <div class="gprog" aria-hidden="true"><span style="width:${pc}%"></span></div>
      <p class="muted">${pc}% of the ${t ? esc(CLOUDS[t].name) + ' track' : 'lab'} complete. Your progress stays in this browser.</p>
      <p class="muted">Set for the ${esc(C.label)}: ${t === 'az' ? esc(C.azrN) : t === 'gcp' ? esc(C.gcrN) : t === 'aws' ? esc(C.awrN) : esc(C.azrN) + ', ' + esc(C.gcrN) + ' and ' + esc(C.awrN)} region${t ? '' : 's'}, ${esc(C.dom)}, money in ${C.cur === 'GBP' ? 'pounds' : 'dollars'}. <button class="linkb" data-a="country" data-c="${C.key === 'uk' ? 'us' : 'uk'}">Switch to the ${C.key === 'uk' ? 'US' : 'UK'}</button></p>
      <div class="row" style="margin-top:12px"><button class="b primary" data-a="tab" data-t="basics">${icon('basics')} Start with the basics</button><button class="b" data-a="tab" data-t="missions">See the ${ms.length} missions</button><button class="b ghost" data-a="trackPick">Change track</button></div>
    </div>
    <div>${cloudFigure('hero', null, t)}</div>
  </section>`;
  return `<div class="page">
  ${hero}
  ${S.trackPick && chosen ? `<section class="block"><h2>Change track</h2>${trackChooser()}</section>` : ''}
  ${chosen ? `<section class="block"><h2>Your path${t ? ' in ' + esc(CLOUDS[t].name) : ''}</h2><p class="sub">Work through in order, or jump in anywhere.</p>
    <div class="path">${path.map((p, i) => `<button class="pcard ${p[3] ? 'done' : ''}" data-a="tab" data-t="${p[0]}"><span class="pn">${p[3] ? '✓' : i + 1}</span><b>${p[1]}</b><span>${esc(p[2])}</span></button>`).join('')}</div></section>` : ''}
  <section class="block two">
    <div class="panel"><h2>Moving into infrastructure? Think of a building</h2>
      <p class="like"><b>Think of it like this.</b> A cloud is a huge serviced office building. The organisation is the lease, the floors are your management groups, folders or OUs, each office is a subscription, project or account with its own meter, and the desks are your resources. Identity is the security desk that issues badges; access control decides which doors each badge opens; the network is the corridors and the locked front door; storage is the filing room and the key safe holds the secrets. Your job as an admin: build the offices, lock the doors, and give every badge exactly the doors it needs.</p>
      <div class="rule5">${[['1', 'Organise', 'Hierarchy, names and tags.'], ['2', 'Identify', 'Users, groups and SSO.'], ['3', 'Authorise', 'Roles at the right scope.'], ['4', 'Protect', 'Private, encrypted, recoverable.'], ['5', 'Operate', 'Runbooks, reviews and logs.']].map(x => `<div><b>${x[0]}</b><span><strong>${x[1]}</strong>${x[2]}</span></div>`).join('')}</div>
    </div>
    <div class="panel"><h2>What you need</h2>
      <p class="muted">Nothing to install to use this lab: the consoles, the access checker and the terminal are simulations. To practise for real:</p>
      <div class="grid3" style="grid-template-columns:minmax(0,1fr)">
        <div class="tool"><b>${icon('cloud')} ${t ? 'A free ' + esc(CLOUDS[t].name) + ' account' : 'Free accounts'}</b><span class="muted">${t ? esc(T.free) : 'Azure, Google Cloud and AWS all offer free credit or free tiers for new accounts. Set a budget alert on day one.'}</span></div>
        <div class="tool"><b>${icon('cli')} ${t ? esc(CLOUDS[t].cli) + ', or ' + esc(T.shell) : 'The three CLIs, or Cloud Shell'}</b><span class="muted">${t ? 'The browser shell has the command line installed and signed in already.' : 'Azure CLI, Google Cloud CLI and AWS CLI v2. Each portal also has a browser shell with them installed.'}</span></div>
        <div class="tool"><b>${icon('identity')} ${t === 'az' || !t ? 'A Microsoft Entra test tenant' : 'Somewhere safe for identity'}</b><span class="muted">${t ? esc(T.tenant) : 'A Microsoft 365 developer or trial tenant lets you practise users, groups and SSO without touching production.'}</span></div>
      </div>
    </div>
  </section>
  <section class="block"><h2>Levels</h2><p class="sub">Every mission and ticket has a level, so you can start where you are.</p>
    <div class="cards">
      <div class="card"><h3>${icon('basics')} Basic</h3><p>You know Windows, Microsoft 365 and a service desk. You are learning what a subscription, a bucket and a role assignment are, and doing them safely in the console.</p></div>
      <div class="card"><h3>${icon('build')} Intermediate</h3><p>You can build things. Now you choose well: redundancy, network rules, data roles versus management roles, private access, SCIM, and doing it from the command line.</p></div>
      <div class="card"><h3>${icon('shield')} Advanced</h3><p>You design and defend: guardrails at the top of the hierarchy, keyless identities, customer-managed keys, renewals, access reviews and incidents.</p></div>
    </div></section>
  </div>`;
};
Object.assign(ACT, {
  track: el => { S.track = el.dataset.c; S.trackPick = false; if (trk() && S.tab === 'translate') S.tab = 'start'; S.acc.why = null; if (trk()) S.acc.cloud = trk(); render(); if (S.tab === 'start') window.scrollTo({ top: 0, behavior: 'smooth' }); },
  trackPick: () => { S.trackPick = !S.trackPick; render(); }
});
