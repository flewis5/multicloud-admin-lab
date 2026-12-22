// ---- missions.js ----
// Client missions. Checks: conOk p, conRules p, conf p key 'a|b', conHas p key v, conNot p key v, conMin p key n, conMax p key n, conLen p key n, conFld p key (no issue on that field),
// conMade p (the screen was created or saved), can cloud who act scope true|false, accRisk cloud 'bad'|'any', accSet cloud key true|false, accNo cloud who role, accB cloud who role scope (that exact assignment exists), cli taskId, trb caseId (a troubleshooting lab case closed). The last item of each check is its text.
// A mission uses one screen (con) or several (cons, with setup.cons and sol.cons keyed by screen). A lesson is a mission with steps.
const mCons = m => m.cons || (m.con ? [m.con] : []);
function missionState(m, which) {
  const s = m.setup || {}; const cons = mCons(m);
  const conForm = (p, o) => Object.assign(o && o.base === 'rec' ? conRec(p) : conDefaults(p), JSON.parse(JSON.stringify((o && o.set) || {})));
  const sc = s.cons || (m.con ? { [m.con]: s.con } : {});
  const st = { con: Object.fromEntries(cons.map(p => [p, conForm(p, sc[p])])), made: {}, acc: null, cli: {}, trb: {} };
  if (m.acc) st.acc = { [m.acc]: { b: JSON.parse(JSON.stringify(s.b || ACC[m.acc].start)), set: Object.assign({}, ACC[m.acc].setDef, s.set) } };
  (m.cli || []).forEach(id => { st.cli[id] = false; });
  (m.trb || []).forEach(id => { st.trb[id] = false; });
  if (which === 'sol') {
    const o = m.sol || {}; const oc = o.cons || (m.con ? { [m.con]: o.con } : {});
    cons.forEach(p => { if (oc[p]) st.con[p] = conForm(p, oc[p]); });
    m.checks.filter(k => k[0] === 'conMade').forEach(k => { st.made[k[1]] = true; });
    if (m.acc) { if (o.b) st.acc[m.acc].b = JSON.parse(JSON.stringify(o.b)); if (o.set) Object.assign(st.acc[m.acc].set, o.set); }
    (m.cli || []).forEach(id => { st.cli[id] = true; });
    (m.trb || []).forEach(id => { st.trb[id] = true; });
  }
  return st;
}
const oneOf = (v, list) => String(loc(list)).split('|').includes(String(v));
function missionEval(m, st, C) {
  return m.checks.map(k => {
    let ok = false; const f = st.con && st.con[k[1]]; const A = st.acc && st.acc[k[1]];
    switch (k[0]) {
      case 'conOk': ok = !Object.values(conIssuesFor(k[1], f)).some(x => x.lvl === 'bad'); break;
      case 'conRules': ok = CON[k[1]].rule(f).every(x => x[1] === 'ok' || x[1] === true); break;
      case 'conf': ok = oneOf(f[k[2]], k[3]); break;
      case 'conHas': ok = (f[k[2]] || []).includes(k[3]); break;
      case 'conNot': ok = !(f[k[2]] || []).includes(k[3]); break;
      case 'conMin': ok = +f[k[2]] >= k[3]; break;
      case 'conMax': ok = +f[k[2]] <= k[3]; break;
      case 'conLen': ok = (f[k[2]] || []).length >= k[3]; break;
      case 'conFld': ok = !conIssuesFor(k[1], f)[k[2]]; break;
      case 'conMade': ok = !!(st.made && st.made[k[1]]); break;
      case 'can': ok = !!A && accEval(k[1], A.b, A.set, k[2], k[3], k[4]).ok === k[5]; break;
      case 'accRisk': ok = !!A && !accRisks(k[1], A.b, A.set).some(r => k[2] === 'any' || r[0] === 'bad'); break;
      case 'accSet': ok = !!A && !!A.set[k[2]] === k[3]; break;
      case 'accNo': ok = !!A && !A.b.some(x => x.w === k[2] && x.r === k[3]); break;
      case 'accB': ok = !!A && A.b.some(x => x.w === k[2] && x.r === k[3] && x.at === k[4]); break;
      case 'cli': ok = !!(st.cli && st.cli[k[1]]); break;
      case 'trb': ok = !!(st.trb && st.trb[k[1]]); break;
    }
    return { ok, text: k[k.length - 1] };
  });
}
// Starting estates for access missions
const B = (w, r, at) => ({ w, r, at });
const AZ_CLEAN = [B('platform', 'owner', 'mg'), B('fin', 'reader', 'rgfin'), B('app', 'sbdc', 'st')];
const GCP_CLEAN = [B('platform', 'stadmin', 'pfin'), B('fin', 'objview', 'bkt'), B('app', 'objadmin', 'bkt')];
const AWS_CLEAN = [B('platform', 'admin', 'aprod'), B('fin', 's3fin', 'aprod'), B('app', 's3fin', 'aprod')];

const MISSIONS = [
  // ================= BUILD IT =================
  { id: 'm-rg-first', level: 'Basic', go: ['build'], con: 'az-lz', clouds: ['az'], client: 'Accountancy practice, {where}, 40 staff', title: 'Your first resource group',
    story: 'The practice is moving its document archive to Azure. The partner wants it done properly from day one: in production, in {azrN}, and named so anyone can tell what it is and where it runs.',
    setup: { con: { base: 'def' } }, sol: { con: { base: 'rec' } }, reqs: ['Use the production subscription', 'Create it in {azrN}', 'Name it to the standard: rg-<workload>-<environment>-<region>'],
    hint: 'Basics page: pick sub-prod and {azrN}, then a name such as rg-finance-archive-prod-{azr}.', learn: 'The subscription you pick decides the policies, budgets and access the group inherits.',
    checks: [['conf', 'az-lz', 'sub', 'sub-prod', 'In sub-prod'], ['conf', 'az-lz', 'region', '{azr}', 'In {azrN}'], ['conFld', 'az-lz', 'name', 'Named to the standard']] },
  { id: 'm-rg-guard', level: 'Intermediate', go: ['build'], con: 'az-lz', clouds: ['az'], client: 'Housing association, {city2}, 300 staff', title: 'Guardrails before go-live',
    story: 'Last quarter a test resource group was deleted by mistake, and a storage account turned up in another country. Before Finance moves anything in, the CTO wants guardrails on the new group: no accidental deletes, {home} regions only, and an alert before the bill surprises anyone.',
    setup: { con: { base: 'rec', set: { locs: 'none', lock: 'none', budget: false } } }, sol: { con: { base: 'rec' } }, reqs: ['A lock that stops deletes but not everyday work', 'Only {azrN} and {azr2N} allowed', 'An alert on spend'],
    hint: 'Guardrails page: Allowed locations, a CanNotDelete lock (not ReadOnly) and the budget.', learn: 'Locks beat roles: even an Owner cannot delete until the lock is removed, and removing it is logged.',
    checks: [['conf', 'az-lz', 'lock', 'nodelete', 'Delete lock (CanNotDelete)'], ['conf', 'az-lz', 'locs', 'home', 'Allowed locations assigned'], ['conf', 'az-lz', 'budget', 'true', 'Budget with alerts'], ['conOk', 'az-lz', 'No problems left']] },
  { id: 'm-rg-least', level: 'Advanced', go: ['build'], con: 'az-lz', clouds: ['az'], client: 'Law firm, {where}, 220 staff', title: 'Least privilege, and costs that land',
    story: 'The app team asked for Owner "to save time", and half the tags went missing in the rush. The managing partner wants the platform team building, analysts reading the contracts and nothing more, and every penny of the archive in Finance\'s cost report, including the storage account inside the group.',
    setup: { con: { base: 'rec', set: { access: ['owner', 'reader'], tags: ['env', 'owner'], inherit: false } } }, sol: { con: { base: 'rec' } }, reqs: ['No Owner for the app team', 'Platform-Engineers can build; analysts can read the files', 'Cost centre tag on the group, copied to resources inside it'],
    hint: 'Access page: Contributor for the platform team, Reader plus Storage Blob Data Reader for analysts. Tags page: costcentre and the inheritance policy.', learn: 'Tags never flow down by themselves. A Modify policy such as "Inherit a tag from the resource group if missing" does it.',
    checks: [['conNot', 'az-lz', 'access', 'owner', 'No Owner assignment'], ['conHas', 'az-lz', 'access', 'contrib', 'Platform-Engineers: Contributor'], ['conHas', 'az-lz', 'access', 'dread', 'Analysts can read the files'], ['conHas', 'az-lz', 'tags', 'cc', 'Cost centre tag'], ['conf', 'az-lz', 'inherit', 'true', 'Tag inheritance policy'], ['conRules', 'az-lz', 'Every landing check passes']] },
  { id: 'm-gcp-project', level: 'Basic', go: ['build'], con: 'gcp-lz', clouds: ['gcp'], client: 'Marketing agency, {city2}, 60 staff', title: 'A project ID you will live with',
    story: 'The agency\'s first Google Cloud project is called my-project-61421 and sits on someone\'s free trial. This time: a meaningful, permanent ID, in Finance\'s folder, on the company billing account.',
    setup: { con: { base: 'def' } }, sol: { con: { base: 'rec' } }, reqs: ['A project ID that follows the naming standard', 'Inside the Finance production folder', 'Company billing, not a trial'],
    hint: 'New project page: ID fin-archive-prod-{short}, the Finance > Production folder and the company billing account.', learn: 'Project IDs are permanent and never reusable, even after deletion. The friendly name can change any time.',
    checks: [['conFld', 'gcp-lz', 'pid', 'A valid ID to the standard'], ['conf', 'gcp-lz', 'parent', 'fin', 'In the Finance folder'], ['conf', 'gcp-lz', 'billing', 'corp', 'Company billing account']] },
  { id: 'm-gcp-labels', level: 'Basic', go: ['build'], con: 'gcp-lz', clouds: ['gcp'], client: 'Retail chain, {where}, 900 staff', title: 'Labels billing can read',
    story: 'Finance copied their cost codes straight from a spreadsheet: CostCentre with capital letters. The Google Cloud billing report shows the whole archive as unallocated.',
    setup: { con: { base: 'rec', set: { labels: ['Bad', 'env'] } } }, sol: { con: { base: 'rec' } }, reqs: ['No labels with capital letters', 'costcentre, env and owner labels'],
    hint: 'Labels page: untick the CostCentre one and tick the lowercase costcentre, env and owner labels.', learn: 'Label keys and values are lowercase letters, numbers, underscores and hyphens, and a capital letter is refused outright. Agree the label keys once, in lowercase, and enforce them.',
    checks: [['conNot', 'gcp-lz', 'labels', 'Bad', 'No capital letters'], ['conHas', 'gcp-lz', 'labels', 'cc', 'costcentre label'], ['conFld', 'gcp-lz', 'labels', 'All three labels']] },
  { id: 'm-gcp-guard', level: 'Advanced', go: ['build'], con: 'gcp-lz', clouds: ['gcp'], client: 'Fintech start-up, {where}, 120 staff', title: 'Secure by default, on an older organisation',
    story: 'The company\'s Google Cloud organisation was created in 2021, before secure-by-default policies existed. A penetration test found a service account key in a public repository. The new Finance project must not repeat any of it.',
    setup: { con: { base: 'rec', set: { keys: false, loc: 'none', lien: false, ubla: false } } }, sol: { con: { base: 'rec' } }, reqs: ['No service account keys', 'Resources only in {home}', 'Uniform bucket access enforced', 'The project cannot be deleted by one command'],
    hint: 'Organisation policies page: the key, location and uniform access constraints. Protection page: the lien.', learn: 'Organisations created since May 2024 get several of these constraints by default. Older ones must set them: check with gcloud resource-manager org-policies list.',
    checks: [['conf', 'gcp-lz', 'keys', 'true', 'Service account key creation blocked'], ['conf', 'gcp-lz', 'loc', 'home', 'Location constraint set'], ['conf', 'gcp-lz', 'ubla', 'true', 'Uniform bucket access enforced'], ['conf', 'gcp-lz', 'lien', 'true', 'Lien in place'], ['conRules', 'gcp-lz', 'Every landing check passes']] },
  { id: 'm-aws-acct', level: 'Basic', go: ['build'], con: 'aws-lz', clouds: ['aws'], client: 'Charity, {city2}, 80 staff', title: 'A new AWS account in the right place',
    story: 'The charity is opening its first production AWS account. The trustees want it under the Prod OU\'s guardrails, owned by a team mailbox rather than one person, and tagged so the grant funders can see the cost.',
    setup: { con: { base: 'def' } }, sol: { con: { base: 'rec' } }, reqs: ['In the Prod OU', 'A team mailbox as the account email', 'Tagged with the cost centre'],
    hint: 'Account details: a group address such as aws-finance-archive-prod@{dom}. Organisation page: Workloads > Prod.', learn: 'The account email can recover the root user: if it is one person\'s inbox, the account leaves with them.',
    checks: [['conf', 'aws-lz', 'ou', 'prod', 'In the Prod OU'], ['conFld', 'aws-lz', 'email', 'A team mailbox'], ['conHas', 'aws-lz', 'tags', 'cc', 'Cost centre tag']] },
  { id: 'm-aws-noiam', level: 'Intermediate', go: ['build'], con: 'aws-lz', clouds: ['aws'], client: 'Insurance broker, {where}, 260 staff', title: 'No more IAM users',
    story: 'The last audit found fourteen IAM users with access keys over a year old in the old account, and a root password in a shared spreadsheet. In the new account nobody gets an IAM user and there is no root password to lose.',
    setup: { con: { base: 'rec', set: { access: 'iam', root: 'keep' } } }, sol: { con: { base: 'rec' } }, reqs: ['People sign in through IAM Identity Center', 'No root credentials in the account'],
    hint: 'Access page: IAM Identity Center. Guardrails page: centralised root access.', learn: 'With centralised root access, member accounts have no root password or keys; privileged root tasks are run from the management account.',
    checks: [['conf', 'aws-lz', 'access', 'idc', 'Access through IAM Identity Center'], ['conf', 'aws-lz', 'root', 'central', 'No root credentials'], ['conOk', 'aws-lz', 'No problems left']] },
  { id: 'm-aws-region', level: 'Advanced', go: ['build'], con: 'aws-lz', clouds: ['aws'], client: 'Healthcare provider, {where}, 1,400 staff', title: 'Keep everything in {awr}',
    story: 'Under {law}, the data protection officer has signed off on {awr} only. The new account must make other regions impossible, never expose a bucket to the public, and warn before the budget is blown.',
    setup: { con: { base: 'rec', set: { scp: false, bpa: false, budget: false } } }, sol: { con: { base: 'rec' } }, reqs: ['Other regions blocked whatever role someone has', 'No public buckets, account-wide', 'A spend alert'],
    hint: 'The region guardrail is an SCP on the OU; Block Public Access and the budget are on the Access page.', learn: 'An SCP never grants anything. It caps what every identity in member accounts can do, administrators included.',
    checks: [['conf', 'aws-lz', 'scp', 'true', 'Region SCP'], ['conf', 'aws-lz', 'bpa', 'true', 'Account-wide Block Public Access'], ['conf', 'aws-lz', 'budget', 'true', 'Budget alert'], ['conRules', 'aws-lz', 'Every landing check passes']] },

  // ================= STORAGE =================
  { id: 'm-st-name', level: 'Basic', go: ['storage'], con: 'az-st', clouds: ['az'], client: 'Estate agents, {city2}, 35 staff', title: 'A storage account that deploys first time',
    story: 'The deployment keeps failing with "name is invalid". The owner also wants the files to survive a datacentre failure and stay in {home}.',
    setup: { con: { base: 'def' } }, sol: { con: { base: 'rec' } }, reqs: ['A valid storage account name', 'In {azrN}', 'Survives the loss of one datacentre'],
    hint: 'Names are 3 to 24 lowercase letters and numbers only. Redundancy: zone-redundant (ZRS).', learn: 'LRS keeps three copies in one datacentre; ZRS spreads them over three availability zones.',
    checks: [['conFld', 'az-st', 'name', 'A valid name'], ['conf', 'az-st', 'region', '{azr}', 'In {azrN}'], ['conf', 'az-st', 'red', 'ZRS|GZRS', 'Zone-redundant']] },
  { id: 'm-st-public', level: 'Basic', go: ['storage'], con: 'az-st', clouds: ['az'], client: 'Dental group, {where}, 150 staff', title: 'Close the public door',
    story: 'A security scan says the patient-letters storage account is reachable from anywhere and could have public containers. The practice manager wants both closed today.',
    setup: { con: { base: 'rec', set: { anon: true, pna: 'all' } } }, sol: { con: { base: 'rec' } }, reqs: ['No container can ever be made public', 'Only the office and the app network can connect'],
    hint: 'Advanced page: untick anonymous access. Networking page: selected networks with the office range.', learn: 'Two separate doors: anonymous access is about identity, public network access is about where traffic comes from.',
    checks: [['conf', 'az-st', 'anon', 'false', 'Anonymous access off'], ['conf', 'az-st', 'pna', 'sel|off', 'Not open to all networks'], ['conOk', 'az-st', 'No problems left']] },
  { id: 'm-st-keys', level: 'Intermediate', go: ['storage'], con: 'az-st', clouds: ['az'], client: 'Logistics firm, {city2}, 500 staff', title: 'Entra ID only',
    story: 'An old connection string with the account key turned up in a supplier\'s email. Security wants every request to come from a real identity with MFA and Conditional Access, and the portal to stop using keys too.',
    setup: { con: { base: 'rec', set: { keyacc: true, entra: false } } }, sol: { con: { base: 'rec' } }, reqs: ['Account keys no longer work', 'The portal uses people\'s own Entra ID'],
    hint: 'Advanced page: storage account key access off, and default to Entra authorisation in the portal.', learn: 'Check first: Azure Monitor shows requests by authorisation type, so you can see what still uses Shared Key before you turn it off.',
    checks: [['conf', 'az-st', 'keyacc', 'false', 'Key access disabled'], ['conf', 'az-st', 'entra', 'true', 'Portal defaults to Entra ID']] },
  { id: 'm-st-dr', level: 'Advanced', go: ['storage'], con: 'az-st', clouds: ['az'], client: 'Building society, {where}, 700 staff', title: 'Survive a regional disaster, keep contracts unaltered',
    story: 'The regulator wants the archive to survive the loss of the whole {azrN} region, deleted files recoverable for 30 days, and signed contracts that nobody, not even an administrator, can change or delete during their retention period.',
    setup: { con: { base: 'rec' } }, sol: { con: { base: 'rec', set: { red: 'GZRS', sdDays: 30, immut: true } } }, reqs: ['A copy in {azr2N} as well as across zones', '30 days of blob soft delete', 'Version-level immutability support on'],
    hint: 'Basics: geo-zone-redundant storage. Data protection: 30 days and version-level immutability.', learn: 'GZRS writes across three zones and copies to the paired region asynchronously, so the latest writes may be lost in a failover.',
    checks: [['conf', 'az-st', 'red', 'GZRS', 'Geo-zone-redundant'], ['conMin', 'az-st', 'sdDays', 30, '30 days of soft delete'], ['conf', 'az-st', 'immut', 'true', 'Immutability support'], ['conOk', 'az-st', 'No problems left']] },
  { id: 'm-bkt-where', level: 'Basic', go: ['storage'], con: 'gcp-bkt', clouds: ['gcp'], client: 'Architects, {where}, 45 staff', title: 'A bucket that stays in {home}',
    story: 'The architects\' drawings must stay in {home} under their contracts. Someone created a test bucket with the defaults and it went to the US multi-region.',
    setup: { con: { base: 'def' } }, sol: { con: { base: 'rec' } }, reqs: ['A valid bucket name', 'Location {gcr}', 'IAM-only access control'],
    hint: 'Location page: the {gcr} region. Access control: Uniform.', learn: 'With no location given, buckets land in the US multi-region.',
    checks: [['conFld', 'gcp-bkt', 'name', 'A valid name'], ['conf', 'gcp-bkt', 'loc', 'home', 'In {gcr}'], ['conf', 'gcp-bkt', 'model', 'uniform', 'Uniform access']] },
  { id: 'm-bkt-public', level: 'Intermediate', go: ['storage'], con: 'gcp-bkt', clouds: ['gcp'], client: 'Recruitment firm, {city2}, 90 staff', title: 'CVs must never be public',
    story: 'A competitor\'s bucket of CVs was found online last month. The directors want theirs to be impossible to make public, by anyone, by mistake.',
    setup: { con: { base: 'rec', set: { pap: false, model: 'fine' } } }, sol: { con: { base: 'rec' } }, reqs: ['Public access prevention enforced', 'No object ACLs'],
    hint: 'Access control page: enforce public access prevention and choose Uniform.', learn: 'Public access prevention blocks allUsers and allAuthenticatedUsers whatever IAM says. The organisation policy storage.publicAccessPrevention enforces it everywhere.',
    checks: [['conf', 'gcp-bkt', 'pap', 'true', 'Public access prevention'], ['conf', 'gcp-bkt', 'model', 'uniform', 'Uniform access'], ['conOk', 'gcp-bkt', 'No problems left']] },
  { id: 'm-bkt-viewers', level: 'Advanced', go: ['storage'], con: 'gcp-bkt', clouds: ['gcp'], client: 'Pharmaceutical lab, {where}, 400 staff', title: 'Viewers are not readers',
    story: 'Forty people have Viewer on the project to watch dashboards. Internal audit discovered every one of them can download the trial contracts. Fix it, and make sure a bad script cannot wipe them either.',
    setup: { con: { base: 'rec', set: { conv: false, ver: false, sd: 7 } } }, sol: { con: { base: 'rec' } }, reqs: ['Project Viewers cannot read objects', 'Overwrites can be rolled back', '14 days of soft delete'],
    hint: 'Access control: remove the projectViewer convenience binding. Data protection: versioning and 14 days.', learn: 'New buckets grant project Viewers Storage Legacy Object Reader through a convenience value. Remove it for sensitive buckets.',
    checks: [['conf', 'gcp-bkt', 'conv', 'true', 'Convenience binding removed'], ['conf', 'gcp-bkt', 'ver', 'true', 'Object versioning'], ['conMin', 'gcp-bkt', 'sd', 14, '14 days of soft delete']] },
  { id: 'm-bkt-cost', level: 'Basic', go: ['storage'], con: 'gcp-bkt', clouds: ['gcp'], client: 'Media archive, {city2}, 30 staff', title: 'Pay less for old files',
    story: 'Most footage is opened in its first month and then hardly ever. The bucket bill has doubled this year.',
    setup: { con: { base: 'rec', set: { cls: 'std' } } }, sol: { con: { base: 'rec' } }, reqs: ['A storage class that suits rarely read data'],
    hint: 'Storage class page: Autoclass moves each object by how it is used.', learn: 'Colder classes charge for reads and have minimum storage periods: 30, 90 and 365 days for Nearline, Coldline and Archive.',
    checks: [['conf', 'gcp-bkt', 'cls', 'auto|near|cold', 'A cheaper class or Autoclass']] },
  { id: 'm-s3-first', level: 'Basic', go: ['storage'], con: 'aws-s3', clouds: ['aws'], client: 'Translation agency, {where}, 25 staff', title: 'Your first S3 bucket',
    story: 'The agency needs somewhere for finished translations. The name keeps being rejected, and the owner wants every version of a file kept, because clients change their minds.',
    setup: { con: { base: 'def' } }, sol: { con: { base: 'rec' } }, reqs: ['A valid bucket name', 'In {awr}', 'Versioning on'],
    hint: 'Bucket names are lowercase letters, numbers, dots and hyphens: no underscores or capitals.', learn: 'Bucket names are global across AWS, so adding the account ID and region avoids clashes.',
    checks: [['conFld', 'aws-s3', 'name', 'A valid name'], ['conf', 'aws-s3', 'region', '{awr}', 'In {awr}'], ['conf', 'aws-s3', 'ver', 'on', 'Versioning enabled']] },
  { id: 'm-s3-kms', level: 'Intermediate', go: ['storage'], con: 'aws-s3', clouds: ['aws'], client: 'Payroll bureau, {city2}, 150 staff', title: 'A key security controls',
    story: 'Payslips are encrypted with S3\'s own keys, and the security team cannot say who decrypted what. They want their own KMS key, every use in CloudTrail, without the KMS bill exploding.',
    setup: { con: { base: 'rec', set: { enc: 'sse-s3' } } }, sol: { con: { base: 'rec' } }, reqs: ['SSE-KMS with the customer managed key', 'Bucket Key on'],
    hint: 'Default encryption page: SSE-KMS, the alias/finance-archive key, and Bucket Key enabled.', learn: 'With a customer managed key, the key policy is a second gate: someone with S3 access but no rights to the key cannot read the data.',
    checks: [['conf', 'aws-s3', 'enc', 'sse-kms', 'SSE-KMS'], ['conf', 'aws-s3', 'kms', 'cmk', 'Customer managed key'], ['conf', 'aws-s3', 'bkey', 'true', 'Bucket Key enabled']] },
  { id: 'm-s3-public', level: 'Intermediate', go: ['storage'], con: 'aws-s3', clouds: ['aws'], client: 'Wholesaler, {where}, 320 staff', title: '"Just make it public for the supplier"',
    story: 'Someone switched off half of Block Public Access and turned ACLs back on so a supplier could download invoices. Put it back: the supplier will get presigned links instead.',
    setup: { con: { base: 'rec', set: { bpa: ['newacl', 'anyacl'], own: 'preferred' } } }, sol: { con: { base: 'rec' } }, reqs: ['All four Block Public Access settings on', 'ACLs disabled again'],
    hint: 'Block Public Access page: tick all four. Object Ownership: ACLs disabled.', learn: 'One file for one person is a presigned URL, not a public bucket.',
    checks: [['conLen', 'aws-s3', 'bpa', 4, 'All four settings on'], ['conf', 'aws-s3', 'own', 'enforced', 'ACLs disabled'], ['conOk', 'aws-s3', 'No problems left']] },
  { id: 'm-s3-lock', level: 'Advanced', go: ['storage'], con: 'aws-s3', clouds: ['aws'], client: 'Investment manager, {where}, 260 staff', title: 'Write once, read instantly, pay less',
    story: 'Compliance needs trade confirmations that cannot be deleted or overwritten during their retention period, readable the same day an auditor asks, at the lowest sensible price. Someone set them to Deep Archive.',
    setup: { con: { base: 'rec', set: { life: 'deep' } } }, sol: { con: { base: 'rec', set: { lock: true } } }, reqs: ['Object Lock on (with versioning)', 'Moved to a cheaper class that still opens instantly'],
    hint: 'Object Lock is on the encryption page here; the lifecycle rule should use Glacier Instant Retrieval or Standard-IA.', learn: 'Object Lock in compliance mode cannot be shortened or removed, even by the root user, until the retention date.',
    checks: [['conf', 'aws-s3', 'lock', 'true', 'Object Lock on'], ['conf', 'aws-s3', 'ver', 'on', 'Versioning on'], ['conf', 'aws-s3', 'life', 'gir|ia', 'Instant-access cheaper class'], ['conOk', 'aws-s3', 'No problems left']] },

  // ================= IDENTITY AND PRIVILEGED ACCESS =================
  // Azure: Microsoft Entra ID and Privileged Identity Management
  { id: 'm-join', level: 'Basic', go: ['identity'], con: 'entra-user', clouds: ['entra'], client: 'Finance team, {where}', title: 'A safe first day',
    story: 'Priya starts on Monday. Last time a new starter had no mailbox for three days, and the time before that someone was copied into the admin group by accident.',
    setup: { con: { base: 'def' } }, sol: { con: { base: 'rec' } }, reqs: ['No shared starter password', 'A licence she can actually receive', 'The right groups, without admin rights'],
    hint: 'Basics: auto-generate. Properties: usage location. Assignments: Finance-Users, the licence group and Finance-Azure-Readers.', learn: 'Copying another user copies their mistakes. Give the groups for the role.',
    checks: [['conf', 'entra-user', 'pw', 'auto', 'Auto-generated password'], ['conf', 'entra-user', 'usage', '{usage}', 'Usage location set'], ['conHas', 'entra-user', 'groups', 'lic', 'In the licence group'], ['conNot', 'entra-user', 'groups', 'cadm', 'Not an Azure admin']] },
  { id: 'm-join-mfa', level: 'Intermediate', go: ['identity'], con: 'entra-user', clouds: ['entra'], client: 'Finance team, {city2}', title: 'No exclusions "for now"',
    story: 'To "help her settle in", someone excluded the new starter from the MFA policy and made her a User Administrator so she could reset her own team\'s passwords.',
    setup: { con: { base: 'rec', set: { ca: 'excl', tap: false, role: 'ua' } } }, sol: { con: { base: 'rec' } }, reqs: ['Covered by the MFA policy from day one', 'A way to register MFA on her first morning', 'No directory roles'],
    hint: 'Authentication page: covered by the policy, plus a Temporary Access Pass. Assignments: no roles.', learn: 'A Temporary Access Pass lets someone sign in once and register strong methods, without ever knowing a password.',
    checks: [['conf', 'entra-user', 'ca', 'incl', 'Covered by MFA'], ['conf', 'entra-user', 'tap', 'true', 'Temporary Access Pass'], ['conf', 'entra-user', 'role', 'none', 'No admin role']] },
  { id: 'm-leave', track: 'az', level: 'Intermediate', go: ['identity'], con: 'leaver', clouds: ['entra'], client: 'Platform team', title: 'A hostile leaver',
    story: 'Sam had Owner on the production subscription and left angry at 15:00. HR wants confirmation by 16:00 that every way back in is closed.',
    setup: { con: { base: 'def' } }, sol: { con: { base: 'rec' } }, reqs: ['He cannot sign in', 'Open sessions are ended', 'Secrets he knew are changed', 'Direct role assignments and his apps found'],
    hint: 'Account: block sign-in. Sessions: revoke. Azure access: groups, roles, direct assignments and secrets.', learn: 'Blocking sign-in stops new sign-ins; revoking sessions ends the ones already open. You need both.',
    checks: [['conf', 'leaver', 'block', 'off', 'Sign-in blocked'], ['conf', 'leaver', 'revoke', 'true', 'Sessions revoked'], ['conf', 'leaver', 'secrets', 'true', 'Secrets rotated'], ['conf', 'leaver', 'direct', 'true', 'Direct assignments and apps checked']] },
  { id: 'm-leave-data', level: 'Basic', go: ['identity'], con: 'leaver', clouds: ['entra'], client: 'Sales team, {where}', title: 'Keep what the manager needs',
    story: 'A leaver\'s account was deleted on their last day, and six weeks later their manager needed a customer\'s emails. This time, keep the data and keep a record.',
    setup: { con: { base: 'rec', set: { mail: 'delete', log: false } } }, sol: { con: { base: 'rec' } }, reqs: ['Mailbox kept for the manager', 'Every step recorded in the ticket'],
    hint: 'Data and records page.', learn: 'Deleted users can be restored for 30 days, then the mailbox and OneDrive go with them.',
    checks: [['conf', 'leaver', 'mail', 'shared', 'Shared mailbox'], ['conf', 'leaver', 'log', 'true', 'Recorded']] },
  { id: 'm-pim-az', track: 'az', level: 'Intermediate', go: ['identity'], con: 'az-pim', clouds: ['az'], client: 'Insurance broker, {where}', title: 'No standing Owners',
    story: 'The auditors found four engineers with permanent Owner on production. The CIO wants Owner switched off until someone needs it, and a reason recorded every time.',
    setup: { con: { base: 'def' } }, sol: { con: { base: 'rec' } }, reqs: ['Eligible, not active', 'MFA at every activation', 'A reason and a ticket number each time', 'Activations of four hours or less'],
    hint: 'Assignments: eligible. Activation: an MFA option, justification, ticket information and a short maximum.', learn: 'Eligible assignments turn standing access into access on request, and PIM records who activated, when and why.',
    checks: [['conf', 'az-pim', 'type', 'eligible', 'Eligible assignment'], ['conf', 'az-pim', 'mfa', 'mfa|ctx', 'MFA on activation'], ['conf', 'az-pim', 'just', 'true', 'Justification required'], ['conf', 'az-pim', 'ticket', 'true', 'Ticket required'], ['conMax', 'az-pim', 'max', 4, 'Four hours at most']] },
  { id: 'm-pim-az-appr', track: 'az', level: 'Advanced', go: ['identity'], con: 'az-pim', clouds: ['az'], client: 'Building society, {where}', title: 'A second pair of eyes at 02:00',
    story: 'PIM is on, but the only approver is the head of IT, assignments never end, and when MFA broke last month nobody could get in at all.',
    setup: { con: { base: 'rec', set: { approvers: 'one', elig: 'perm', actv: 'perm', bg: false, notify: false } } }, sol: { con: { base: 'rec' } }, reqs: ['A group of named approvers', 'Eligible and active assignments both end', 'The security team told of every activation', 'Two break-glass accounts outside PIM'],
    hint: 'Approval: Platform-Leads. Assignment duration: expire both. Notifications: the security team. Assignments: emergency access.', learn: 'Approval only works if somebody answers at 02:00: name a group, not one person. Break-glass accounts are the way back in when PIM, MFA or Conditional Access fails.',
    checks: [['conf', 'az-pim', 'approvers', 'leads', 'Platform-Leads approve'], ['conf', 'az-pim', 'elig', 'exp', 'Eligible assignments end'], ['conf', 'az-pim', 'actv', 'exp', 'Active assignments end'], ['conf', 'az-pim', 'notify', 'true', 'Security team told'], ['conf', 'az-pim', 'bg', 'true', 'Break-glass accounts kept']] },

  // Google Cloud: Cloud Identity and Privileged Access Manager
  { id: 'm-gcp-join', track: 'gcp', level: 'Basic', go: ['identity'], con: 'gcp-user', clouds: ['gcp'], client: 'Finance team, {where}', title: 'A safe first day',
    story: 'Priya starts on Monday. The last starter got the shared password Welcome123! and was copied into the platform admins group by accident.',
    setup: { con: { base: 'def' } }, sol: { con: { base: 'rec' } }, reqs: ['Her own account on {dom}', 'No shared starter password', 'Read access to the archive through a group', 'No admin rights'],
    hint: 'User information: her full email and a generated password. Groups: finance-team and gcp-finance-readers only.', learn: 'Copying another user copies their mistakes. Give the groups for the role.',
    checks: [['conFld', 'gcp-user', 'email', 'The right email'], ['conf', 'gcp-user', 'pw', 'auto', 'Generated password'], ['conHas', 'gcp-user', 'groups', 'read', 'In gcp-finance-readers'], ['conNot', 'gcp-user', 'groups', 'adm', 'Not a platform admin']] },
  { id: 'm-gcp-join-keys', track: 'gcp', level: 'Intermediate', go: ['identity'], con: 'gcp-user', clouds: ['gcp'], client: 'Payroll bureau, {city2}', title: 'Keys that cannot be phished',
    story: 'Two Finance accounts were taken over last year with codes sent by text message. New starters should land in the right unit, use a security key, and get access only through groups.',
    setup: { con: { base: 'rec', set: { ou: '/', tsv: 'allow', meth: 'any', iam: 'user' } } }, sol: { con: { base: 'rec' } }, reqs: ['In the /Finance unit', '2-Step Verification enforced', 'Security keys only', 'No roles granted to her directly'],
    hint: 'Organisational unit: /Finance. Security: enforced, only security key. Access: nothing for her directly.', learn: 'Settings follow the organisational unit, and a security key cannot be phished the way a code can.',
    checks: [['conf', 'gcp-user', 'ou', '/Finance', 'In /Finance'], ['conf', 'gcp-user', 'tsv', 'enf', '2-Step Verification enforced'], ['conf', 'gcp-user', 'meth', 'key', 'Security key only'], ['conf', 'gcp-user', 'iam', 'group', 'Access through the group']] },
  { id: 'm-gcp-leave', track: 'gcp', level: 'Intermediate', go: ['identity'], con: 'gcp-leaver', clouds: ['gcp'], client: 'Platform team', title: 'A hostile leaver',
    story: 'Sam had admin access to the production projects and left angry at 15:00. HR wants confirmation by 16:00 that every way back in is closed.',
    setup: { con: { base: 'def' } }, sol: { con: { base: 'rec' } }, reqs: ['He cannot sign in', 'gcloud on his laptop is cut off', 'His roles are gone, not just hidden', 'Keys he made are deleted'],
    hint: 'Account: suspend. Sign-in and apps: revoke his tokens. Google Cloud access: remove his roles, delete his keys.', learn: 'Suspending keeps his data but leaves his IAM bindings in place: remove them, so restoring the account by mistake brings nothing back.',
    checks: [['conf', 'gcp-leaver', 'susp', 'susp', 'Suspended'], ['conf', 'gcp-leaver', 'apps', 'true', 'Tokens revoked'], ['conf', 'gcp-leaver', 'iam', 'remove', 'Roles removed'], ['conf', 'gcp-leaver', 'keys', 'true', 'Keys deleted']] },
  { id: 'm-gcp-pam', track: 'gcp', level: 'Intermediate', go: ['identity'], con: 'gcp-pam', clouds: ['gcp'], client: 'Insurance broker, {where}', title: 'No standing Owner',
    story: 'The auditors found four engineers with permanent Owner on the production project. Replace it with access on request: a reason each time, a short grant, and one group to keep up to date.',
    setup: { con: { base: 'def' } }, sol: { con: { base: 'rec' } }, reqs: ['The standing Owner bindings go', 'A reason with every request', 'Grants of four hours or less', 'Requesters managed as a group'],
    hint: 'Entitlement details: remove standing access, and a short maximum. Requesters: the on-call group, with justification.', learn: 'Privileged Access Manager grants roles for a while, then removes them itself. A request nobody answers expires after 24 hours.',
    checks: [['conf', 'gcp-pam', 'standing', 'remove', 'No standing Owner'], ['conf', 'gcp-pam', 'just', 'true', 'Justification required'], ['conMax', 'gcp-pam', 'dur', 4, 'Four hours at most'], ['conf', 'gcp-pam', 'reqs', 'grp', 'A requester group']] },
  { id: 'm-gcp-pam-appr', track: 'gcp', level: 'Advanced', go: ['identity'], con: 'gcp-pam', clouds: ['gcp'], client: 'Pharmaceutical company, {city2}', title: 'Approval and least privilege',
    story: 'The entitlement grants Owner on the whole Finance folder, and engineers approve each other. The security lead wants a team lead to approve, only the roles a server fix needs, and only on the production project.',
    setup: { con: { base: 'rec', set: { scope: 'folder', roles: 'owner', approvers: 'oncall', ajust: false } } }, sol: { con: { base: 'rec' } }, reqs: ['Granted on the project only', 'Narrow roles, not Owner', 'Team leads approve, with a reason'],
    hint: 'Entitlement details: the project and the two compute roles. Approvals: the leads group, with approver justification.', learn: 'A grant inherits downwards like any IAM role: create the entitlement as low in the hierarchy as the job allows.',
    checks: [['conf', 'gcp-pam', 'scope', 'proj', 'On the project'], ['conf', 'gcp-pam', 'roles', 'least', 'Narrow roles'], ['conf', 'gcp-pam', 'appr', 'one', 'Approval required'], ['conf', 'gcp-pam', 'approvers', 'leads', 'Leads approve'], ['conf', 'gcp-pam', 'ajust', 'true', 'Approvers give a reason']] },

  // AWS: IAM Identity Center and temporary elevated access
  { id: 'm-aws-join', track: 'aws', level: 'Basic', go: ['identity'], con: 'aws-user', clouds: ['aws'], client: 'Finance team, {where}', title: 'A safe first day',
    story: 'Priya starts on Monday. The last starter was sent a one-time password by text, copied into the admin group, and never asked for MFA.',
    setup: { con: { base: 'def' } }, sol: { con: { base: 'rec' } }, reqs: ['An invitation to her work email', 'Finance-Readers only', 'MFA, with a device registered at first sign-in'],
    hint: 'User details: her email and the email invitation. Groups: Finance-Readers only. MFA settings: on, and register a device at sign in.', learn: 'New Identity Center instances ask for MFA by default; older ones may not. Check yours.',
    checks: [['conFld', 'aws-user', 'email', 'Her work email'], ['conf', 'aws-user', 'pw', 'email', 'Email invitation'], ['conNot', 'aws-user', 'groups', 'adm', 'Not an admin'], ['conf', 'aws-user', 'mfa', 'ctx|always', 'MFA on'], ['conf', 'aws-user', 'nodev', 'reg', 'Device at first sign-in']] },
  { id: 'm-aws-leave', track: 'aws', level: 'Intermediate', go: ['identity'], con: 'aws-leaver', clouds: ['aws'], client: 'Platform team', title: 'A hostile leaver',
    story: 'Sam had AdministratorAccess on the production accounts and left angry at 15:00, with his console open at home. HR wants confirmation by 16:00 that every way back in is closed.',
    setup: { con: { base: 'def' } }, sol: { con: { base: 'rec' } }, reqs: ['He cannot sign in', 'His open sessions stop working', 'Access keys he made are deleted'],
    hint: 'User: disable. Sessions: delete them, and add his user ID to the deny policy. Keys: delete his access keys.', learn: 'Disabling stops new sign-ins; it does not end role sessions already issued. The prepared deny policy does.',
    checks: [['conf', 'aws-leaver', 'disable', 'off', 'Disabled'], ['conf', 'aws-leaver', 'sess', 'true', 'Portal sessions deleted'], ['conf', 'aws-leaver', 'deny', 'true', 'Deny policy updated'], ['conf', 'aws-leaver', 'iam', 'true', 'Access keys deleted']] },
  { id: 'm-aws-leave-keys', track: 'aws', level: 'Advanced', go: ['identity'], con: 'aws-leaver', clouds: ['aws'], client: 'Investment manager, {where}', title: 'Every door, not just the front one',
    story: 'A leaver was disabled within minutes, but a month later someone enabled the account by mistake and he was an admin again. The new process must leave nothing behind.',
    setup: { con: { base: 'rec', set: { groups: 'keep', team: false, secrets: false, log: false } } }, sol: { con: { base: 'rec' } }, reqs: ['Out of every group', 'No elevation left open', 'Shared secrets rotated', 'Each step on the record'],
    hint: 'Groups and assignments: remove them, and revoke his TEAM requests. Keys and secrets: rotate and record.', learn: 'A disabled user still holds his groups. Remove them, so a mistake later brings nothing back.',
    checks: [['conf', 'aws-leaver', 'groups', 'remove', 'Out of every group'], ['conf', 'aws-leaver', 'team', 'true', 'No elevation open'], ['conf', 'aws-leaver', 'secrets', 'true', 'Secrets rotated'], ['conf', 'aws-leaver', 'log', 'true', 'Recorded']] },
  { id: 'm-aws-jit', track: 'aws', level: 'Intermediate', go: ['identity'], con: 'aws-jit', clouds: ['aws'], client: 'Insurance broker, {where}', title: 'Admin on production, only when needed',
    story: 'The auditors found AdministratorAccess assigned permanently on production. TEAM is installed: use it so only the on-call team can ask, for a short window, with a reason and a ticket.',
    setup: { con: { base: 'def' } }, sol: { con: { base: 'rec' } }, reqs: ['No permanent admin assignment', 'Only the on-call group may ask', 'Windows of eight hours or less', 'A reason and a ticket number'],
    hint: 'Eligibility policy: remove the standing assignment, pick the on-call group and a short maximum. Settings: both mandatory fields.', learn: 'IAM Identity Center has no built-in just-in-time switch: TEAM, or a partner solution, adds and removes the assignment for you.',
    checks: [['conf', 'aws-jit', 'standing', 'remove', 'No standing admin'], ['conf', 'aws-jit', 'who', 'grp', 'On-call group only'], ['conMax', 'aws-jit', 'max', 8, 'Eight hours at most'], ['conHas', 'aws-jit', 'mand', 'just', 'Justification required'], ['conHas', 'aws-jit', 'mand', 'ticket', 'Ticket required']] },
  { id: 'm-aws-jit-appr', track: 'aws', level: 'Advanced', go: ['identity'], con: 'aws-jit', clouds: ['aws'], client: 'Healthcare provider, {city2}', title: 'Elevation that ends when it says',
    story: 'Engineers ask for AdministratorAccess, approve each other, and keep working for hours after their window closes. Fix all three.',
    setup: { con: { base: 'rec', set: { ps: 'admin', approvers: 'oncall', sess: 12 } } }, sol: { con: { base: 'rec' } }, reqs: ['A narrow operator permission set', 'Leads approve', 'Credentials last two hours or less'],
    hint: 'Eligibility policy: ProdOperator. Approver policy: the leads. Settings: a short session duration.', learn: 'TEAM removes the assignment on time, but credentials already issued live for the permission set\'s session duration.',
    checks: [['conf', 'aws-jit', 'ps', 'ops', 'ProdOperator'], ['conf', 'aws-jit', 'appr', 'yes', 'Approval required'], ['conf', 'aws-jit', 'approvers', 'leads', 'Leads approve'], ['conMax', 'aws-jit', 'sess', 2, 'Short sessions']] },

  // ================= ACCESS =================
  { id: 'm-acc-az-guest', level: 'Basic', go: ['access'], acc: 'az', target: 'rgfin', clouds: ['az'], client: 'Law firm, {where}', title: 'The guest who could grant access',
    story: 'A partner auditor was made Owner of the Finance resource group "temporarily" in March. They still need to see the resources, nothing more.',
    setup: { b: ACC.az.start }, sol: { b: AZ_CLEAN.concat([B('fin', 'contrib', 'st'), B('dev', 'contrib', 'prod'), B('guest', 'reader', 'rgfin')]) },
    reqs: ['The guest cannot grant access or change anything', 'The guest can still see the resource group', 'No serious risks in Azure'],
    hint: 'Remove the guest\'s Owner chip on the resource group and add Reader at the same scope.', learn: 'Owner includes granting access. A guest with Owner can invite anyone.',
    checks: [['can', 'az', 'guest', 'grant', 'rgfin', false, 'Guest cannot grant access'], ['can', 'az', 'guest', 'write', 'rgfin', false, 'Guest cannot change resources'], ['can', 'az', 'guest', 'read', 'rgfin', true, 'Guest can still see them'], ['accRisk', 'az', 'bad', 'No serious risks']] },
  { id: 'm-acc-az-data', level: 'Intermediate', go: ['access'], acc: 'az', target: 'st', clouds: ['az'], client: 'Accountancy firm, {city2}', title: 'Read the files, not the keys',
    story: 'Finance-Analysts were given Contributor on the storage account "so they can open the contracts". Security points out that means they can change settings and read everything through the keys.',
    setup: { b: AZ_CLEAN.concat([B('fin', 'contrib', 'st')]) }, sol: { b: AZ_CLEAN.concat([B('fin', 'sbdr', 'st')]), set: { sharedKey: false } },
    reqs: ['Analysts can read the files', 'They cannot list keys or change the account', 'Keys stop working for everyone'],
    hint: 'Swap Contributor for Storage Blob Data Reader, and untick key access.', learn: 'Management roles act on the resource; data roles act on the files. Turning off Shared Key closes the back door for good.',
    checks: [['can', 'az', 'fin', 'dread', 'st', true, 'Analysts can read files'], ['can', 'az', 'fin', 'keys', 'st', false, 'Analysts cannot list keys'], ['can', 'az', 'fin', 'write', 'st', false, 'Analysts cannot change the account'], ['accSet', 'az', 'sharedKey', false, 'Key access disabled']] },
  { id: 'm-acc-az-lock', level: 'Basic', go: ['access'], acc: 'az', target: 'rgfin', clouds: ['az'], client: 'Housing association, {city2}', title: 'Even Owners slip',
    story: 'In the old tenant a platform engineer deleted the wrong resource group at 17:55 on a Friday. The engineers need to keep their Owner role, but nobody should be able to delete the Finance group in one click.',
    setup: { b: AZ_CLEAN }, sol: { b: AZ_CLEAN, set: { lock: true } }, reqs: ['The platform team cannot delete the Finance resource group', 'They can still see and manage it'],
    hint: 'This is a guardrail, not a role.', learn: 'Locks apply to everyone. Removing one is a deliberate, logged act.',
    checks: [['can', 'az', 'platform', 'delete', 'rgfin', false, 'Delete blocked'], ['can', 'az', 'platform', 'write', 'rgfin', true, 'Platform can still manage it'], ['accSet', 'az', 'lock', true, 'Lock in place']] },
  { id: 'm-acc-az-dev', level: 'Intermediate', go: ['access'], acc: 'az', target: 'rgfin', clouds: ['az'], client: 'Online retailer, {where}', title: 'Developers out of production',
    story: 'Web-Developers have Contributor on the whole production subscription, from a launch weekend two years ago. They should build freely in sub-dev and not touch production.',
    setup: { b: AZ_CLEAN.concat([B('dev', 'contrib', 'prod')]) }, sol: { b: AZ_CLEAN.concat([B('dev', 'contrib', 'dev')]) }, reqs: ['Developers cannot change the Finance resources', 'Developers can build in rg-web-dev'],
    hint: 'Remove the assignment on sub-prod and add Contributor on sub-dev.', learn: 'Assign at the narrowest scope that does the job: subscription-wide roles reach every group in it, now and later.',
    checks: [['can', 'az', 'dev', 'write', 'rgfin', false, 'No changes in production'], ['can', 'az', 'dev', 'write', 'rgweb', true, 'Can build in rg-web-dev'], ['accRisk', 'az', 'any', 'No risks at all in Azure']] },
  { id: 'm-acc-gcp-basic', level: 'Basic', go: ['access'], acc: 'gcp', target: 'pfin', clouds: ['gcp'], client: 'Fintech start-up, {where}', title: 'Goodbye, Editor',
    story: 'Web developers were given Editor on the Finance project during the migration. The migration finished in spring.',
    setup: { b: ACC.gcp.start }, sol: { b: ACC.gcp.start.filter(x => !(x.w === 'dev' && x.r === 'editor')) }, reqs: ['Developers cannot change the Finance project', 'Developers cannot read the contracts', 'No serious risks in Google Cloud'],
    hint: 'Remove the Editor chip for group:web-developers on the project.', learn: 'Basic roles grant thousands of permissions across every service. Use predefined roles, and remove access when the job is done.',
    checks: [['can', 'gcp', 'dev', 'write', 'pfin', false, 'No changes'], ['can', 'gcp', 'dev', 'dread', 'bkt', false, 'No reading contracts'], ['accNo', 'gcp', 'dev', 'editor', 'Editor binding removed'], ['accRisk', 'gcp', 'bad', 'No serious risks']] },
  { id: 'm-acc-gcp-viewer', level: 'Intermediate', go: ['access'], acc: 'gcp', target: 'bkt', clouds: ['gcp'], client: 'Pharmaceutical lab, {where}', title: 'The dashboard viewers can read contracts',
    story: 'Web developers were given Viewer on the Finance project to watch its dashboards. Audit found they can download every contract in the bucket. Keep the dashboards, lose the downloads.',
    setup: { b: GCP_CLEAN.concat([B('dev', 'viewer', 'pfin')]) }, sol: { b: GCP_CLEAN.concat([B('dev', 'viewer', 'pfin')]), set: { conv: false } }, reqs: ['Developers can still see the project', 'Developers cannot read the bucket', 'Finance still can'],
    hint: 'Click the developers\' Read files cell on the bucket to see why. Then change the bucket guardrail, not their role.', learn: 'Convenience values give project Viewers legacy read access to objects in new buckets.',
    checks: [['can', 'gcp', 'dev', 'read', 'pfin', true, 'Developers see the project'], ['can', 'gcp', 'dev', 'dread', 'bkt', false, 'Developers cannot read files'], ['can', 'gcp', 'fin', 'dread', 'bkt', true, 'Finance can read files']] },
  { id: 'm-acc-gcp-keys', level: 'Advanced', go: ['access'], acc: 'gcp', target: 'pfin', clouds: ['gcp'], client: 'Fintech start-up, {where}', title: 'No more key files, for anyone',
    story: 'After the leaked key, the CISO wants service account keys impossible to create, including for the platform team, and no basic roles outside it.',
    setup: { b: ACC.gcp.start, set: { keyPolicy: false } }, sol: { b: ACC.gcp.start.filter(x => !(x.w === 'dev' && x.r === 'editor')), set: { keyPolicy: true } }, reqs: ['Nobody can create service account keys', 'Developers have no basic role on Finance', 'No serious risks'],
    hint: 'An organisation policy is the only thing that stops the platform team too.', learn: 'Roles decide who may act; organisation policies decide what may be configured at all.',
    checks: [['can', 'gcp', 'platform', 'sakey', 'pfin', false, 'Platform cannot create keys'], ['can', 'gcp', 'dev', 'sakey', 'pfin', false, 'Developers cannot create keys'], ['accSet', 'gcp', 'keyPolicy', true, 'Key creation policy enforced'], ['accRisk', 'gcp', 'bad', 'No serious risks']] },
  { id: 'm-acc-gcp-deny', level: 'Advanced', go: ['access'], acc: 'gcp', target: 'pfin', clouds: ['gcp'], client: 'Retail chain, {where}', title: 'Edit, but never delete',
    story: 'During the data migration the developers need Editor on the Finance project for another month. The finance director will allow it only if nobody but the platform team can delete anything there.',
    setup: { b: ACC.gcp.start }, sol: { b: ACC.gcp.start, set: { deny: true } }, reqs: ['Developers can still change the project', 'Developers cannot delete it', 'The platform team still can'],
    hint: 'A deny policy overrides any allow, without touching the roles.', learn: 'IAM deny policies sit above allow policies: a temporary broad role can be made safer without editing it.',
    checks: [['can', 'gcp', 'dev', 'write', 'pfin', true, 'Developers can still edit'], ['can', 'gcp', 'dev', 'delete', 'pfin', false, 'Developers cannot delete'], ['can', 'gcp', 'platform', 'delete', 'pfin', true, 'Platform can delete']] },
  { id: 'm-acc-aws-admin', level: 'Basic', go: ['access'], acc: 'aws', target: 'aprod', clouds: ['aws'], client: 'Software company, {city2}', title: 'Developers are not admins in production',
    story: 'AWS-Developers have AdministratorAccess in both accounts. They should build freely in web-dev, but without managing IAM, and stay out of finance-archive-prod.',
    setup: { b: AWS_CLEAN.concat([B('dev', 'admin', 'adev'), B('dev', 'admin', 'aprod')]) }, sol: { b: AWS_CLEAN.concat([B('dev', 'power', 'adev')]) }, reqs: ['No changes in production', 'Full building rights in web-dev', 'No IAM management anywhere'],
    hint: 'PowerUserAccess is everything except managing IAM and Organizations.', learn: 'Permission sets are assigned per account. The same person can be powerful in dev and read-only, or absent, in prod.',
    checks: [['can', 'aws', 'dev', 'write', 'aprod', false, 'No changes in prod'], ['can', 'aws', 'dev', 'write', 'adev', true, 'Can build in dev'], ['can', 'aws', 'dev', 'grant', 'adev', false, 'No IAM management in dev']] },
  { id: 'm-acc-aws-auditors', level: 'Intermediate', go: ['access'], acc: 'aws', target: 's3', clouds: ['aws'], client: 'Insurance broker, {where}', title: 'Auditors see settings, not data',
    story: 'External auditors need to review how production is configured. They were given ReadOnlyAccess, which the DPO has just realised lets them download customer files.',
    setup: { b: AWS_CLEAN.concat([B('guest', 'ro', 'aprod')]) }, sol: { b: AWS_CLEAN.concat([B('guest', 'view', 'aprod')]) }, reqs: ['Auditors can review the account', 'Auditors cannot read objects'],
    hint: 'One job-function policy views settings without the data.', learn: 'ReadOnlyAccess includes s3:Get*, which reads object data. ViewOnlyAccess shows resources and metadata only.',
    checks: [['can', 'aws', 'guest', 'read', 'aprod', true, 'Auditors can review'], ['can', 'aws', 'guest', 'dread', 's3', false, 'Auditors cannot read files'], ['accRisk', 'aws', 'bad', 'No serious risks']] },
  { id: 'm-acc-aws-guard', level: 'Advanced', go: ['access'], acc: 'aws', target: 's3', clouds: ['aws'], client: 'Healthcare provider, {where}', title: 'Guardrails that beat administrators',
    story: 'After a near miss, the CISO wants three things no permission set can override: no IAM users or keys created in member accounts, the archive bucket deletable only by the platform team, and no way to make it public. Someone has already attached a public bucket policy.',
    setup: { b: AWS_CLEAN.concat([B('dev', 'admin', 'aprod'), B('anyone', 'pub', 's3')]), set: { scp: false, bpDeny: false, bpa: false } }, sol: { b: AWS_CLEAN.concat([B('dev', 'admin', 'aprod')]), set: { scp: true, bpDeny: true, bpa: true } },
    reqs: ['Even administrators cannot create IAM users or keys', 'Only the platform team can delete the bucket', 'Nobody on the internet can read it'],
    hint: 'Explicit denies (an SCP and the bucket policy) beat any allow; Block Public Access beats a public policy. Remove the public policy too.', learn: 'Evaluation order: explicit deny wins, then SCPs must allow, then an identity or resource policy must allow.',
    checks: [['can', 'aws', 'platform', 'grant', 'aprod', false, 'IAM creation blocked for everyone'], ['can', 'aws', 'dev', 'delete', 's3', false, 'Developers cannot delete the bucket'], ['can', 'aws', 'platform', 'delete', 's3', true, 'Platform can'], ['can', 'aws', 'anyone', 'dread', 's3', false, 'Not public'], ['accNo', 'aws', 'anyone', 'pub', 'Public policy removed']] },

  // ================= CLI LAB =================
  { id: 'm-cli-az-basics', level: 'Basic', go: ['cli'], cli: ['az1', 'az2'], clouds: ['az'], client: 'Accountancy practice, {where}', title: 'Your first az commands',
    story: 'The partner wants the new resource group created the same way every time, so it can go in a script. Start by getting the context right.', reqs: ['Production selected', 'The tagged resource group created'],
    hint: 'CLI lab, Azure track: the first two tasks.', checks: [['cli', 'az1', 'az account set'], ['cli', 'az2', 'az group create with tags']] },
  { id: 'm-cli-az-secure', level: 'Intermediate', go: ['cli'], cli: ['az3', 'az8'], clouds: ['az'], client: 'Logistics firm, {city2}', title: 'A secure storage account in two commands',
    story: 'The team wants the secure storage settings as code, not clicks: create the account, then switch on recovery.', reqs: ['Account created with the security flags', 'Soft delete and versioning on'],
    hint: 'Tasks "Create a secure storage account" and "Make deletes recoverable".', checks: [['cli', 'az3', 'Secure storage account created'], ['cli', 'az8', 'Soft delete and versioning']] },
  { id: 'm-cli-az-access', level: 'Intermediate', go: ['cli'], cli: ['az6', 'az5'], clouds: ['az'], client: 'Finance team, {where}', title: 'Why can Priya not open the contracts?',
    story: 'Priya can see the storage account but every file says "you do not have permission". Find out why from the command line, then fix it for her whole team.', reqs: ['Her role assignments listed', 'Finance-Analysts given the data role at the right scope'],
    hint: 'Tasks "Check who has access" and "Let Finance read the files".', checks: [['cli', 'az6', 'Assignments listed'], ['cli', 'az5', 'Data role granted']] },
  { id: 'm-cli-az-share', level: 'Advanced', go: ['cli'], cli: ['az4', 'az9'], clouds: ['az'], client: 'Dental group, {where}', title: 'Public link, the safe way',
    story: 'An old account still allows anonymous access "because the auditor needs a file". Close it, then give the auditor a link that expires, signed with your Entra ID.', reqs: ['Anonymous access off', 'A three-day user delegation SAS'],
    hint: 'Tasks "Close anonymous access" and "Share one file safely for three days".', checks: [['cli', 'az4', 'Anonymous access closed'], ['cli', 'az9', 'User delegation SAS created']] },
  { id: 'm-cli-gcp-build', level: 'Intermediate', go: ['cli'], cli: ['g2', 'g1', 'g6'], clouds: ['gcp'], client: 'Fintech start-up, {where}', title: 'A protected project from the command line',
    story: 'The platform lead wants the Finance project built with gcloud so it can go in the runbook: created in the right folder with labels, selected, and protected from deletion.', reqs: ['Project created in the Finance folder', 'Set as the default project', 'A lien in place'],
    hint: 'Google Cloud tasks: create the project, point gcloud at it, then the lien.', checks: [['cli', 'g2', 'Project created'], ['cli', 'g1', 'Default project set'], ['cli', 'g6', 'Lien created']] },
  { id: 'm-cli-gcp-bucket', level: 'Basic', go: ['cli'], cli: ['g4', 'g7'], clouds: ['gcp'], client: 'Recruitment firm, {city2}', title: 'Finance can read, nothing is lost',
    story: 'The bucket exists. Finance needs read access, and the directors want overwritten files to be recoverable.', reqs: ['Finance granted object read', 'Versioning on'],
    hint: 'Tasks "Let Finance read the bucket" and "Keep old versions".', checks: [['cli', 'g4', 'Read access granted'], ['cli', 'g7', 'Versioning on']] },
  { id: 'm-cli-aws-bucket', level: 'Basic', go: ['cli'], cli: ['a2', 'a3', 'a5'], clouds: ['aws'], client: 'Translation agency, {where}', title: 'Check first, then build',
    story: 'Last month someone created a bucket in the wrong account. This time: confirm who you are, create the bucket in {awr}, and turn on versioning.', reqs: ['Identity confirmed', 'Bucket created in {awr}', 'Versioning on'],
    hint: 'AWS tasks: Check who you are, Create the bucket, Keep every version.', checks: [['cli', 'a2', 'Identity confirmed'], ['cli', 'a3', 'Bucket in the right region'], ['cli', 'a5', 'Versioning on']] },
  { id: 'm-cli-aws-incident', level: 'Advanced', go: ['cli'], cli: ['a9', 'a6', 'a8'], clouds: ['aws'], client: 'Payroll bureau, {city2}', title: 'After the incident',
    story: 'A bucket of exports vanished yesterday. Find who deleted it, make sure the archive is encrypted with security\'s own key, and send the auditor the one file they need without making anything public.', reqs: ['The DeleteBucket event found', 'SSE-KMS default encryption', 'A three-day presigned URL'],
    hint: 'AWS tasks: Find who deleted a bucket, Encrypt with your own KMS key, Share one file.', checks: [['cli', 'a9', 'DeleteBucket found'], ['cli', 'a6', 'SSE-KMS set'], ['cli', 'a8', 'Presigned URL created']] }
];
