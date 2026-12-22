// ---- tracks.js ----
// The start page and the track switch: pick one cloud and the whole lab becomes that cloud's course.
const TRACK_TEXT = {
  az: { h1: 'The Azure administrator track', lede: 'Everything an infrastructure engineer does in Azure and Microsoft Entra ID: management groups, subscriptions and resource groups, Azure Policy, storage accounts, virtual networks and Bastion, virtual machines, Key Vault, joiners and leavers, Privileged Identity Management, the Azure CLI and the weekly routine.', shell: 'Azure Cloud Shell', free: 'An Azure free account gives credit for the first 30 days and some services free for 12 months. Set a budget alert on day one.', idT: 'A Microsoft Entra test tenant', tenant: 'A Microsoft 365 developer or trial tenant gives you Entra ID to practise users, groups and roles without touching production. PIM needs Microsoft Entra ID P2 or Microsoft Entra ID Governance licences: check the admin centre for a trial.',
    floors: 'management groups', office: 'a subscription' },
  gcp: { h1: 'The Google Cloud administrator track', lede: 'Everything an infrastructure engineer does in Google Cloud: the organisation, folders and projects, organisation policies, Cloud Storage, VPC networks and IAP, Compute Engine, Secret Manager, service accounts and Workload Identity Federation, Cloud Identity users and groups, Privileged Access Manager, gcloud and the weekly routine.', shell: 'Cloud Shell in the Google Cloud console', free: 'New Google Cloud customers get free trial credit, and some products have an always-free tier. Set a budget alert on day one.', idT: 'A Cloud Identity test organisation', tenant: 'Cloud Identity Free on a domain you own gives you an organisation to practise users, groups, folders and organisation policies.',
    floors: 'folders', office: 'a project' },
  aws: { h1: 'The AWS administrator track', lede: 'Everything an infrastructure engineer does in AWS: the organisation, OUs and accounts, service control policies, S3, VPCs and Session Manager, EC2, Secrets Manager, IAM roles for workloads, IAM Identity Center users and permission sets, temporary elevated access, the AWS CLI and the weekly routine.', shell: 'AWS CloudShell', free: 'New AWS accounts get free credits, and some services have an always-free allowance. Turn on AWS Budgets alerts on day one.', idT: 'A sandbox organisation', tenant: 'An organisation with a sandbox account lets you practise accounts, SCPs and IAM Identity Center without touching production.',
    floors: 'organisational units', office: 'an account' } };
const LEVEL_TEXT = [
  ['tutorial', 'No experience', 'You have never used a cloud console. The tutorial starts in plain English, then six guided lessons tell you exactly what to click and what to type.'],
  ['basics', 'Basic', { az: 'You know Windows, Microsoft 365 and a service desk. You are learning what a subscription, a storage account and a role assignment are, and doing them safely in the portal.', gcp: 'You know Windows, Microsoft 365 or Google Workspace and a service desk. You are learning what a project, a bucket and an IAM role are, and doing them safely in the console.', aws: 'You know Windows, Microsoft 365 and a service desk. You are learning what an account, a bucket and a permission set are, and doing them safely in the console.' }],
  ['build', 'Intermediate', { az: 'You can build things. Now you choose well: redundancy, network rules, data roles versus management roles, private endpoints, joiners and leavers, and doing it from the command line.', gcp: 'You can build things. Now you choose well: locations, firewall rules, predefined roles, Private Google Access, joiners and leavers, and doing it from the command line.', aws: 'You can build things. Now you choose well: storage classes, security groups, permission sets, VPC endpoints, joiners and leavers, and doing it from the command line.' }],
  ['shield', 'Advanced', { az: 'You design and defend: Azure Policy at the top of the hierarchy, managed identities, customer-managed keys, PIM for admin roles, access reviews and incidents.', gcp: 'You design and defend: organisation policies, Workload Identity Federation, customer-managed keys, Privileged Access Manager and incidents.', aws: 'You design and defend: service control policies, roles and permissions boundaries, KMS keys, temporary elevated access and incidents.' }],
  ['bolt', 'Expert', 'You put it all together: builds that span several screens, the hardest jobs from the command line, designs that pass an audit, and senior interview questions.']
];
function trackCounts(c) {
  const ms = MISSIONS.filter(m => mTrack(m) === c);
  return { m: ms.length, lv: LEVELS.map(l => ms.filter(m => m.level === l).length), les: LESSONS.filter(m => m.track === c).length, t: TICKETS.filter(t => (t.track || 'az') === c).length, cli: CLI_TASKS.filter(t => t.cloud === c).length, mod: MODULES.filter(m => m.track === c).length, iv: IVQ.filter(q => q.track === c).length, scr: CON_ALL.filter(p => prodTrack(p) === c).length,
    trb: TRB_CASES.filter(x => x.track === c).length, vid: EXPLAINERS.filter(x => x.track === c).length + CON_ALL.filter(p => prodTrack(p) === c).length + TICKETS.filter(t => (t.track || 'az') === c).length + vidExtra.reduce((n, f) => n + f(c).length, 0) };
}
function trackChooser() {
  return `<div class="choose">${CLOUD_ORDER.map(c => { const n = trackCounts(c); return `<button class="ccard ${c} ${S.track === c ? 'on' : ''}" data-a="track" data-c="${c}"><span class="row" style="gap:8px">${cloudChip(c)}${S.track === c ? '<span class="pill ok">Your track</span>' : ''}</span><h3>${esc(CLOUDS[c].name)}</h3>
      <ul><li>A tutorial from no experience to expert, with ${n.les} guided lessons</li><li>${n.m} missions: ${n.lv.map((x, i) => x + ' ' + LEVELS[i].toLowerCase()).join(', ')}</li><li>${n.scr} console screens, ${n.t} fault tickets and ${n.trb} troubleshooting cases</li><li>${n.vid} video tutorials with captions</li><li>${n.cli} CLI tasks with ${esc(CLOUDS[c].cli)}</li><li>${n.mod} academy modules, ${n.iv} interview questions</li></ul><span class="go">${S.track === c ? 'Continue' : 'Start the ' + esc(CLOUDS[c].name) + ' track'} ${icon('arrow')}</span></button>`; }).join('')}</div>`;
}
VIEWS.start = () => {
  const C = CTRY(); const t = trk(); const T = t ? TRACK_TEXT[t] : null;
  if (!t) return `<div class="page"><section class="block"><h1>Pick your cloud, then master it</h1>
      <p class="lede">Specialise before you spread. Choose Azure, Google Cloud or AWS and the whole lab becomes that cloud's administrator course: a tutorial from no experience to expert, then every screen, mission, ticket, command and interview question. Each track is complete on its own, so you never need the other two. You can switch at any time, and your progress in each track is kept.</p>
      ${trackChooser()}</section>
    <section class="block"><h2>Who it is for</h2><p class="sub">IT engineers moving from the service desk or desktop support into cloud infrastructure, and anyone starting from nothing. The consoles, the access checker and the terminal are simulations: nothing to install, nothing to break, and no bill.</p></section></div>`;
  const pc = progress(); const st = tutStages(); const tutDone = st.every(x => x.done === x.total); const tutStarted = st.some(x => x.done > 0);
  const done = g => groupProds(g).some(p => S.done['con:' + p]);
  const screens = g => plural(groupProds(g).length, 'practice screen');
  const ms = trMissions();
  const path = [
    ['tutorial', 'Follow the tutorial', 'Five stages from no experience to expert, with the next thing to do always at the top.', tutDone],
    ['basics', 'Learn the basics', 'Twelve short steps in plain English: the cloud model, regions, the hierarchy, naming, identity, access, storage, signing in, admin on demand and guardrails.', S.done['basics:' + t]],
    ['videos', 'Watch the videos', vidList().length + ' video tutorials: explainers, a walkthrough of every console screen and a fix-it video for every ticket, with captions and an optional voice-over.', vidList().some(v => vS().watched[v.id])],
    ['build', 'Create the foundations', screens('build') + ': where resources live, the guardrails above them, budgets that warn in time, and audit logs nobody can tamper with.', done('build')], ['storage', 'Build secure storage', screens('storage') + ': private, recoverable, cheaper as the data ages, and locked for as long as the law says.', done('storage')],
    ['network', 'Build the network', screens('network') + ': nothing exposed, rules that let in only the right traffic, and private paths to services.', done('network')], ['compute', 'Run a server properly', screens('compute') + ': right-sized, private and patched on a schedule, with backups no attacker can delete and alerts that reach the right person.', done('compute')],
    ['secrets', 'Keep secrets secret', screens('secrets') + ': who reads, how it rotates, how deletes are recovered, and keys you control.', done('secrets')], ['identity', 'Identity and privileged access', screens('identity') + ': new starters, leavers, admin rights only when needed, and sign-ins phishing cannot beat.', done('identity')],
    ['access', 'Control who can do what', 'Assign roles at the right scope in ' + trName() + ', and test what each person can really reach.', S.done['access:' + t]], ['cli', 'Practise the command line', CLOUDS[t].cli + ': checked tasks from your first command to expert.', cliTrackDone(t)],
    ['trouble', 'Troubleshoot real faults', TRB_CASES.filter(x => x.track === t).length + ' cases with logs, settings, rules and access to read: find the evidence, name the cause and fix it.', TRB_CASES.some(x => x.track === t && trbDoneId(x.id))],
    ['handbook', 'Keep the handbook open', 'The searchable ' + CLOUDS[t].name + ' reference: consoles, commands, roles, network numbers, error codes, limits, playbooks and a glossary.', !!S.done['handbook:' + t]],
    ['daily', 'Run the day to day', RUNBOOKS.length + ' runbooks for the requests that fill an infrastructure engineer\'s week, and the checks to repeat.', RUNBOOKS.some(r => rbDoneFor(r, t))], ['missions', 'Take on missions', ms.length + ' client briefs from basic to expert, and ' + trTickets().length + ' fault tickets.', ms.some(m => S.missionsDone[m.id])],
    ['academy', 'Revise in the academy', trModules().length + ' short modules with quizzes, from the foundations to expert level.', trModules().every(modDone)], ['interview', 'Prepare for interviews', trIvq().length + ' questions with model answers.', trIvq().some(x => S.iv[x.id] === 'know')]];
  return `<div class="page">
  <section class="hero">
    <div>
      <h1>${esc(T.h1)}</h1>
      <p class="lede">${esc(T.lede)}</p>
      <div class="gprog" aria-hidden="true"><span style="width:${pc}%"></span></div>
      <p class="muted">${pc}% of the ${esc(CLOUDS[t].name)} track complete. Your progress stays in this browser.</p>
      <p class="muted">Set for the ${esc(C.label)}: the ${esc(PC({ az: C.azrN, gcp: C.gcrN, aws: C.awrN }))} ${t === 'aws' ? 'Region' : 'region'}, ${esc(C.dom)}, money in ${C.cur === 'GBP' ? 'pounds' : 'dollars'}. <button class="linkb" data-a="country" data-c="${C.key === 'uk' ? 'us' : 'uk'}">Switch to the ${C.key === 'uk' ? 'US' : 'UK'}</button></p>
      <div class="row" style="margin-top:12px"><button class="b primary" data-a="tab" data-t="tutorial">${icon('tutorial')} ${tutStarted ? 'Continue the tutorial' : 'Start the tutorial'}</button><button class="b" data-a="tab" data-t="missions">See the ${ms.length} missions</button><button class="b ghost" data-a="trackPick">Change track</button></div>
    </div>
    <div>${cloudFigure('hero', null, t)}</div>
  </section>
  ${S.trackPick ? `<section class="block"><h2>Change track</h2>${trackChooser()}</section>` : ''}
  <section class="block"><h2>Your path in ${esc(CLOUDS[t].name)}</h2><p class="sub">Work through in order, or jump in anywhere.</p>
    <div class="path">${path.map((p, i) => `<button class="pcard ${p[3] ? 'done' : ''}" data-a="tab" data-t="${p[0]}"><span class="pn">${p[3] ? '✓' : i + 1}</span><b>${p[1]}</b><span>${esc(p[2])}</span></button>`).join('')}</div></section>
  <section class="block two">
    <div class="panel"><h2>Moving into infrastructure? Think of a building</h2>
      <p class="like"><b>Think of it like this.</b> ${esc(CLOUDS[t].long)} is a huge serviced office building. Your organisation is the lease, the floors are your ${T.floors}, each office is ${T.office} with its own meter, and the desks are your resources. Identity is the security desk that issues badges; access control decides which doors each badge opens; admin on demand is the signing-out book for the master keys; the network is the corridors and the locked front door; storage is the filing room and the key safe holds the secrets. Your job as an admin: build the offices, lock the doors, and give every badge exactly the doors it needs.</p>
      <div class="rule5">${[['1', 'Organise', 'Hierarchy, names and tags.'], ['2', 'Identify', 'Users, groups and MFA.'], ['3', 'Authorise', 'Roles at the right scope, admin just in time.'], ['4', 'Protect', 'Private, encrypted, recoverable.'], ['5', 'Operate', 'Runbooks, reviews and logs.']].map(x => `<div><b>${x[0]}</b><span><strong>${x[1]}</strong>${x[2]}</span></div>`).join('')}</div>
    </div>
    <div class="panel"><h2>What you need</h2>
      <p class="muted">Nothing to install to use this lab: the consoles, the access checker and the terminal are simulations. To practise for real:</p>
      <div class="grid3" style="grid-template-columns:minmax(0,1fr)">
        <div class="tool"><b>${icon('cloud')} A free ${esc(CLOUDS[t].name)} account</b><span class="muted">${esc(T.free)}</span></div>
        <div class="tool"><b>${icon('cli')} ${esc(CLOUDS[t].cli)}, or ${esc(T.shell)}</b><span class="muted">The browser shell has the command line installed and signed in already.</span></div>
        <div class="tool"><b>${icon('identity')} ${esc(T.idT)}</b><span class="muted">${esc(T.tenant)}</span></div>
      </div>
    </div>
  </section>
  <section class="block"><h2>Levels</h2><p class="sub">The tutorial follows these five stages, and every mission and ticket has a level, so you can start where you are.</p>
    <div class="cards levels">${LEVEL_TEXT.map(x => `<div class="card"><h3>${icon(x[0])} ${x[1]}</h3><p>${esc(PC(x[2]))}</p></div>`).join('')}</div></section>
  </div>`;
};
Object.assign(ACT, {
  track: el => { if (typeof vStop === 'function') vStop(); S.track = el.dataset.c; S.trackPick = false; S.acc.why = null; if (trk()) S.acc.cloud = trk(); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); },
  trackPick: () => { S.trackPick = !S.trackPick; render(); }
});
