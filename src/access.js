// ---- access.js ----
// The access checker: a small model of Azure RBAC, Google Cloud IAM and AWS IAM. Assign roles at a scope, switch guardrails on, and see what each person can really do.
const ACC_ACTS = { read: 'See it', write: 'Change it', delete: 'Delete it', grant: 'Grant access', keys: 'List account keys', sakey: 'Create SA keys', dread: 'Read files', dwrite: 'Write files' };
const ACC = {
  az: { name: 'Azure RBAC', acts: ['read', 'write', 'delete', 'grant', 'keys', 'dread', 'dwrite'],
    scopes: [{ id: 'mg', t: 'Management group: mg-contoso' }, { id: 'prod', t: 'Subscription: sub-prod', p: 'mg' }, { id: 'rgfin', t: 'Resource group: rg-finance-archive-prod', p: 'prod' }, { id: 'st', t: 'Storage account: stfinarchprod01', p: 'rgfin', data: true }, { id: 'dev', t: 'Subscription: sub-dev', p: 'mg' }, { id: 'rgweb', t: 'Resource group: rg-web-dev', p: 'dev' }],
    who: [['platform', 'Platform-Engineers'], ['fin', 'Finance-Analysts'], ['dev', 'Web-Developers'], ['guest', 'Partner auditor (guest)'], ['app', 'app-finance (managed identity)'], ['anyone', 'Anyone on the internet']],
    roles: [{ k: 'owner', t: 'Owner', a: ['read', 'write', 'delete', 'grant'], ad: ['keys'], priv: true }, { k: 'contrib', t: 'Contributor', a: ['read', 'write', 'delete'], ad: ['keys'], priv: true }, { k: 'reader', t: 'Reader', a: ['read'] }, { k: 'uaa', t: 'User Access Administrator', a: ['read', 'grant'], priv: true },
      { k: 'sac', t: 'Storage Account Contributor', a: ['read'], ad: ['write', 'delete', 'keys'] }, { k: 'sbdr', t: 'Storage Blob Data Reader', ad: ['dread'], dataRole: true }, { k: 'sbdc', t: 'Storage Blob Data Contributor', ad: ['dread', 'dwrite'], dataRole: true },
      { k: 'anon', t: 'Anonymous read (container access level: Blob)', ad: ['dread'], only: ['st'], pub: true }],
    sets: [['sharedKey', 'Storage account key access enabled (Shared Key)'], ['anon', 'Allow Blob anonymous access on the storage account'], ['lock', 'Delete lock (CanNotDelete) on rg-finance-archive-prod']],
    setDef: { sharedKey: true, anon: false, lock: false },
    start: [{ w: 'platform', r: 'owner', at: 'mg' }, { w: 'fin', r: 'reader', at: 'rgfin' }, { w: 'fin', r: 'contrib', at: 'st' }, { w: 'dev', r: 'contrib', at: 'prod' }, { w: 'guest', r: 'owner', at: 'rgfin' }, { w: 'app', r: 'sbdc', at: 'st' }],
    model: 'Azure adds up every role assignment a person has at the scope and above it: assignments are inherited downwards and there is no "deny" you can assign yourself. Management roles (Owner, Contributor, Reader) act on resources; data roles (Storage Blob Data ...) act on the files. Roles that can list storage keys reach the data through those keys unless key access is turned off. Locks override roles for deletes.' },
  gcp: { name: 'Google Cloud IAM', acts: ['read', 'write', 'delete', 'grant', 'sakey', 'dread', 'dwrite'],
    scopes: [{ id: 'org', t: 'Organisation: contoso' }, { id: 'ffin', t: 'Folder: Finance', p: 'org' }, { id: 'pfin', t: 'Project: fin-archive-prod', p: 'ffin', proj: true }, { id: 'bkt', t: 'Bucket: contoso-fin-archive-prod', p: 'pfin', data: true }, { id: 'feng', t: 'Folder: Engineering', p: 'org' }, { id: 'pweb', t: 'Project: web-dev', p: 'feng', proj: true }],
    who: [['platform', 'group:platform-engineers'], ['fin', 'group:finance-analysts'], ['dev', 'group:web-developers'], ['guest', 'auditor@partner.example (external)'], ['app', 'finance-app (service account)'], ['anyone', 'allUsers (anyone on the internet)']],
    roles: [{ k: 'owner', t: 'Owner (roles/owner, basic)', a: ['read', 'write', 'delete', 'grant', 'sakey'], ad: ['dread', 'dwrite'], basic: true, priv: true }, { k: 'editor', t: 'Editor (roles/editor, basic)', a: ['read', 'write', 'delete', 'sakey'], ad: ['dread', 'dwrite'], basic: true, priv: true }, { k: 'viewer', t: 'Viewer (roles/viewer, basic)', a: ['read'], basic: true },
      { k: 'stadmin', t: 'Storage Admin (roles/storage.admin)', a: ['read'], ad: ['write', 'delete', 'grant', 'dread', 'dwrite'] }, { k: 'objview', t: 'Storage Object Viewer (roles/storage.objectViewer)', ad: ['dread'], dataRole: true }, { k: 'objcreate', t: 'Storage Object Creator (roles/storage.objectCreator)', ad: ['dwrite'], dataRole: true }, { k: 'objadmin', t: 'Storage Object Admin (roles/storage.objectAdmin)', ad: ['dread', 'dwrite'], dataRole: true },
      { k: 'keyadmin', t: 'Service Account Key Admin (roles/iam.serviceAccountKeyAdmin)', a: ['sakey'], priv: true }, { k: 'pub', t: 'Storage Object Viewer for allUsers', ad: ['dread'], only: ['bkt'], pub: true }],
    sets: [['conv', 'Bucket keeps the default convenience bindings (project Viewers can read objects)'], ['keyPolicy', 'Organisation policy iam.disableServiceAccountKeyCreation enforced'], ['deny', 'IAM deny policy on the Finance folder: only platform-engineers may delete'], ['pap', 'Public access prevention enforced on the bucket']],
    setDef: { conv: true, keyPolicy: false, deny: false, pap: true },
    start: [{ w: 'platform', r: 'editor', at: 'ffin' }, { w: 'fin', r: 'viewer', at: 'pfin' }, { w: 'dev', r: 'editor', at: 'pfin' }, { w: 'guest', r: 'objview', at: 'bkt' }, { w: 'app', r: 'objadmin', at: 'bkt' }],
    model: 'Google Cloud adds up the roles in the allow policies at the resource and every parent: organisation, folders, project, bucket. IAM deny policies override any allow. Organisation policies limit what can be configured, such as creating service account keys, whatever role someone has. Basic roles (Owner, Editor, Viewer) are broad, and new buckets give project Viewers read access to objects through convenience values.' },
  aws: { name: 'AWS IAM', acts: ['read', 'write', 'delete', 'grant', 'dread', 'dwrite'],
    scopes: [{ id: 'root', t: 'Organisation root' }, { id: 'ouprod', t: 'OU: Workloads / Prod', p: 'root' }, { id: 'aprod', t: 'Account: finance-archive-prod', p: 'ouprod', acct: true }, { id: 's3', t: 'S3 bucket: contoso-fin-archive', p: 'aprod', data: true }, { id: 'oudev', t: 'OU: Workloads / Dev', p: 'root' }, { id: 'adev', t: 'Account: web-dev', p: 'oudev', acct: true }],
    who: [['platform', 'AWS-Platform-Admins'], ['fin', 'AWS-Finance-Readers'], ['dev', 'AWS-Developers'], ['guest', 'Partner-Auditors (external)'], ['app', 'finance-app (IAM role)'], ['anyone', 'Principal "*" (anyone)']],
    roles: [{ k: 'admin', t: 'AdministratorAccess', a: ['read', 'write', 'delete', 'grant'], ad: ['dread', 'dwrite'], only: ['aprod', 'adev'], priv: true }, { k: 'power', t: 'PowerUserAccess', a: ['read', 'write', 'delete'], ad: ['dread', 'dwrite'], only: ['aprod', 'adev'], priv: true }, { k: 'ro', t: 'ReadOnlyAccess', a: ['read'], ad: ['dread'], only: ['aprod', 'adev'] }, { k: 'view', t: 'ViewOnlyAccess', a: ['read'], only: ['aprod', 'adev'] },
      { k: 's3ro', t: 'AmazonS3ReadOnlyAccess (every bucket)', ad: ['read', 'dread'], only: ['aprod', 'adev'] }, { k: 's3fin', t: 'Custom: read contoso-fin-archive only', ad: ['read', 'dread'], only: ['aprod'], dataRole: true }, { k: 'pub', t: 'Bucket policy: public read (Principal "*")', ad: ['dread'], only: ['s3'], pub: true }],
    sets: [['scp', 'SCP on the Workloads OUs: deny creating IAM users, roles and access keys'], ['bpDeny', 'Bucket policy: deny deleting the bucket to everyone but AWS-Platform-Admins'], ['bpa', 'S3 Block Public Access on']],
    setDef: { scp: false, bpDeny: false, bpa: true },
    start: [{ w: 'platform', r: 'admin', at: 'aprod' }, { w: 'fin', r: 'ro', at: 'aprod' }, { w: 'dev', r: 'admin', at: 'adev' }, { w: 'dev', r: 'admin', at: 'aprod' }, { w: 'guest', r: 'ro', at: 'aprod' }, { w: 'app', r: 's3fin', at: 'aprod' }],
    model: 'AWS starts from deny. A request is allowed only if an identity policy (here, a permission set) or a resource policy (such as a bucket policy) allows it, and nothing denies it. An explicit deny anywhere wins. Service control policies on OUs never grant anything: they cap what member accounts can do. Block Public Access overrides public bucket policies.' }
};
const accRole = (c, k) => ACC[c].roles.find(r => r.k === k);
const accScope = (c, id) => ACC[c].scopes.find(s => s.id === id);
const accWho = (c, k) => (ACC[c].who.find(w => w[0] === k) || [k, k])[1];
function accAnc(c, id) { const out = []; let s = accScope(c, id); while (s) { out.push(s.id); s = s.p ? accScope(c, s.p) : null; } return out; }
const accDepth = (c, id) => accAnc(c, id).length - 1;
function accFresh() { const o = { cloud: 'az', b: {}, set: {}, target: { az: 'st', gcp: 'bkt', aws: 's3' }, why: null, add: {} }; CLOUD_ORDER.forEach(c => { o.b[c] = JSON.parse(JSON.stringify(ACC[c].start)); o.set[c] = Object.assign({}, ACC[c].setDef); o.add[c] = { w: 'fin', r: ACC[c].roles[2].k, at: ACC[c].scopes[2].id }; }); return o; }
function accMerge(v) { const f = accFresh(); if (!v) return f; const o = Object.assign(f, v); CLOUD_ORDER.forEach(c => { o.b[c] = Array.isArray(o.b[c]) ? o.b[c] : f.b[c]; o.set[c] = Object.assign({}, ACC[c].setDef, (v.set || {})[c]); o.target[c] = accScope(c, o.target[c]) ? o.target[c] : f.target[c]; o.add[c] = Object.assign({}, accFresh().add[c], (v.add || {})[c]); }); return o; }
const scopeLabel = (c, id) => { const s = accScope(c, id); return s ? s.t : id; };
const inherited = (c, at, tgt) => at === tgt ? 'at ' + scopeLabel(c, at) : 'inherited from ' + scopeLabel(c, at);

// ---------- Evaluation: { ok: true | false | null (not applicable), why } ----------
function accEval(c, b, set, who, act, tgt) {
  const T = accScope(c, tgt); const anc = accAnc(c, tgt); const mine = b.filter(x => x.w === who && anc.includes(x.at));
  const dataAct = act === 'keys' || act === 'dread' || act === 'dwrite';
  if (dataAct && !T.data) return { ok: null, why: T.t + ' holds no files or keys, so this does not apply here.' };
  if (act === 'sakey' && !T.proj) return { ok: null, why: 'Service account keys belong to service accounts, which live in projects. Pick a project.' };
  if (who === 'anyone' && act !== 'dread') return { ok: false, why: 'Anonymous users can only ever read, and only if something makes the data public.' };
  const grants = mine.filter(x => { const r = accRole(c, x.r); if (!r || (r.only && !r.only.includes(x.at))) return false; return (r.a || []).concat(T.data ? (r.ad || []) : []).includes(act); });
  const via = g => accRole(c, g.r).t + ', ' + inherited(c, g.at, tgt);
  const pub = grants.filter(g => accRole(c, g.r).pub); const real = grants.filter(g => !accRole(c, g.r).pub);
  if (c === 'az') {
    if (pub.length && !real.length) return set.anon ? { ok: true, why: 'Public: a container allows anonymous read, and the account allows anonymous access.' } : { ok: false, why: 'The container is set to public read, but Allow Blob anonymous access is off on the account, so the setting has no effect.' };
    if ((act === 'dread' || act === 'dwrite') && !real.length) {
      const kh = mine.find(x => { const r = accRole(c, x.r); return r && (r.ad || []).includes('keys'); });
      if (kh) return set.sharedKey ? { ok: true, why: 'Through the account keys: ' + accRole(c, kh.r).t + ' can list the storage keys (' + inherited(c, kh.at, tgt) + '), and a key opens every file. No data role needed.' } : { ok: false, why: accRole(c, kh.r).t + ' can list the keys, but key access is disabled on the account, so the keys open nothing. A data role is needed.' };
    }
    if (!real.length) return { ok: false, why: mine.length ? 'Their roles here (' + mine.map(x => accRole(c, x.r).t).join(', ') + ') do not include this.' : 'No role assignment at this scope or above.' };
    if (act === 'delete' && set.lock && anc.includes('rgfin')) return { ok: false, why: 'Allowed by ' + via(real[0]) + ', but the CanNotDelete lock on the resource group blocks every delete until someone with rights to manage locks removes it.' };
    return { ok: true, why: 'Allowed by ' + real.map(via).join('; ') + '.' };
  }
  if (c === 'gcp') {
    if (pub.length && !real.length) return set.pap ? { ok: false, why: 'allUsers has a role on the bucket, but public access prevention is enforced, so it gives nothing.' } : { ok: true, why: 'Public: allUsers has Storage Object Viewer on the bucket.' };
    let allow = real.slice();
    if (!allow.length && act === 'dread' && T.data && set.conv) { const v = mine.find(x => x.r === 'viewer' && accAnc(c, 'pfin').includes(x.at)); if (v) return { ok: true, why: 'Through the bucket\'s default projectViewer convenience binding (Storage Legacy Object Reader): Viewer on the project, ' + inherited(c, v.at, 'pfin') + ', is enough.' }; }
    if (!allow.length) return { ok: false, why: mine.length ? 'Their roles here (' + mine.map(x => accRole(c, x.r).t).join(', ') + ') do not include this.' : 'No allow policy binding at this resource or above.' };
    if (act === 'sakey' && set.keyPolicy) return { ok: false, why: 'Allowed by ' + via(allow[0]) + ', but the organisation policy iam.disableServiceAccountKeyCreation stops anyone creating keys.' };
    if (act === 'delete' && set.deny && anc.includes('ffin') && who !== 'platform') return { ok: false, why: 'Allowed by ' + via(allow[0]) + ', but the deny policy on the Finance folder overrides it.' };
    return { ok: true, why: 'Allowed by ' + allow.map(via).join('; ') + '.' };
  }
  // AWS
  if (pub.length && !real.length) return set.bpa ? { ok: false, why: 'The bucket policy allows Principal "*", but Block Public Access ignores public policies.' } : { ok: true, why: 'Public: the bucket policy allows anyone to read objects.' };
  if (!real.length) return { ok: false, why: mine.length ? 'Their policies here (' + mine.map(x => accRole(c, x.r).t).join(', ') + ') do not allow this. AWS denies by default.' : 'Nothing allows it, so it is denied by default.' };
  if (act === 'grant' && set.scp) return { ok: false, why: 'Allowed by ' + via(real[0]) + ', but the SCP on the OU has an explicit deny, and an explicit deny always wins.' };
  if (act === 'delete' && tgt === 's3' && set.bpDeny && who !== 'platform') return { ok: false, why: 'Allowed by ' + via(real[0]) + ', but the bucket policy explicitly denies it.' };
  return { ok: true, why: 'Allowed by ' + real.map(via).join('; ') + '.' };
}
const accCan = (c, st, who, act, tgt) => accEval(c, st.b[c], st.set[c], who, act, tgt).ok === true;

// ---------- Risks: [level, text] ----------
function accRisks(c, b, set) {
  const out = []; const R2 = (l, t) => out.push([l, t]); const W = k => accWho(c, k); const T = id => scopeLabel(c, id);
  b.forEach(x => {
    const r = accRole(c, x.r); if (!r) return; const top = !accScope(c, x.at).p;
    if (c === 'az') {
      if ((x.r === 'owner' || x.r === 'uaa') && x.w !== 'platform') R2('bad', W(x.w) + ' has ' + r.t + ' at ' + T(x.at) + ': they can grant access to anyone.');
      if (x.w === 'guest' && !['reader', 'sbdr', 'owner', 'uaa'].includes(x.r)) R2('bad', 'A guest has ' + r.t + ' at ' + T(x.at) + '.');
      if (x.w === 'app' && (x.r === 'owner' || x.r === 'contrib') && !accScope(c, x.at).data) R2('bad', 'The app\'s managed identity has ' + r.t + ' at ' + T(x.at) + ': far more than reading its files.');
      if (x.w === 'dev' && r.priv && accAnc(c, x.at).includes('prod') === false && ['mg'].includes(x.at)) R2('bad', 'Developers have ' + r.t + ' on the management group: that reaches production.');
      if (x.w === 'dev' && r.priv && accAnc(c, x.at).includes('prod')) R2('warn', 'Developers can change production (' + r.t + ' at ' + T(x.at) + ').');
      if (r.dataRole && (x.at === 'mg' || x.at === 'prod' || x.at === 'dev')) R2('warn', W(x.w) + ' has ' + r.t + ' at ' + T(x.at) + ': it reaches every storage account below.');
      if (x.w !== 'platform' && top && x.r !== 'reader') R2('warn', 'An assignment at the management group reaches every subscription: ' + W(x.w) + ', ' + r.t + '.');
      if (r.pub && set.anon) R2('bad', 'The storage account is public: a container allows anonymous read.');
      if (r.pub && !set.anon) R2('warn', 'A container is still set to public read. Anonymous access is off on the account, but remove it anyway.');
    } else if (c === 'gcp') {
      if (r.basic && x.r !== 'viewer') R2(x.w === 'platform' ? 'warn' : 'bad', W(x.w) + ' has the basic role ' + r.t.split(' (')[0] + ' at ' + T(x.at) + '. Use predefined roles instead.');
      if (x.w === 'guest' && x.r !== 'viewer' && x.r !== 'objview' && !r.basic) R2('bad', 'An external account has ' + r.t + '.');
      if (x.w === 'guest' && x.r === 'objview' && accScope(c, x.at).data) R2('warn', 'An external account can read the Finance bucket. Make sure that is approved and time-limited.');
      if (x.w !== 'platform' && top) R2('warn', 'A role at the organisation reaches every project: ' + W(x.w) + ', ' + r.t + '.');
      if (r.pub) R2(set.pap ? 'warn' : 'bad', set.pap ? 'allUsers is still bound to the bucket. Public access prevention blocks it, but remove it anyway.' : 'The bucket is public: allUsers can read objects.');
      if (x.r === 'viewer' && set.conv && x.w !== 'fin' && x.w !== 'platform' && accAnc(c, 'pfin').includes(x.at)) R2('warn', W(x.w) + ' can read the contracts through the default projectViewer binding.');
      if (x.r === 'keyadmin' && x.w !== 'platform') R2('bad', W(x.w) + ' can create service account keys.');
    } else {
      if (x.r === 'admin' && x.w !== 'platform') R2('bad', W(x.w) + ' has AdministratorAccess on ' + T(x.at) + '.');
      if (x.r === 'power' && x.at === 'aprod' && x.w !== 'platform') R2('warn', W(x.w) + ' has PowerUserAccess in production.');
      if (x.w === 'guest' && (x.r === 'ro' || x.r === 's3ro')) R2('bad', 'External auditors have ' + r.t + ': it reads object data in every bucket. Use ViewOnlyAccess or a scoped policy.');
      if (x.w === 'guest' && r.priv && x.r !== 'admin') R2('bad', 'External auditors have ' + r.t + '.');
      if (x.r === 's3ro' && x.w !== 'platform') R2('warn', W(x.w) + ' can read every bucket in ' + T(x.at) + ', not just the Finance archive.');
      if (r.pub) R2(set.bpa ? 'warn' : 'bad', set.bpa ? 'A public bucket policy is still attached. Block Public Access blocks it, but remove it anyway.' : 'The bucket is public: its policy allows Principal "*".');
    }
  });
  if (c === 'az' && set.sharedKey && b.some(x => x.w !== 'platform' && x.w !== 'app' && accRole(c, x.r) && (accRole(c, x.r).ad || []).includes('keys') && accAnc(c, 'st').includes(x.at))) R2('warn', 'Shared Key is on and someone outside the platform team can list keys: they can read every file through a key.');
  if (c === 'gcp' && !set.keyPolicy && b.some(x => x.w !== 'platform' && (x.r === 'owner' || x.r === 'editor'))) R2('warn', 'Service account key creation is allowed, and people outside the platform team hold Owner or Editor.');
  if (c === 'aws' && !set.scp) R2('warn', 'Nothing stops IAM users and long-lived access keys being created in member accounts.');
  const seen = new Set(); return out.filter(x => { const k = x.join('|'); if (seen.has(k)) return false; seen.add(k); return true; });
}

// ---------- View ----------
VIEWS.access = () => {
  if (trk()) S.acc.cloud = trk();
  const c = S.acc.cloud; const A = ACC[c]; const b = S.acc.b[c]; const set = S.acc.set[c]; const tgt = S.acc.target[c]; const add = S.acc.add[c];
  const risks = accRisks(c, b, set); const bad = risks.filter(r => r[0] === 'bad').length;
  const cell = (w, a) => { const e = accEval(c, b, set, w, a, tgt); const on = S.acc.why && S.acc.why.w === w && S.acc.why.a === a; return `<td><button class="acell ${e.ok === true ? 'yes' : e.ok === false ? 'no' : 'na'} ${on ? 'on' : ''}" data-a="accWhy" data-w="${w}" data-x="${a}" aria-label="${esc(accWho(c, w) + ', ' + ACC_ACTS[a] + ': ' + (e.ok === true ? 'allowed' : e.ok === false ? 'denied' : 'not applicable'))}">${e.ok === true ? '✓' : e.ok === false ? '✕' : '·'}</button></td>`; };
  const why = S.acc.why && A.who.some(x => x[0] === S.acc.why.w) && A.acts.includes(S.acc.why.a) ? accEval(c, b, set, S.acc.why.w, S.acc.why.a, tgt) : null;
  const roleOk = r => !r.only || r.only.includes(add.at);
  return `<div class="page">${missionBar()}
    <div class="bhead"><div><h1>Access: who can do what, and where</h1><p class="sub">${trk() ? 'In ' + esc(CLOUDS[trk()].name) + ', as in every cloud, it comes down to' : 'The same question in three clouds:'} a person, a role, a scope. Assign roles on the hierarchy, switch guardrails on, then read the matrix to see what each of them can really do. Click any cell to see why.</p></div><span class="pill ${bad ? 'bad' : risks.length ? 'warn' : 'ok'}">${bad ? bad + ' serious risk' + (bad > 1 ? 's' : '') : risks.length ? risks.length + ' warning' + (risks.length > 1 ? 's' : '') : 'No risks'}</span></div>
    <div class="seg" role="group" aria-label="Cloud">${trClouds().map(k => { const n = accRisks(k, S.acc.b[k], S.acc.set[k]).filter(r => r[0] === 'bad').length; return `<button class="${c === k ? 'on' : ''}" data-a="accCloud" data-c="${k}"><span class="pdot ${k}"></span> ${CLOUDS[k].name}${n ? ` <i class="badge bad">${n}</i>` : ' ✓'}</button>`; }).join('')}</div>
    <p class="like" style="margin-top:12px"><b>How ${esc(A.name)} decides.</b> ${esc(A.model)}</p>
    <div class="accgrid">
      <section class="panel"><h2>Hierarchy and assignments</h2><p class="small muted">Pick a scope to test it in the matrix. Remove an assignment with its ✕.</p>
        <ul class="tree">${A.scopes.map(s => { const here = b.map((x, i) => ({ x, i })).filter(o => o.x.at === s.id); return `<li style="--d:${accDepth(c, s.id)}"><button class="tnode ${tgt === s.id ? 'on' : ''}" data-a="accTarget" data-s="${s.id}">${s.data ? icon('storage') : icon('basics')} ${esc(s.t)}</button>${here.length ? `<div class="chips">${here.map(o => `<span class="bchip ${accRole(c, o.x.r).priv ? 'priv' : ''} ${accRole(c, o.x.r).pub ? 'pub' : ''}">${esc(accWho(c, o.x.w))}: ${esc(accRole(c, o.x.r).t)}<button data-a="accDel" data-i="${o.i}" aria-label="Remove ${esc(accWho(c, o.x.w))} ${esc(accRole(c, o.x.r).t)}">✕</button></span>`).join('')}</div>` : ''}</li>`; }).join('')}</ul>
        <h3>Add an assignment</h3>
        <div class="addrow"><label class="f"><span>Who</span><select id="accW" data-acc-add="w">${A.who.map(([k, l]) => `<option value="${k}" ${add.w === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
          <label class="f"><span>Role${c === 'aws' ? ' or policy' : ''}</span><select id="accR" data-acc-add="r">${A.roles.map(r => `<option value="${r.k}" ${add.r === r.k ? 'selected' : ''}>${esc(r.t)}${roleOk(r) ? '' : ' (not at this scope)'}</option>`).join('')}</select></label>
          <label class="f"><span>Scope</span><select id="accS" data-acc-add="at">${A.scopes.map(s => `<option value="${s.id}" ${add.at === s.id ? 'selected' : ''}>${esc(s.t)}</option>`).join('')}</select></label>
          <button class="b primary" data-a="accAdd">Add</button></div>
      </section>
      <section class="panel"><h2>Guardrails</h2><p class="small muted">Settings that sit above roles: they block or limit, whatever role someone has.</p>
        ${A.sets.map(([k, l]) => `<label class="chk"><input type="checkbox" data-acc-set="${k}" ${set[k] ? 'checked' : ''}> ${esc(l)}</label>`).join('')}
        <h3>Risks</h3>${risks.length ? `<ul class="checks">${risks.map(r => `<li class="${r[0] === 'warn' ? 'warn' : ''}">${esc(r[1])}</li>`).join('')}</ul>` : '<div class="status ok">No risks found in this cloud.</div>'}
        <div class="row" style="margin-top:10px"><button class="b sm ghost" data-a="accReset">Reset this cloud</button></div>
      </section>
    </div>
    <section class="block panel" style="margin-top:16px"><div class="bhead"><h2>What can each of them do on ${esc(scopeLabel(c, tgt))}?</h2><span class="muted small">✓ allowed, ✕ denied, · not applicable</span></div>
      <div class="scroll"><table class="amatrix"><thead><tr><th>Who</th>${A.acts.map(a => `<th>${ACC_ACTS[a]}</th>`).join('')}</tr></thead><tbody>${A.who.map(([w, l]) => `<tr><th scope="row">${esc(l)}</th>${A.acts.map(a => cell(w, a)).join('')}</tr>`).join('')}</tbody></table></div>
      ${why ? `<div class="status ${why.ok === true ? 'ok' : why.ok === false ? 'bad' : 'info'}" style="margin-top:10px"><b>${esc(accWho(c, S.acc.why.w))}, ${esc(ACC_ACTS[S.acc.why.a].toLowerCase())}:</b> ${esc(why.why)}</div>` : '<p class="small muted" style="margin-top:8px">Click a cell to see which assignment or guardrail decides it.</p>'}
    </section>
  </div>`;
};
function accDoneCheck() { CLOUD_ORDER.forEach(k => { if (!accRisks(k, S.acc.b[k], S.acc.set[k]).some(r => r[0] === 'bad')) S.done['access:' + k] = true; }); if (CLOUD_ORDER.every(k => S.done['access:' + k])) S.done.access = true; }
Object.assign(ACT, {
  accCloud: el => { S.acc.cloud = el.dataset.c; S.acc.why = null; render(); },
  accTarget: el => { S.acc.target[S.acc.cloud] = el.dataset.s; render(); },
  accWhy: el => { S.acc.why = { w: el.dataset.w, a: el.dataset.x }; render(); },
  accDel: el => { const c = S.acc.cloud; S.acc.b[c].splice(+el.dataset.i, 1); accDoneCheck(); render(); },
  accAdd: () => { const c = S.acc.cloud; const a = S.acc.add[c]; const r = accRole(c, a.r);
    if (r.pub && a.w !== 'anyone') { toast('That grant is for anyone on the internet: choose "' + accWho(c, 'anyone') + '".'); return; }
    if (!r.pub && a.w === 'anyone') { toast('Only a public grant applies to anyone on the internet.'); return; }
    if (r.only && !r.only.includes(a.at)) { toast(r.t + ' can only be assigned at: ' + r.only.map(s => scopeLabel(c, s)).join(', ') + '.'); return; }
    if (S.acc.b[c].some(x => x.w === a.w && x.r === a.r && x.at === a.at)) { toast('That assignment already exists.'); return; }
    S.acc.b[c].push({ w: a.w, r: a.r, at: a.at }); accDoneCheck(); render(); toast('Assigned: ' + accWho(c, a.w) + ', ' + r.t + '.'); },
  accReset: () => { const c = S.acc.cloud; S.acc.b[c] = JSON.parse(JSON.stringify(ACC[c].start)); S.acc.set[c] = Object.assign({}, ACC[c].setDef); S.acc.why = null; render(); }
});
ON_CHANGE.push(el => {
  if (el.dataset.accSet) { S.acc.set[S.acc.cloud][el.dataset.accSet] = el.checked; accDoneCheck(); render(); return true; }
  if (el.dataset.accAdd) { S.acc.add[S.acc.cloud][el.dataset.accAdd] = el.value; render(); return true; }
  return false;
});
