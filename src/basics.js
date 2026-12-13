// ---- basics.js ----
// Twelve plain-English steps for people moving into infrastructure, each written for the cloud of the track, with something to try.
const CF_ROWS = {
  az: ['Tenant root group', 'Management groups', 'Subscriptions', 'Resource groups', 'Resources: storage, servers'],
  gcp: ['Organisation', 'Folders', 'Projects', 'Labels (no extra level)', 'Resources: buckets, servers'],
  aws: ['Organisation root', 'Organisational units', 'Accounts', 'Tags (no extra level)', 'Resources: S3, EC2']
};
const CF_ID = { az: 'Microsoft Entra ID: your directory', gcp: 'Cloud Identity: your domain', aws: 'IAM Identity Center: your directory' };
// The hierarchy of one cloud, with the directory that signs people in at the top. hl highlights a level and everything below it.
function cloudFigure(mode, hl, c) {
  c = c || T0(); const W = 360, x = 60, w = 240, ys = [112, 158, 204, 250, 296];
  const box = (bx, y, bw, h, cls, txt, extra) => `<rect x="${bx}" y="${y}" width="${bw}" height="${h}" rx="8" class="${cls}"/><text x="${bx + bw / 2}" y="${y + h / 2 + 4}" text-anchor="middle" class="${extra || ''}">${esc(txt)}</text>`;
  let s = `<svg viewBox="0 0 ${W} 380" role="img" aria-label="${esc(CLOUDS[c].long + ': ' + CF_ID[c] + ' signs people in. Below it: ' + CF_ROWS[c].join(', ') + '. Policies and access flow downwards.')}">`;
  s += box(x - 20, 8, w + 40, 38, 'cf-id', CF_ID[c], 't onb');
  s += `<path d="M${W / 2} 46 V63" class="cf-ar" marker-end="url(#cfa)"/>`;
  s += box(x, 68, w, 32, 'cf-hd ' + c, CLOUDS[c].long, 't onb');
  CF_ROWS[c].forEach((r, i) => { const on = hl != null && i >= hl; const dim = /no extra level/.test(r); s += `<path d="M${W / 2} ${ys[i] - 10} v8" class="cf-ln"/>`; s += box(x, ys[i], w, 36, 'cf-box' + (on ? ' on' : '') + (dim ? ' dim' : ''), r, dim ? 's' : ''); });
  s += `<text x="${W / 2}" y="364" text-anchor="middle" class="s">${hl != null ? 'Set at the highlighted level, it reaches every level below.' : 'Policies and access flow downwards, from the top.'}</text>`;
  s += `<defs><marker id="cfa" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L8 4 L0 8 z" class="cf-ah"/></marker></defs></svg>`;
  return `<figure class="cfig${mode ? ' cf-' + mode : ''}">${s}<figcaption class="small muted">${esc(CLOUDS[c].name)}: one directory signs people in, and access flows down the hierarchy.</figcaption></figure>`;
}
const opt = (list, v) => list.map(o => `<option value="${o[0]}" ${String(v) === String(o[0]) ? 'selected' : ''}>${esc(loc(o[1]))}</option>`).join('');
const BX = [
  { t: 'What a cloud admin does', w: 'shared',
    lede: { az: 'An Azure administrator builds the places workloads live, keeps the data in them safe, decides who gets in, and keeps the bill and the risks in check. If you have done service desk work, you already know half of it: users, groups, permissions and tickets.',
      gcp: 'A Google Cloud administrator builds the places workloads live, keeps the data in them safe, decides who gets in, and keeps the bill and the risks in check. If you have done service desk work, you already know half of it: users, groups, permissions and tickets.',
      aws: 'An AWS administrator builds the places workloads live, keeps the data in them safe, decides who gets in, and keeps the bill and the risks in check. If you have done service desk work, you already know half of it: users, groups, permissions and tickets.' },
    like: 'Moving from support to infrastructure is like going from fixing people\'s keys to deciding which doors the building has.',
    points: { az: ['Microsoft runs the hardware; you run identities, access, data and configuration.', 'The more managed the service, the more Microsoft does, but identity and data are always yours.', 'Your main tools: the Azure portal, the Azure CLI or PowerShell, and Azure Policy.'],
      gcp: ['Google runs the hardware; you run identities, access, data and configuration.', 'The more managed the service, the more Google does, but identity and data are always yours.', 'Your main tools: the Google Cloud console, the gcloud CLI, the Google Admin console for people, and organisation policies.'],
      aws: ['AWS runs the hardware; you run identities, access, data and configuration.', 'The more managed the service, the more AWS does, but identity and data are always yours.', 'Your main tools: the AWS Management Console, the AWS CLI, IAM Identity Center for people, and service control policies.'] } },
  { t: 'Regions and zones', w: 'zones',
    lede: { az: 'A region is a place on the map, such as {azrN}. Inside it, availability zones are separate datacentres with their own power and cooling. Where you put data, and how many copies, decides what failures it survives.',
      gcp: 'A region is a place on the map, such as {gcrN} ({gcr}). Inside it, zones such as {gcz} are separate failure domains. Where you put data, and how many copies, decides what failures it survives.',
      aws: 'A Region is a place on the map, such as {awrN} ({awr}). Inside it, Availability Zones are separate datacentres with their own power and networking. Where you put data, and how many copies, decides what failures it survives.' },
    like: 'Spare keys: one in your pocket (one datacentre), one at a neighbour\'s (another zone), one with family in another city (another region).',
    points: { az: ['Zone-redundant storage (ZRS) survives a datacentre failure with no data loss.', 'Geo-redundant storage adds copies in a second region, {azr2N}, usually a little behind.', 'Laws and contracts can limit which regions you may use: check before you build.'],
      gcp: ['A regional bucket keeps its data across zones in that region.', 'Dual-region and multi-region buckets add copies in another region, which may not be in the same country.', 'Laws and contracts can limit which regions you may use: check before you build.'],
      aws: ['S3 Standard spreads data across at least three Availability Zones.', 'Cross-Region Replication copies objects to another Region, such as {awr2N}, a little behind the original.', 'Laws and contracts can limit which Regions you may use: check before you build.'] } },
  { t: 'The hierarchy', w: 'tree',
    lede: { az: 'Azure organises everything in a tree: the tenant root group, management groups, subscriptions and resource groups. Policies and access set at one level apply to everything below it, so where you create something matters as much as how.',
      gcp: 'Google Cloud organises everything in a tree: the organisation, folders and projects. Policies and access set at one level apply to everything below it, so where you create something matters as much as how.',
      aws: 'AWS organises accounts in a tree: the organisation root, organisational units and accounts. Policies set at one level apply to every account below it, so where you put an account matters as much as how you build it.' },
    like: 'Floors, offices and desks: a fire rule for the whole building applies to every office, and a key to a floor opens every office on it.',
    points: { az: ['Management groups organise subscriptions, up to six levels deep.', 'A subscription is a billing and access boundary: keep production in its own.', 'A resource group holds resources that share a lifecycle.'],
      gcp: ['Folders organise projects by team or environment, and can nest.', 'A project is the boundary for billing, APIs and access: keep production in its own.', 'There is no level inside a project: labels do that job.'],
      aws: ['OUs organise accounts, and can nest.', 'The account is the strongest boundary in AWS: keep production in its own accounts.', 'There is no level inside an account: tags do that job.'] } },
  { t: 'Naming and tagging', w: 'names',
    lede: { az: 'Some names in Azure are permanent, and some are global and public, such as storage account and Key Vault names. Tags are how cost reports and automation know what something is and who pays.',
      gcp: 'Many names in Google Cloud are permanent, and some are global and public: project IDs and bucket names. Labels are how billing reports and automation know what something is and who pays.',
      aws: 'Some names in AWS are global and public, such as S3 bucket names. Tags are how Cost Explorer and automation know what something is and who pays.' },
    like: 'Labelling boxes before you move house: you can do it later, but you will not.',
    points: { az: ['Use a standard: type, workload, environment and region, as in rg-finance-archive-prod-{azr}.', 'Never put secrets or personal data in names.', 'Tags are not inherited in Azure unless a policy copies them down.'],
      gcp: ['Use a standard: workload, environment and country, as in fin-archive-prod-{short}.', 'Never put secrets or personal data in names.', 'Label keys and values must be lowercase.'],
      aws: ['Use a standard, and add the account number and Region to bucket names to keep them unique.', 'Never put secrets or personal data in names.', 'Tags are case sensitive: CostCentre and costcentre are two different tags.'] } },
  { t: 'Identities: people, groups and workloads', w: 'who',
    lede: { az: 'Every request in Azure comes from an identity in Microsoft Entra ID. People sign in with MFA; workloads get managed identities, with no passwords to leak.',
      gcp: 'Every request in Google Cloud comes from a principal. People have Cloud Identity accounts on your domain, with 2-Step Verification; workloads get service accounts, with no keys to leak.',
      aws: 'Every request in AWS comes from a principal. People sign in through IAM Identity Center with MFA; workloads use IAM roles, with no access keys to leak.' },
    like: 'Staff badges from one security desk, team badges for whole departments, and separate badges for the robots that work nights.',
    points: { az: ['Grant groups, not individuals.', 'Workloads: managed identities, never keys in code.', 'MFA for everyone, and two break-glass accounts for emergencies.'],
      gcp: ['Grant Google groups, not individuals.', 'Workloads: attached service accounts or Workload Identity Federation, never key files.', '2-Step Verification for everyone, and a few super admins kept for emergencies.'],
      aws: ['Grant groups, not individuals.', 'Workloads: IAM roles, never access keys in code.', 'MFA for everyone, root locked away, and an emergency way in that is tested.'] } },
  { t: 'Roles and scopes', w: 'scope',
    lede: { az: 'Access in Azure is always three things: who, which role, and at what scope. The higher the scope, the more it reaches, including things created later.',
      gcp: 'Access in Google Cloud is always three things: who, which role, and on what resource. The higher up the hierarchy, the more it reaches, including projects created later.',
      aws: 'Access in AWS is a permission set on an account, plus policies that name resources. The more accounts and resources it covers, the more it reaches.' },
    like: 'A key (the role) that works on one door, one floor or the whole building (the scope).',
    points: { az: ['Start narrow: the resource or resource group, not the subscription.', 'Owner is for a few platform admins, and better still through PIM.', 'Review and remove access that is no longer needed.'],
      gcp: ['Start narrow: the bucket or project, not the folder or organisation.', 'Owner and Editor are for almost nobody: use predefined roles.', 'Review and remove access that is no longer needed: IAM Recommender helps.'],
      aws: ['Start narrow: one account, and policies that name the resources.', 'AdministratorAccess is for a few platform admins, and better still just in time.', 'Review and remove access that is no longer needed: IAM Access Analyzer helps.'] } },
  { t: 'Managing it versus reading it', w: 'plane',
    lede: { az: 'Managing a storage account (settings, networking, keys) is a different job from reading the files in it. Azure keeps these in separate roles, and an account key can quietly bridge the two.',
      gcp: 'Managing a VM is a different job from reading the data it can reach. Anyone who can act as a VM\'s service account can use everything that service account can, which quietly bridges the two.',
      aws: 'Managing a bucket is a different job from reading the files in it. With SSE-KMS, reading also needs the key, so the key policy can keep admins out of the data.' },
    like: 'The building manager can change the locks without being allowed to read the post. Unless the master key is hanging on the wall.',
    points: { az: ['Management roles: Owner, Contributor, Reader.', 'Data roles: Storage Blob Data Reader, Contributor, Owner.', 'Turn off account keys so management roles cannot read data through them.'],
      gcp: ['Compute Instance Admin manages VMs; Storage Object Viewer reads objects.', 'Service Account User lets someone act as the service account, and use all its access.', 'Grant Service Account User on one service account, to the few who need it.'],
      aws: ['Bucket admins manage settings and policies; readers need s3:GetObject.', 'With SSE-KMS, GetObject also needs kms:Decrypt on the key.', 'A key policy that names only the readers keeps everyone else out of the data, admins included.'] } },
  { t: 'Kinds of storage', w: 'stype',
    lede: { az: 'Three kinds cover almost everything: Blob Storage for files and archives, Azure Files for shared drives, and managed disks for servers.',
      gcp: 'Three kinds cover almost everything: Cloud Storage for files and archives, Filestore for shared drives, and Persistent Disk or Hyperdisk for servers.',
      aws: 'Three kinds cover almost everything: S3 for files and archives, EFS or FSx for shared drives, and EBS volumes for servers.' },
    like: 'A warehouse of labelled boxes (object), a shared filing cabinet (file share), and the drawer in your own desk (disk).',
    points: { az: ['Blob Storage has access tiers: Hot, Cool, Cold and Archive.', 'Azure Files shares map as drives, over SMB or NFS.', 'Managed disks come in Standard HDD, Standard SSD, Premium SSD and Ultra Disk.'],
      gcp: ['Cloud Storage has classes: Standard, Nearline, Coldline and Archive, or Autoclass to pick for you.', 'Filestore shares mount over NFS.', 'Persistent Disk and Hyperdisk attach to VMs, zonal or regional.'],
      aws: ['S3 has storage classes from Standard to Glacier Deep Archive, or Intelligent-Tiering to pick for you.', 'EFS shares mount over NFS; FSx for Windows File Server serves SMB.', 'EBS volumes attach to EC2 instances in one Availability Zone.'] } },
  { t: 'The five locks on storage', w: 'locks',
    lede: { az: 'Most cloud data leaks are a setting, not a hacker. Five locks for an Azure storage account: no anonymous access, identity instead of keys, network limits, encryption you control when needed, and a way to undo mistakes.',
      gcp: 'Most cloud data leaks are a setting, not a hacker. Five locks for a Cloud Storage bucket: public access prevention, IAM only, a network perimeter, encryption you control when needed, and a way to undo mistakes.',
      aws: 'Most cloud data leaks are a setting, not a hacker. Five locks for an S3 bucket: Block Public Access, policies instead of ACLs, a network condition, a key you control, and a way to undo mistakes.' },
    like: 'Shutting the window, using badges instead of a key under the mat, a door only from inside, a safe, and photocopies.',
    points: { az: ['Turn each lock on in the widget and watch who can still reach the data.', 'A user delegation SAS shares one file without opening the account.', 'Soft delete and versioning are your undo button.'],
      gcp: ['Turn each lock on in the widget and watch who can still reach the data.', 'A signed URL shares one file without opening the bucket.', 'Soft delete and versioning are your undo button.'],
      aws: ['Turn each lock on in the widget and watch who can still reach the data.', 'A presigned URL shares one file without opening the bucket.', 'Versioning is your undo button.'] } },
  { t: 'Signing in, and admin on demand', w: 'signin',
    lede: { az: 'People sign in to Azure with Microsoft Entra ID: a password or passkey, MFA and Conditional Access. Admin rights are switched on only when needed, with Privileged Identity Management.',
      gcp: 'People sign in to Google Cloud with their Google account on your domain: a password, then 2-Step Verification. Admin rights are granted only when needed, with Privileged Access Manager.',
      aws: 'People sign in to the AWS access portal through IAM Identity Center: a password, then MFA. Admin rights are assigned only when needed, through temporary elevated access.' },
    like: 'A staff badge and a signing-out book: the badge gets you into the building; for the vault you sign the book, a supervisor nods, and the key comes back by five.',
    points: { az: ['MFA for every person, and phishing-resistant methods such as passkeys for admins.', 'Eligible roles in PIM, activated with a reason, for a few hours.', 'Sessions and tokens can be revoked when someone leaves.'],
      gcp: ['2-Step Verification enforced for every person, with security keys for admins.', 'Privileged Access Manager grants roles for a few hours, with a reason and an approver.', 'Suspending an account signs it out everywhere.'],
      aws: ['MFA for every person, with passkeys or security keys for admins.', 'Temporary elevated access adds an admin assignment for a few hours, then removes it.', 'Role sessions last for the permission set\'s session duration: keep it short for admins.'] } },
  { t: 'Guardrails', w: 'guard',
    lede: { az: 'Guardrails are rules no role can break: Azure Policy, resource locks and budgets. They catch the mistakes access control cannot.',
      gcp: 'Guardrails are rules no role can break: organisation policies, liens and budgets. They catch the mistakes access control cannot.',
      aws: 'Guardrails are rules no role can break: service control policies, Block Public Access and budgets. They catch the mistakes access control cannot.' },
    like: 'The fire code: it applies to every tenant in the building, whatever their lease says.',
    points: { az: ['Keep data in the right country with Allowed locations.', 'Deny public storage across every subscription.', 'Budgets alert you; they do not stop spending.'],
      gcp: ['Keep data in the right country with resource locations.', 'Block public buckets and service account keys across the organisation.', 'Budgets alert you; they do not stop spending.'],
      aws: ['Keep work in the right country with a Region SCP.', 'Block public buckets and IAM user keys across the organisation.', 'Budgets alert you; by default they do not stop spending.'] } },
  { t: 'The admin\'s week', w: 'rhythm',
    lede: { az: 'Day to day, the job is requests done safely and checks done on time. The Day to day tab has Azure runbooks for the common ones; this is the rhythm around them.',
      gcp: 'Day to day, the job is requests done safely and checks done on time. The Day to day tab has Google Cloud runbooks for the common ones; this is the rhythm around them.',
      aws: 'Day to day, the job is requests done safely and checks done on time. The Day to day tab has AWS runbooks for the common ones; this is the rhythm around them.' },
    like: 'A pilot\'s checklist: not because they forget how to fly, but because the day they skip it is the day it matters.',
    points: ['Daily: the queue and the alerts.', 'Weekly: exposure, costs, old keys.', 'Monthly and quarterly: restores, expiries and access reviews.'] }
];
// Data for the widgets, one set per cloud.
const BXD = {
  paas: { az: 'A storage account (PaaS)', gcp: 'A Cloud Storage bucket (PaaS)', aws: 'An S3 bucket (PaaS)' },
  saas: { az: 'Microsoft 365 (SaaS)', gcp: 'Google Workspace (SaaS)', aws: 'Amazon WorkMail (SaaS)' },
  tree: { az: ['the tenant root group', 'a management group', 'a subscription', 'a resource group', 'one resource'], gcp: ['the organisation', 'a folder', 'a project', null, 'one resource'], aws: ['the organisation root', 'an organisational unit', 'an account', null, 'one resource'] },
  names: { az: [['azStorage', 'Storage account'], ['azRg', 'Resource group'], ['azKv', 'Key Vault']], gcp: [['gcpProject', 'Project ID'], ['gcsBucket', 'Cloud Storage bucket'], ['label', 'Label key']], aws: [['s3Bucket', 'S3 bucket'], ['awsTag', 'Tag key']] },
  nameTry: { az: 'Try: stfinarchprod01, kv-finance-prod-01, rg-finance-archive-prod-{azr}.', gcp: 'Try: fin-archive-prod-{short}, contoso-fin-archive-prod-{short}, CostCentre.', aws: 'Try: contoso-fin-archive-111122223333-{awr}, Finance_Archive, aws:owner.' },
  who: { az: { analyst: 'A user in Entra ID, added to the Finance groups', team: 'One Entra security group, given the role once', script: 'A managed identity on the server', partner: 'A guest user (B2B), with access that is reviewed and expires', glass: 'Two break-glass Global Administrators with FIDO2 keys in a safe' },
    gcp: { analyst: 'A Cloud Identity user, added to the Finance groups', team: 'One Google group, such as gcp-finance-readers@{dom}', script: 'A service account attached to the server', partner: 'Their own Google account, with a role whose IAM condition ends on a date', glass: 'A super admin account with a security key, kept for emergencies' },
    aws: { analyst: 'A user in the IAM Identity Center directory, added to the Finance group', team: 'One Identity Center group with a permission set on the account', script: 'An IAM role, attached to the server as an instance profile', partner: 'An Identity Center user with read-only access to one account, disabled when the audit ends', glass: 'A break-glass role or user with MFA, its credentials in a safe' } },
  scope: { az: { roles: [['owner', 'Owner', 'full control, can grant access'], ['contrib', 'Contributor', 'create, change, delete'], ['reader', 'Reader', 'see only']], scopes: ['Management group (everything)', 'Subscription: sub-prod', 'Resource group: rg-finance-archive-prod', 'Storage account: stfinarchprod01'],
      res: [['sub-prod (subscription)', [0, 1]], ['rg-finance-archive-prod (resource group)', [0, 1, 2]], ['stfinarchprod01 (storage account)', [0, 1, 2, 3]], ['rg-payroll-prod (another resource group)', [0, 1]], ['sub-dev (another subscription)', [0]]] },
    gcp: { roles: [['owner', 'Owner', 'full control, including access'], ['editor', 'Editor', 'create, change, delete'], ['viewer', 'Viewer', 'see only']], scopes: ['Organisation: contoso (everything)', 'Folder: Finance', 'Project: fin-archive-prod-{short}', 'Bucket: contoso-fin-archive-prod-{short}'],
      res: [['Finance (folder)', [0, 1]], ['fin-archive-prod-{short} (project)', [0, 1, 2]], ['contoso-fin-archive-prod-{short} (bucket)', [0, 1, 2, 3]], ['payroll-prod (another project in Finance)', [0, 1]], ['web-dev (a project in Engineering)', [0]]] },
    aws: { roles: [['admin', 'AdministratorAccess', 'full control, including IAM'], ['power', 'PowerUserAccess', 'everything except users and groups'], ['ro', 'ReadOnlyAccess', 'see only']], scopes: ['Every account in the organisation', 'The Prod OU\'s accounts', 'Account: finance-archive-prod', 'One bucket: a policy naming its ARN'],
      res: [['finance-archive-prod (account)', [0, 1, 2]], ['contoso-fin-archive (bucket in it)', [0, 1, 2, 3]], ['payroll-prod (another account in Prod)', [0, 1]], ['web-dev (an account in Dev)', [0]]] } },
  stype: { arch: { az: 'Blob Storage, Cool or Cold tier, with lifecycle rules', gcp: 'Cloud Storage with Autoclass, or Nearline', aws: 'S3 with Glacier Instant Retrieval for older files' }, share: { az: 'Azure Files', gcp: 'Filestore', aws: 'Amazon EFS, or FSx for Windows File Server' }, disk: { az: 'Managed disks (Premium SSD)', gcp: 'Persistent Disk or Hyperdisk', aws: 'Amazon EBS (gp3)' }, web: { az: 'Blob Storage behind Azure Front Door', gcp: 'Cloud Storage behind Cloud CDN', aws: 'S3 behind CloudFront' } },
  locks: { az: [['pub', 'No anonymous access'], ['keys', 'Identity only: account keys off'], ['net', 'Selected networks or a private endpoint'], ['cmk', 'Customer-managed key in Key Vault'], ['rec', 'Soft delete and versioning']],
    gcp: [['pub', 'Public access prevention'], ['keys', 'Uniform bucket-level access: IAM only'], ['net', 'VPC Service Controls perimeter'], ['cmk', 'Customer-managed key in Cloud KMS'], ['rec', 'Soft delete and object versioning']],
    aws: [['pub', 'Block Public Access, all four settings'], ['keys', 'Bucket owner enforced: no ACLs'], ['net', 'Bucket policy: only through your VPC endpoint'], ['cmk', 'SSE-KMS with a customer managed key'], ['rec', 'Versioning, and Object Lock for records']] },
  keyThreat: { az: 'Someone holding a leaked account key', gcp: 'Someone given access by an old object ACL', aws: 'Someone given access by an old object ACL' },
  signin: { az: [['Priya opens the Azure portal', 'It sends her to Microsoft Entra ID to sign in.'], ['Entra checks who she is', 'A password or passkey, then MFA.'], ['Conditional Access decides', 'Her device, location and sign-in risk are checked against your policies.'], ['Entra issues tokens', 'Short-lived tokens, renewed in the background while her session lasts.'], ['Azure checks her roles', 'Every request is checked against role assignments at its scope.'], ['Admin work: PIM first', 'For Owner on production she activates an eligible role in PIM, with MFA and a reason, for a few hours.']],
    gcp: [['Priya opens the Google Cloud console', 'It asks for her Google account: priya.shah@{dom}.'], ['Google checks who she is', 'Her password, then 2-Step Verification: a security key is best.'], ['Her session follows the rules for her unit', 'Her organisational unit decides how long a session lasts before she signs in again.'], ['The console calls Google Cloud APIs', 'Each call carries a short-lived access token.'], ['IAM checks her roles', 'Allow and deny policies on the resource, the project, the folders and the organisation.'], ['Admin work: ask for it', 'For roles beyond her everyday ones she requests a Privileged Access Manager grant with a reason, and an approver agrees.']],
    aws: [['Priya opens the AWS access portal', 'The company\'s start URL, such as https://d-9067abcd12.awsapps.com/start.'], ['Identity Center checks who she is', 'Her username and password, then MFA.'], ['She picks an account and a role', 'The portal lists each account and permission set assigned to her groups.'], ['AWS STS issues temporary credentials', 'They last for the permission set\'s session duration: 1 hour unless you change it, and 12 at most.'], ['IAM evaluates every request', 'Service control policies, her role\'s policies and the resource\'s own policy: one explicit deny wins.'], ['Admin work: ask for it', 'Admin on production is not assigned at all. She requests it for a few hours, and a lead approves.']] },
  guard: { az: ['Allowed locations policy on', 'RequestDisallowedByPolicy: the location is not allowed'], gcp: ['Resource locations organisation policy on', 'violates constraint constraints/gcp.resourceLocations'], aws: ['Region service control policy on', 'explicit deny in a service control policy'] }
};
const BXW = {
  shared: () => { const m = S.bx.model || 'iaas'; const L = [['Buildings, power, hardware', 'p', 'p', 'p', 'p'], ['Network and virtual machines', 'y', 'p', 'p', 'p'], ['Operating system and patching', 'y', 'y', 'p', 'p'], ['Service settings and networking', 'y', 'y', 'y', 'p'], ['Identities and access', 'y', 'y', 'y', 'y'], ['Your data', 'y', 'y', 'y', 'y']]; const ix = { onprem: 1, iaas: 2, paas: 3, saas: 4 }[m];
    return `<label class="f"><span>What are you running?</span><select data-bx="model">${opt([['onprem', 'Your own server room'], ['iaas', 'A virtual machine in the cloud (IaaS)'], ['paas', PC(BXD.paas)], ['saas', PC(BXD.saas)]], m)}</select></label>
      <table class="smallt"><tbody>${L.map(r => { const who = m === 'onprem' ? 'y' : r[ix]; return `<tr><td>${r[0]}</td><td><span class="pill ${who === 'y' ? 'warn' : 'ok'}">${who === 'y' ? 'You' : 'Provider'}</span></td></tr>`; }).join('')}</tbody></table>
      <p class="small muted">However managed the service, identities, access and data stay with you.</p>`; },
  zones: () => {
    const c = T0(); const C = CTRY();
    if (c === 'gcp') { const r = S.bx.gloc || 'reg'; const f = S.bx.gfail || 'zone'; const ok = f === 'zone' ? 1 : r === 'reg' ? 0 : 0.5;
      return `<label class="f"><span>Bucket location type</span><select data-bx="gloc">${opt([['reg', 'Region: {gcrN} ({gcr})'], ['dual', 'Dual-region: two regions you choose'], ['multi', 'Multi-region: a large area']], r)}</select></label>
        <label class="f"><span>What fails?</span><select data-bx="gfail">${opt([['zone', 'One zone in {gcrN}'], ['region', 'The whole {gcrN} region']], f)}</select></label>
        <div class="status ${ok === 1 ? 'ok' : ok ? 'warn' : 'bad'}">${ok === 1 ? 'Still available, nothing lost: the data is kept across zones.' : ok ? 'Still readable and writable from the other region, with no failover for you to run. Objects written just before may not have copied yet.' : 'Unavailable until the region comes back.'}</div>
        <p class="small muted">${r === 'reg' ? 'Stored across zones in {gcrN}.' : C.key === 'uk' ? 'There is one Google Cloud region in the UK, so a dual-region or multi-region bucket keeps copies outside the UK: check your data rules first.' : 'Pick locations inside the US if the data must stay in the country.'}</p>`; }
    if (c === 'aws') { const r = S.bx.acls || 'std'; const f = S.bx.afail || 'az'; const st = r === 'onez' ? 'bad' : f === 'az' ? 'ok' : r === 'crr' ? 'warn' : 'bad';
      return `<label class="f"><span>Storage</span><select data-bx="acls">${opt([['std', 'S3 Standard'], ['onez', 'S3 One Zone-IA'], ['crr', 'S3 Standard, replicated to {awr2}']], r)}</select></label>
        <label class="f"><span>What fails?</span><select data-bx="afail">${opt([['az', 'One Availability Zone in {awrN}'], ['region', 'The whole {awrN} Region']], f)}</select></label>
        <div class="status ${st}">${r === 'onez' ? 'That zone held the only copy: unavailable, and lost if the zone is destroyed.' : f === 'az' ? 'Still available, nothing lost: S3 Standard keeps data across at least three zones.' : r === 'crr' ? 'A copy is in {awr2N}: point the application at it. The last few writes may not have arrived.' : 'Unavailable until the Region comes back.'}</div>
        <p class="small muted">${r === 'crr' && C.key === 'uk' ? '{awr2N} is outside the UK: check your data rules first.' : r === 'onez' ? 'Cheaper, for data you can recreate.' : 'Copies in at least three Availability Zones in {awrN}.'}</p>`; }
    const r = S.bx.red || 'LRS'; const f = S.bx.fail || 'dc'; const ok = { LRS: { disk: 1, dc: 0, region: 0 }, ZRS: { disk: 1, dc: 1, region: 0 }, GRS: { disk: 1, dc: 0.5, region: 0.5 }, GZRS: { disk: 1, dc: 1, region: 0.5 } }[r][f];
    return `<label class="f"><span>Azure redundancy</span><select data-bx="red">${['LRS', 'ZRS', 'GRS', 'GZRS'].map(x => `<option ${r === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
      <label class="f"><span>What fails?</span><select data-bx="fail">${opt([['disk', 'One disk or server'], ['dc', 'A whole datacentre (one zone)'], ['region', 'The whole {azrN} region']], f)}</select></label>
      <div class="status ${ok === 1 ? 'ok' : ok ? 'warn' : 'bad'}">${ok === 1 ? 'Still available, nothing lost.' : ok ? 'Data is safe in {azr2N}, but you must fail over to use it, and the last few minutes of writes may be missing.' : 'Unavailable until it comes back, and with a regional disaster, possibly lost.'}</div>
      <p class="small muted">${{ LRS: 'Three copies in one datacentre.', ZRS: 'Copies across three zones in {azrN}.', GRS: 'Three copies in one datacentre, plus three in {azr2N}.', GZRS: 'Three zones in {azrN}, plus three copies in {azr2N}.' }[r]}</p>`; },
  tree: () => { const L = PC(BXD.tree); let h = S.bx.lvl == null ? 1 : +S.bx.lvl; if (!L[h]) h = 4;
    return `<label class="f"><span>Set a policy or role at</span><select data-bx="lvl" data-n>${L.map((t, i) => t ? `<option value="${i}" ${h === i ? 'selected' : ''}>${t}</option>` : '').join('')}</select></label>${cloudFigure('mini', h)}`; },
  names: () => { const L = PC(BXD.names); const k = L.some(o => o[0] === S.bx.nk) ? S.bx.nk : L[0][0]; const v = S.bx.nv == null ? (T0() === 'az' ? 'StorageFinance01' : 'Finance_Archive') : S.bx.nv; const r = NAME_RULES[k](v);
    return `<label class="f"><span>What are you naming?</span><select data-bx="nk">${opt(L, k)}</select></label>
      <label class="f"><span>Try a name</span><input id="bxName" data-bx="nv" value="${esc(v)}" autocomplete="off" spellcheck="false"></label>
      <div class="status ${r[0] ? 'ok' : 'bad'}">${esc(r[1])}</div><p class="small muted">${esc(loc(PC(BXD.nameTry)))}</p>`; },
  who: () => { const k = S.bx.who || 'script'; const A = PC(BXD.who);
    return `<label class="f"><span>Who needs access?</span><select data-bx="who">${opt([['analyst', 'A new Finance analyst'], ['team', 'All thirty Finance analysts'], ['script', 'A nightly script on a server'], ['partner', 'An external auditor'], ['glass', 'You, if sign-in and MFA are broken']], k)}</select></label>
      <div class="kv"><span>${cloudChip(T0())}</span><b>${esc(loc(A[k]))}</b></div>`; },
  scope: () => { const D = PC(BXD.scope); const r = D.roles.some(o => o[0] === S.bx.role) ? S.bx.role : D.roles[1][0]; const sc = S.bx.sc == null ? 2 : clamp(+S.bx.sc, 0, 3); const role = D.roles.find(o => o[0] === r);
    return `<label class="f"><span>Role</span><select data-bx="role">${opt(D.roles, r)}</select></label>
      <label class="f"><span>Scope</span><select data-bx="sc" data-n>${D.scopes.map((t, i) => `<option value="${i}" ${sc === i ? 'selected' : ''}>${esc(loc(t))}</option>`).join('')}</select></label>
      <ul class="objl">${D.res.map(x => { const on = x[1].includes(sc); return `<li class="${on ? 'ok' : 'no'}">${esc(loc(x[0]))}${on ? ': ' + role[2] : ''}</li>`; }).join('')}</ul>`; },
  plane: () => { const c = T0();
    if (c === 'gcp') { const r = S.bx.gprole || 'admin'; const sau = S.bx.sau == null ? true : !!S.bx.sau; const read = r === 'view' || (r === 'admin' && sau);
      return `<label class="f"><span>Role</span><select data-bx="gprole">${opt([['admin', 'Compute Instance Admin (v1) on the project'], ['view', 'Storage Object Viewer on the bucket']], r)}</select></label>
        <label class="chk"><input type="checkbox" data-bx="sau" ${sau ? 'checked' : ''}> Also Service Account User on sa-finance-app, which can read the archive</label>
        <ul class="objl"><li class="${r === 'admin' ? 'ok' : 'no'}">Start, stop and change the finance VMs</li><li class="${read ? 'ok' : 'no'}">Read the contracts${r === 'admin' && sau ? ' (by running code on a VM as sa-finance-app)' : ''}</li></ul>
        <p class="small muted">${r === 'admin' && sau ? 'This is the trap: acting as the service account means using all of its access.' : r === 'admin' ? 'Without Service Account User, managing the VMs does not reach the data.' : 'A data role reads objects and changes nothing else.'}</p>`; }
    if (c === 'aws') { const r = S.bx.aprole || 'admin'; const kms = !!S.bx.akms; const read = r === 'read' || (r === 'admin' && !kms);
      return `<label class="f"><span>Policy</span><select data-bx="aprole">${opt([['admin', 'Bucket admin: s3:* on the bucket'], ['read', 'Reader: s3:GetObject and kms:Decrypt']], r)}</select></label>
        <label class="chk"><input type="checkbox" data-bx="akms" ${kms ? 'checked' : ''}> Objects encrypted with a KMS key whose key policy lets only the readers decrypt</label>
        <ul class="objl"><li class="${r === 'admin' ? 'ok' : 'no'}">Change the bucket\'s settings and policies</li><li class="${read ? 'ok' : 'no'}">Read the contracts${r === 'admin' && !kms ? ' (s3:* includes GetObject)' : ''}</li></ul>
        <p class="small muted">${r === 'admin' && !kms ? 'This is the trap: with S3-managed keys, managing the bucket means reading it.' : r === 'admin' ? 'GetObject fails with AccessDenied from KMS: the key policy keeps the admin out.' : 'Readers need both the S3 permission and the key.'}</p>`; }
    const r = S.bx.prole || 'contrib'; const key = S.bx.key == null ? true : !!S.bx.key; const manage = r === 'contrib'; const read = r === 'sbdr' || (r === 'contrib' && key);
    return `<label class="f"><span>Role on the storage account</span><select data-bx="prole">${opt([['contrib', 'Contributor'], ['sbdr', 'Storage Blob Data Reader']], r)}</select></label>
      <label class="chk"><input type="checkbox" data-bx="key" ${key ? 'checked' : ''}> Storage account key access enabled</label>
      <ul class="objl"><li class="${manage ? 'ok' : 'no'}">Change settings, networking and keys</li><li class="${read ? 'ok' : 'no'}">Read the contracts${r === 'contrib' && key ? ' (through the account keys)' : ''}</li></ul>
      <p class="small muted">${r === 'contrib' && key ? 'This is the trap: Contributor can list the keys, and a key opens every file.' : r === 'contrib' ? 'With keys off, Contributor manages the account but cannot read the data.' : 'A data role reads files and changes nothing else.'}</p>`; },
  stype: () => { const k = S.bx.need || 'arch';
    return `<label class="f"><span>What do you need?</span><select data-bx="need">${opt([['arch', 'An archive of PDFs'], ['share', 'A shared drive for a team'], ['disk', 'A disk for a database server'], ['web', 'Images for a public website']], k)}</select></label>
      <div class="kv"><span>${cloudChip(T0())}</span><b>${esc(PC(BXD.stype[k]))}</b></div>${k === 'web' ? '<p class="small muted">Even for a public website, keep the storage private and let the CDN fetch from it.</p>' : ''}`; },
  locks: () => { const L = S.bx.locks || {}; const items = PC(BXD.locks);
    const reach = [['Anyone on the internet with the link', !L.pub], [PC(BXD.keyThreat), !L.keys], ['A stolen token used from a home network', !L.net], ['A cloud admin with no rights to the key', !L.cmk], ['A script that deletes everything', !L.rec]]; const n = items.filter(x => L[x[0]]).length;
    return `${items.map(x => `<label class="chk"><input type="checkbox" data-bx="locks.${x[0]}" ${L[x[0]] ? 'checked' : ''}> ${esc(x[1])}</label>`).join('')}
      <h3>Who can still reach or harm the data</h3><ul class="objl">${reach.map(x => `<li class="${x[1] ? 'no' : 'ok'}">${x[0]}: ${x[1] ? 'yes' : 'stopped'}</li>`).join('')}</ul><div class="status ${n === 5 ? 'ok' : n >= 3 ? 'warn' : 'bad'}">${n} of 5 locks on.</div>`; },
  signin: () => { const H = PC(BXD.signin); const i = clamp(S.bx.hop || 0, 0, H.length - 1);
    return `<ol class="hops">${H.map((h, j) => `<li class="${j === i ? 'on' : j < i ? 'past' : ''}"><b>${esc(loc(h[0]))}</b>${j === i ? `<span>${esc(loc(h[1]))}</span>` : ''}</li>`).join('')}</ol>
      <div class="row"><button class="b sm" data-a="bxHop" data-d="-1" ${i === 0 ? 'disabled' : ''}>Back</button><button class="b sm primary" data-a="bxHop" data-d="1" ${i === H.length - 1 ? 'disabled' : ''}>Next step</button></div>`; },
  guard: () => { const C = CTRY(); const G = PC(BXD.guard); const on = S.bx.g == null ? true : !!S.bx.g; const where = S.bx.gr || 'other';
    const res = where === 'home' ? ['ok', 'Created in ' + C.home + '.'] : on ? ['ok', 'Stopped by the guardrail: ' + G[1] + '.'] : ['bad', 'Created, outside ' + C.home + '. Nobody was stopped.'];
    return `<label class="chk"><input type="checkbox" data-bx="g" ${on ? 'checked' : ''}> ${esc(G[0])}</label>
      <label class="f"><span>Create a bucket in</span><select data-bx="gr"><option value="home" ${where === 'home' ? 'selected' : ''}>${esc(C.home)}</option><option value="other" ${where === 'other' ? 'selected' : ''}>Another continent, because it looked cheaper</option></select></label>
      <div class="status ${res[0]}">${esc(res[1])}</div>`; },
  rhythm: () => { const R0 = S.bx.rh || {}; return `<div class="rhythm">${PC(RHYTHM).map((r, i) => `<div><b>${r[0]}</b>${r[1].map((t, j) => `<label class="chk"><input type="checkbox" data-bx="rh.${i}-${j}" ${R0[i + '-' + j] ? 'checked' : ''}> ${esc(t)}</label>`).join('')}</div>`).join('')}</div><p class="small muted">Tick what you already do in your current job: most of it carries straight over.</p>`; }
};
VIEWS.basics = () => {
  const i = clamp(S.bx.i || 0, 0, BX.length - 1); const b = BX[i]; const done = S.done['basics:' + T0()];
  return `<div class="page">
    <div class="bhead"><div><h1>Basics: ${esc(trName())}</h1><p class="sub">Twelve short steps for anyone moving into infrastructure. Each has a plain-English explanation, an analogy and something to try.</p></div><span class="pill ${done ? 'ok' : 'info'}">Step ${i + 1} of ${BX.length}</span></div>
    <div class="bxnav">${BX.map((x, j) => `<button class="${j === i ? 'on' : ''} ${j < i ? 'done' : ''}" data-a="bxGo" data-i="${j}" title="${esc(x.t)}">${j + 1}</button>`).join('')}</div>
    <section class="block two bx-grid">
      <div class="panel"><h2>${i + 1}. ${esc(b.t)}</h2><p class="lede bx-text">${esc(loc(PC(b.lede)))}</p><p class="like"><b>Think of it like this.</b> ${esc(b.like)}</p><ul class="points">${PC(b.points).map(p => `<li>${esc(loc(p))}</li>`).join('')}</ul>
        <div class="row" style="margin-top:12px">${i > 0 ? `<button class="b" data-a="bxGo" data-i="${i - 1}">Previous</button>` : ''}${i < BX.length - 1 ? `<button class="b primary" data-a="bxGo" data-i="${i + 1}">Next: ${esc(BX[i + 1].t)}</button>` : `<button class="b primary" data-a="bxFinish">${done ? 'Basics done: on to the lessons' : 'Finish the basics'}</button>`}</div></div>
      <div class="panel bxw"><h3>Try it</h3>${loc(BXW[b.w]())}</div>
    </section>
  </div>`;
};
Object.assign(ACT, {
  bxGo: el => { S.bx.i = +el.dataset.i; render(); window.scrollTo({ top: 0 }); },
  bxFinish: () => { const k = 'basics:' + T0(); if (S.done[k]) { S.tut = { stage: 'zero' }; go('tutorial'); return; } S.done[k] = true; render(); toast('Basics done. Next: the guided lessons in the Tutorial tab.'); },
  bxHop: el => { S.bx.hop = clamp((S.bx.hop || 0) + (+el.dataset.d), 0, 5); render(); }
});
ON_CHANGE.push(el => {
  if (!el.dataset.bx) return false; const k = el.dataset.bx; const v = el.type === 'checkbox' ? el.checked : el.value;
  if (k.indexOf('.') > 0) { const [a, b] = k.split('.'); S.bx[a] = S.bx[a] || {}; S.bx[a][b] = v; } else S.bx[k] = el.hasAttribute('data-n') ? +v : v;
  if (textLike(el)) softRender(); else render(); return true;
});
ON_INPUT.push(el => { if (el.id === 'bxName') { S.bx.nv = el.value; const L = PC(BXD.names); const k = L.some(o => o[0] === S.bx.nk) ? S.bx.nk : L[0][0]; const r = NAME_RULES[k](el.value); const st = el.closest('.bxw') && el.closest('.bxw').querySelector('.status'); if (st) { st.className = 'status ' + (r[0] ? 'ok' : 'bad'); st.textContent = r[1]; } save(); return true; } return false; });
