// ---- videos.js ----
// Video tutorials that play inside the lab, with chapters, captions, an optional voice-over (the device's own text to speech) and a transcript.
// Three kinds, for the cloud you picked: explainers drawn as diagrams, a walkthrough of every console screen built from its real settings,
// and a fix-it video for every fault ticket. Nothing is downloaded: every frame is drawn from the lab's own data.
Object.assign(ICONS, {
  videos: 'M3 5h18v14H3zM10 9l5 3-5 3z', pause: 'M9 5v14M15 5v14', cc: 'M3 6h18v12H3zM7 10.5h4M13 10.5h4M7 14h6M15 14h2',
  vol: 'M4 9h4l5-4v14l-5-4H4zM16.5 9.5a3.5 3.5 0 0 1 0 5M19 7a7 7 0 0 1 0 10', full: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  back: 'M11 7l-5 5 5 5M18 7l-5 5 5 5', fwd: 'M13 7l5 5-5 5M6 7l5 5-5 5'
});
const VID_KINDS = [['explain', 'Explainers'], ['walk', 'Walkthroughs'], ['fix', 'Fix-it videos']];
const VID_KIND1 = { explain: 'Explainer', walk: 'Walkthrough', fix: 'Fix-it video' };
const VID_AREA = () => Object.assign({ job: 'The job' }, TAB_NAME, TK_PROV);
const vS = () => { if (!S.vid) S.vid = { cur: '', kind: 'explain', area: 'all', cc: true, voice: false, speed: 1, watched: {} }; if (!S.vid.watched) S.vid.watched = {}; return S.vid; };

// ---------- explainers: drawn as diagrams, one beat at a time ----------
// nodes: id: [x, y, label, sub, icon]. beats: c caption, s nodes to show, a arrows [from, to] to add, h nodes to highlight, ok / bad nodes to mark.
// Each explainer belongs to one track, so every cloud's Videos tab explains its own cloud in its own terms.
const EXPLAINERS = [
  // ---------------------------------------------------------------- Azure
  { id: 'az-hier', track: 'az', area: 'build', level: 'Basic', mods: ['m1-az', 'maz1'], title: 'How Azure is organised', desc: 'From the Microsoft Entra tenant down to a single resource: where policy, access, tags and locks belong.',
    nodes: { tenant: [165, 120, 'Entra tenant', 'one directory of people', 'users'], mg: [500, 120, 'Management groups', 'policy and access flow down', 'build'], sub: [835, 120, 'Subscriptions', 'billing and limits', 'value'],
      rg: [835, 290, 'Resource groups', 'one lifecycle each', 'build'], res: [500, 290, 'Resources', 'storage, VMs, networks', 'compute'], pol: [165, 290, 'Azure Policy', 'deny, audit, modify', 'shield'],
      rbac: [165, 460, 'Azure RBAC', 'role, member, scope', 'key'], tags: [500, 460, 'Tags', 'owner, cost centre, env', 'link'], lock: [835, 460, 'Locks', 'stop deletes', 'alert'] },
    beats: [{ c: 'Everything starts with a Microsoft Entra tenant: one directory of people, groups and apps that every subscription trusts.', s: ['tenant'], h: ['tenant'] },
      { c: 'Management groups sit above subscriptions. Set policy and access high up once, and everything below inherits it.', a: [['tenant', 'mg']], h: ['mg'] },
      { c: 'A subscription is a billing and limits boundary. Most organisations keep production, non-production and sandboxes in separate subscriptions.', a: [['mg', 'sub']], h: ['sub'] },
      { c: 'Resource groups hold resources that share a lifecycle: delete the group, and everything in it goes too.', a: [['sub', 'rg']], h: ['rg'] },
      { c: 'Resources are the things you build: storage accounts, virtual networks, virtual machines.', a: [['rg', 'res']], h: ['res'] },
      { c: 'Azure Policy checks every create and update. It can deny a resource in the wrong region, add a missing tag, or audit what drifts.', s: ['pol'], h: ['pol'] },
      { c: 'Azure RBAC grants a role to a person or group at a scope. A role on a management group reaches every subscription below it.', s: ['rbac'], h: ['rbac'] },
      { c: 'Tags such as owner and cost centre make the bill and the clean-ups possible. Policy can require them.', s: ['tags'], h: ['tags'] },
      { c: 'A delete lock stops a production resource group being deleted by accident: even an Owner has to remove the lock first.', s: ['lock'], h: ['lock'], ok: ['lock'] },
      { c: 'So: guardrails and access at the top, one lifecycle per resource group, and tags and locks on what matters.', h: ['mg', 'rg'], ok: ['mg', 'pol'] }] },
  { id: 'az-access', track: 'az', area: 'access', level: 'Basic', mods: ['m3-az', 'maz4'], title: 'How Azure decides who can do what', desc: 'From signing in to allowed or denied: tokens, role assignments, scope, deny assignments, and the management and data planes.',
    nodes: { user: [165, 120, 'Priya', 'signs in with MFA', 'users'], entra: [500, 120, 'Microsoft Entra ID', 'checks who she is', 'identity'], token: [835, 120, 'Token', 'proof of who she is', 'key'],
      arm: [835, 290, 'Resource Manager', 'the front door to Azure', 'cloud'], rbac: [500, 290, 'Role assignments', 'role, member, scope', 'access'], deny: [165, 290, 'Deny assignments', 'beat any role', 'alert'],
      mgmt: [165, 460, 'Management plane', 'create, change, delete', 'build'], data: [500, 460, 'Data plane', 'read the files', 'storage'], ok: [835, 460, 'Allowed', 'or denied, and logged', 'check'] },
    beats: [{ c: 'Priya signs in. Microsoft Entra ID checks who she is, and Conditional Access can ask for MFA.', s: ['user', 'entra'], a: [['user', 'entra']], h: ['entra'] },
      { c: 'She gets a token: proof of who she is, and of the groups she belongs to.', a: [['entra', 'token']], h: ['token'] },
      { c: 'Every request to manage Azure goes through Azure Resource Manager, carrying that token.', a: [['token', 'arm']], h: ['arm'] },
      { c: 'Resource Manager looks for a role assignment that gives her the action, at this scope or any scope above it.', a: [['arm', 'rbac']], h: ['rbac'] },
      { c: 'A deny assignment blocks the action, whatever roles she has.', s: ['deny'], h: ['deny'], bad: ['deny'] },
      { c: 'Management roles, such as Reader or Contributor, let her see and change the storage account itself.', s: ['mgmt'], h: ['mgmt'] },
      { c: 'Reading the files inside is the data plane. That needs a data role, such as Storage Blob Data Reader.', s: ['data'], h: ['data'] },
      { c: 'If a role at the right scope covers the action and nothing denies it, the request is allowed. Changes are recorded in the Activity log.', a: [['rbac', 'ok']], h: ['ok'], ok: ['ok'] },
      { c: 'So: grant roles to groups, at the lowest scope that does the job, and use data roles for data.', h: ['rbac', 'data'] }] },
  { id: 'az-net', track: 'az', area: 'network', level: 'Intermediate', mods: ['maz2'], title: 'A safe Azure network', desc: 'Virtual networks, subnets, network security groups, Bastion, a NAT gateway and private endpoints: nothing exposed, a safe way in and a controlled way out.',
    nodes: { vnet: [165, 120, 'Virtual network', 'your private address space', 'network'], subnet: [500, 120, 'Subnets', 'one job each', 'network'], nsg: [835, 120, 'Security group', 'NSG: allow and deny rules', 'shield'],
      vm: [835, 290, 'Virtual machine', 'no public IP', 'compute'], bastion: [500, 290, 'Azure Bastion', 'RDP and SSH in the browser', 'key'], nat: [165, 290, 'NAT gateway', 'a controlled way out', 'globe'],
      pe: [165, 460, 'Private endpoint', 'storage on a private IP', 'storage'], dns: [500, 460, 'Private DNS zone', 'names resolve privately', 'link'], web: [835, 460, 'The internet', 'cannot reach in', 'alert'] },
    beats: [{ c: 'A virtual network is your own private address space in Azure. Pick a range that will not clash with the office or with other networks.', s: ['vnet'], h: ['vnet'] },
      { c: 'Split it into subnets, one job each: application servers, databases, Bastion.', a: [['vnet', 'subnet']], h: ['subnet'] },
      { c: 'A network security group allows only the traffic you need. Its rules are checked in priority order, lowest number first.', a: [['subnet', 'nsg']], h: ['nsg'] },
      { c: 'The virtual machine has no public IP address, so nothing on the internet can reach it directly.', a: [['nsg', 'vm']], s: ['web'], h: ['vm'], bad: ['web'] },
      { c: 'Admins connect through Azure Bastion: RDP and SSH in the browser, with no ports open to the internet.', a: [['bastion', 'vm']], h: ['bastion'] },
      { c: 'For the way out, a NAT gateway gives outbound internet access through a fixed public address, and lets nothing in.', a: [['subnet', 'nat']], h: ['nat'] },
      { c: 'A private endpoint gives the storage account an address inside your network, so its traffic never crosses the internet.', s: ['pe'], h: ['pe'] },
      { c: 'A private DNS zone makes the storage account\'s usual name resolve to that private address.', a: [['pe', 'dns']], h: ['dns'] },
      { c: 'So: no public IPs, Bastion in, NAT out, and private endpoints for the services you use.', ok: ['vm', 'bastion', 'nat', 'pe'] }] },
  { id: 'az-storage', track: 'az', area: 'storage', level: 'Intermediate', mods: ['m5-az'], title: 'Who can read the files in a storage account', desc: 'The five locks on Azure Storage: the network, anonymous access, keys, data roles, and a way back from mistakes.',
    nodes: { acct: [500, 120, 'Storage account', 'one name, many containers', 'storage'], net: [165, 120, 'Network rules', 'which networks reach it', 'network'], anon: [835, 120, 'Anonymous access', 'off for the account', 'alert'],
      keys: [835, 290, 'Account keys', 'full access: turn off', 'key'], entra: [500, 290, 'Microsoft Entra ID', 'sign-in for data', 'identity'], soft: [165, 290, 'Soft delete', 'undo a delete', 'refresh'],
      ver: [165, 460, 'Versioning and locks', 'keep what matters', 'shield'], role: [500, 460, 'Data roles', 'Storage Blob Data Reader', 'access'], sas: [835, 460, 'SAS tokens', 'time-limited links', 'link'] },
    beats: [{ c: 'A storage account holds containers of files, called blobs. Five locks decide who can read them, and whether they survive mistakes.', s: ['acct'], h: ['acct'] },
      { c: 'First, the network: network rules or a private endpoint decide which networks can reach it at all.', a: [['net', 'acct']], h: ['net'] },
      { c: 'Turn anonymous access off for the whole account, so no container can be made public by accident.', a: [['anon', 'acct']], h: ['anon'] },
      { c: 'Account keys give full access to everything. Turn off shared key access and use Microsoft Entra ID instead.', s: ['keys'], h: ['keys'], bad: ['keys'] },
      { c: 'With Entra ID, people need a data role such as Storage Blob Data Reader. Reader on the account shows the account, not the files.', s: ['entra', 'role'], a: [['entra', 'role']], h: ['role'] },
      { c: 'SAS tokens are time-limited links. If you must use them, prefer user delegation SAS, signed with Entra ID credentials, and keep them short.', s: ['sas'], h: ['sas'] },
      { c: 'Soft delete brings back deleted blobs and containers within the retention period.', s: ['soft'], h: ['soft'], ok: ['soft'] },
      { c: 'Versioning keeps earlier versions, and immutability policies stop anyone changing or deleting data for a set time.', s: ['ver'], h: ['ver'], ok: ['ver'] },
      { c: 'So: a private network, no anonymous access, no account keys, data roles for data, and a way back from mistakes.', ok: ['acct', 'role'] }] },
  { id: 'az-pim', track: 'az', area: 'identity', level: 'Advanced', mods: ['m6-az'], title: 'Admin on demand with PIM', desc: 'Privileged Identity Management: eligible instead of active, activation with a reason and MFA, approval, expiry and reviews.',
    nodes: { eng: [165, 120, 'An engineer', 'eligible, not active', 'users'], pim: [500, 120, 'PIM', 'in Microsoft Entra ID', 'identity'], act: [835, 120, 'Activation', 'reason, ticket, MFA', 'key'],
      appr: [835, 290, 'Approval', 'a second person', 'check'], role: [500, 290, 'Owner on production', 'for two hours', 'shield'], exp: [165, 290, 'Expiry', 'the role goes away', 'clock'],
      audit: [165, 460, 'Audit history', 'who, when and why', 'eye'], note: [500, 460, 'Notifications', 'security is told', 'bell'], rev: [835, 460, 'Access reviews', 'still needed?', 'refresh'] },
    beats: [{ c: 'Standing admin rights are a big risk in any cloud: whoever steals the account gets them too.', s: ['eng'], h: ['eng'] },
      { c: 'With Privileged Identity Management, the engineer is eligible for Owner on production, but not active.', a: [['eng', 'pim']], h: ['pim'] },
      { c: 'When they need it, they activate the role, with a reason, a ticket number and MFA.', a: [['pim', 'act']], h: ['act'] },
      { c: 'For the most powerful roles, a second person approves the request.', a: [['act', 'appr']], h: ['appr'] },
      { c: 'The role is active for a set time, such as two hours.', a: [['appr', 'role']], h: ['role'] },
      { c: 'Then it expires by itself: nothing to remember to remove.', a: [['role', 'exp']], h: ['exp'], ok: ['exp'] },
      { c: 'Every activation is recorded with who, when and why, and security can be notified.', s: ['audit', 'note'], h: ['audit', 'note'] },
      { c: 'Access reviews regularly ask whether each eligible person still needs the role.', s: ['rev'], h: ['rev'] },
      { c: 'So: eligible not active, approval for the big roles, short windows and regular reviews.', ok: ['pim', 'role'] }] },
  { id: 'az-vm', track: 'az', area: 'compute', level: 'Intermediate', mods: ['maz3'], title: 'Running a virtual machine properly', desc: 'Right-sized, Trusted launch, encrypted, private, patched, backed up and watched: the checklist for every Azure VM.',
    nodes: { size: [165, 120, 'Size', 'right-sized', 'compute'], tl: [500, 120, 'Trusted launch', 'Secure Boot and vTPM', 'shield'], disk: [835, 120, 'Managed disks', 'encrypted at rest', 'storage'],
      noip: [835, 290, 'No public IP', 'Bastion to connect', 'network'], mi: [500, 290, 'Managed identity', 'no passwords in code', 'identity'], upd: [165, 290, 'Update Manager', 'patches on a schedule', 'refresh'],
      bak: [165, 460, 'Azure Backup', 'daily restore points', 'value'], mon: [500, 460, 'Azure Monitor', 'alerts before users notice', 'bell'], off: [835, 460, 'Auto-shutdown', 'dev VMs off at night', 'clock'] },
    beats: [{ c: 'Choose a size for the job you have, not the one you might have one day. You can resize later.', s: ['size'], h: ['size'] },
      { c: 'Trusted launch turns on Secure Boot and a virtual TPM, protecting the VM against boot-level malware.', a: [['size', 'tl']], h: ['tl'] },
      { c: 'Managed disks are encrypted at rest by default. Where the rules demand it, use your own key in Key Vault.', a: [['tl', 'disk']], h: ['disk'] },
      { c: 'No public IP: admins connect through Bastion.', a: [['disk', 'noip']], h: ['noip'] },
      { c: 'A managed identity lets the VM\'s apps reach other Azure services with no password in their code.', a: [['noip', 'mi']], h: ['mi'] },
      { c: 'Azure Update Manager installs updates on a schedule you control.', a: [['mi', 'upd']], h: ['upd'] },
      { c: 'Azure Backup takes daily backups you can restore from, kept as long as the policy says.', a: [['upd', 'bak']], h: ['bak'] },
      { c: 'Azure Monitor alerts on what matters, such as a disk filling up, before users notice.', a: [['bak', 'mon']], h: ['mon'] },
      { c: 'Development VMs can shut down automatically at night, which cuts the bill.', a: [['mon', 'off']], h: ['off'] },
      { c: 'So: right-sized, Trusted launch, private, patched, backed up and watched.', ok: ['size', 'tl', 'disk', 'noip', 'upd', 'bak'] }] },
  // ---------------------------------------------------------------- Google Cloud
  { id: 'gcp-hier', track: 'gcp', area: 'build', level: 'Basic', mods: ['m1-gcp', 'mgcp1'], title: 'How Google Cloud is organised', desc: 'The organisation, folders, projects and resources: where IAM, organisation policies, labels and liens belong.',
    nodes: { org: [165, 120, 'Organisation', 'your domain at the top', 'globe'], folder: [500, 120, 'Folders', 'departments, environments', 'build'], proj: [835, 120, 'Projects', 'APIs, quotas, billing', 'value'],
      res: [835, 290, 'Resources', 'buckets, VPCs, VMs', 'compute'], iam: [500, 290, 'IAM allow policies', 'inherited downwards', 'key'], op: [165, 290, 'Organisation policies', 'constraints, like regions', 'shield'],
      labels: [165, 460, 'Labels', 'team, cost centre', 'link'], lien: [500, 460, 'Liens', 'block project deletion', 'alert'], bill: [835, 460, 'Billing account', 'budgets and alerts', 'value'] },
    beats: [{ c: 'At the top is the organisation, tied to your Cloud Identity or Google Workspace domain.', s: ['org'], h: ['org'] },
      { c: 'Folders group projects by department or environment. Policy and access set on a folder reach everything inside it.', a: [['org', 'folder']], h: ['folder'] },
      { c: 'Projects hold resources. Each has its own enabled APIs, quotas and link to a billing account.', a: [['folder', 'proj']], h: ['proj'] },
      { c: 'Every resource, such as a bucket, a network or a VM, lives in exactly one project.', a: [['proj', 'res']], h: ['res'] },
      { c: 'IAM allow policies grant roles on the organisation, a folder, a project or a resource. They are inherited downwards, and they add up.', s: ['iam'], h: ['iam'] },
      { c: 'Organisation policies set constraints, such as which regions are allowed, or that buckets can never be public.', s: ['op'], h: ['op'] },
      { c: 'Labels such as team and cost centre appear on the bill, so you can see who spends what.', s: ['labels'], h: ['labels'] },
      { c: 'A lien stops a project being deleted until someone removes the lien.', s: ['lien'], h: ['lien'], ok: ['lien'] },
      { c: 'A billing account pays for projects, and budgets send alerts before the bill surprises anyone.', s: ['bill'], h: ['bill'] },
      { c: 'So: guardrails and access high up, one purpose per project, and labels on everything.', ok: ['folder', 'op'] }] },
  { id: 'gcp-iam', track: 'gcp', area: 'access', level: 'Basic', mods: ['m3-gcp', 'mgcp4'], title: 'How Google Cloud decides who can do what', desc: 'Principals, roles, allow policies, scope and inheritance, deny policies, and identities for workloads.',
    nodes: { user: [165, 120, 'Priya', 'a Google identity', 'users'], grp: [500, 120, 'Group', 'finance analysts', 'users'], role: [835, 120, 'Role', 'a set of permissions', 'key'],
      pol: [835, 290, 'Allow policy', 'who has which role', 'access'], scope: [500, 290, 'Scope', 'org, folder, project', 'build'], deny: [165, 290, 'Deny policies', 'checked before allows', 'alert'],
      sa: [165, 460, 'Service accounts', 'identities for workloads', 'compute'], wif: [500, 460, 'Workload identity', 'federation, no key files', 'link'], ok: [835, 460, 'Allowed', 'if an allow covers it', 'check'] },
    beats: [{ c: 'Priya signs in with her Google identity, from Cloud Identity or Google Workspace.', s: ['user'], h: ['user'] },
      { c: 'Grant roles to groups, not people: she gets access because she is in the finance analysts group.', a: [['user', 'grp']], h: ['grp'] },
      { c: 'A role is a set of permissions. Prefer predefined roles over the basic Owner, Editor and Viewer roles.', s: ['role'], h: ['role'] },
      { c: 'An allow policy binds the group to the role.', a: [['grp', 'pol'], ['role', 'pol']], h: ['pol'] },
      { c: 'It is set at a scope: the organisation, a folder, a project or one resource. Lower levels inherit from the levels above.', a: [['pol', 'scope']], h: ['scope'] },
      { c: 'Deny policies are checked first, and a deny wins over any allow.', s: ['deny'], h: ['deny'], bad: ['deny'] },
      { c: 'Workloads use service accounts, never people\'s accounts.', s: ['sa'], h: ['sa'] },
      { c: 'Workload Identity Federation lets workloads outside Google Cloud act as a service account without a key file.', a: [['wif', 'sa']], h: ['wif'] },
      { c: 'If an allow policy here or above covers the permission and no deny blocks it, the request is allowed.', s: ['ok'], h: ['ok'], ok: ['ok'] }] },
  { id: 'gcp-net', track: 'gcp', area: 'network', level: 'Intermediate', mods: ['mgcp2'], title: 'A safe VPC network in Google Cloud', desc: 'A global VPC, regional subnets, firewall rules, IAP, Cloud NAT and Private Google Access.',
    nodes: { vpc: [165, 120, 'VPC network', 'global', 'network'], subnet: [500, 120, 'Subnets', 'regional', 'network'], fw: [835, 120, 'Firewall rules', 'by tag or service account', 'shield'],
      vm: [835, 290, 'VM', 'no external IP', 'compute'], iap: [500, 290, 'IAP TCP forwarding', 'SSH and RDP, no exposure', 'key'], nat: [165, 290, 'Cloud NAT', 'a controlled way out', 'globe'],
      pga: [165, 460, 'Private Google Access', 'Google APIs privately', 'storage'], logs: [500, 460, 'Firewall logging', 'allowed and denied', 'eye'], web: [835, 460, 'The internet', 'cannot reach in', 'alert'] },
    beats: [{ c: 'A VPC network in Google Cloud is global: one network can span every region.', s: ['vpc'], h: ['vpc'] },
      { c: 'Subnets are regional. Plan their ranges so they will not clash with the office or with other networks.', a: [['vpc', 'subnet']], h: ['subnet'] },
      { c: 'Firewall rules allow or deny traffic to instances chosen by network tag or service account. Every VPC also has implied rules: outbound allowed, inbound denied.', a: [['subnet', 'fw']], h: ['fw'] },
      { c: 'The VM has no external IP address, so the internet cannot reach it.', a: [['fw', 'vm']], s: ['web'], h: ['vm'], bad: ['web'] },
      { c: 'Admins connect with Identity-Aware Proxy TCP forwarding: SSH and RDP through Google, after an IAM check. The firewall must allow IAP\'s range, 35.235.240.0/20.', a: [['iap', 'vm']], h: ['iap'] },
      { c: 'Cloud NAT lets VMs without external IPs reach the internet for updates, and lets nothing in.', a: [['subnet', 'nat']], h: ['nat'] },
      { c: 'Private Google Access lets them reach Google APIs, such as Cloud Storage, without external IPs.', s: ['pga'], h: ['pga'] },
      { c: 'Firewall Rules Logging shows what was allowed and what was blocked.', s: ['logs'], h: ['logs'] },
      { c: 'So: no external IPs, IAP in, Cloud NAT out, and narrow firewall rules.', ok: ['vm', 'iap', 'nat', 'fw'] }] },
  { id: 'gcp-storage', track: 'gcp', area: 'storage', level: 'Intermediate', mods: ['m5-gcp'], title: 'Who can read a Cloud Storage bucket', desc: 'Uniform bucket-level access, public access prevention, IAM roles, a perimeter, and a way back from mistakes.',
    nodes: { bucket: [500, 120, 'Bucket', 'objects in one place', 'storage'], ubla: [165, 120, 'Uniform access', 'IAM only, no ACLs', 'access'], pap: [835, 120, 'Never public', 'public access prevention', 'alert'],
      surl: [835, 290, 'Signed URLs', 'time-limited links', 'link'], iam: [500, 290, 'IAM roles', 'Storage Object Viewer', 'key'], vpcsc: [165, 290, 'VPC Service Controls', 'a data perimeter', 'shield'],
      soft: [165, 460, 'Soft delete', '7 days by default', 'refresh'], ver: [500, 460, 'Object versioning', 'keep old versions', 'value'], lock: [835, 460, 'Retention policy', 'and bucket lock', 'clock'] },
    beats: [{ c: 'A bucket holds objects. Five locks decide who can read them, and whether they survive mistakes.', s: ['bucket'], h: ['bucket'] },
      { c: 'Uniform bucket-level access turns off object ACLs, so IAM alone decides access.', a: [['ubla', 'bucket']], h: ['ubla'] },
      { c: 'Public access prevention stops the bucket being made public, even by mistake.', a: [['pap', 'bucket']], h: ['pap'] },
      { c: 'People read objects through IAM roles such as Storage Object Viewer, granted to groups.', a: [['bucket', 'iam']], h: ['iam'] },
      { c: 'Signed URLs give time-limited access to one object. Keep them short and rare.', s: ['surl'], h: ['surl'] },
      { c: 'VPC Service Controls draw a perimeter, so data cannot be copied to projects outside it.', s: ['vpcsc'], h: ['vpcsc'] },
      { c: 'Soft delete keeps deleted objects for a retention period, seven days by default, so they can be restored.', s: ['soft'], h: ['soft'], ok: ['soft'] },
      { c: 'Object versioning keeps older versions when objects are replaced or deleted.', s: ['ver'], h: ['ver'], ok: ['ver'] },
      { c: 'A retention policy, made permanent with bucket lock, stops objects being deleted or replaced for a set time.', s: ['lock'], h: ['lock'], ok: ['lock'] },
      { c: 'So: IAM only, never public, a perimeter for sensitive data, and a way back from mistakes.', ok: ['bucket', 'iam'] }] },
  { id: 'gcp-pam', track: 'gcp', area: 'identity', level: 'Advanced', mods: ['m6-gcp'], title: 'Admin on demand with Privileged Access Manager', desc: 'Entitlements, grant requests, approval, expiry and audit logs: roles only when the job needs them.',
    nodes: { eng: [165, 120, 'An engineer', 'a requester, not admin', 'users'], ent: [500, 120, 'Entitlement', 'which roles, how long', 'key'], req: [835, 120, 'Grant request', 'with a justification', 'alert'],
      appr: [835, 290, 'Approval', 'an approver group', 'check'], grant: [500, 290, 'Temporary grant', 'roles for two hours', 'shield'], exp: [165, 290, 'Expiry', 'roles removed', 'clock'],
      logs: [165, 460, 'Cloud Audit Logs', 'every request and grant', 'eye'], note: [500, 460, 'Notifications', 'admins are told', 'bell'], narrow: [835, 460, 'Narrow roles', 'not Owner', 'access'] },
    beats: [{ c: 'Permanent admin roles are a standing risk. Privileged Access Manager grants them only when the job needs them.', s: ['eng'], h: ['eng'] },
      { c: 'An entitlement says which roles can be requested, on which resource, by which requesters, and for how long at most.', a: [['eng', 'ent']], h: ['ent'] },
      { c: 'The engineer requests a grant, with a justification.', a: [['ent', 'req']], h: ['req'] },
      { c: 'An approver from a named group approves or denies it. Lower-risk entitlements can skip approval.', a: [['req', 'appr']], h: ['appr'] },
      { c: 'The roles are granted for the time requested, up to the entitlement\'s maximum.', a: [['appr', 'grant']], h: ['grant'] },
      { c: 'When the grant ends, the roles are removed automatically.', a: [['grant', 'exp']], h: ['exp'], ok: ['exp'] },
      { c: 'Every request, approval and grant is in Cloud Audit Logs, and admins can be told by email.', s: ['logs', 'note'], h: ['logs', 'note'] },
      { c: 'Keep entitlements narrow: the roles the job needs, not Owner.', s: ['narrow'], h: ['narrow'] },
      { c: 'So: requesters not admins, approval for the big roles, short grants and everything logged.', ok: ['ent', 'grant'] }] },
  { id: 'gcp-vm', track: 'gcp', area: 'compute', level: 'Intermediate', mods: ['mgcp3'], title: 'Running a Compute Engine VM properly', desc: 'Right-sized, Shielded VM, private, least privilege, patched, backed up and watched.',
    nodes: { type: [165, 120, 'Machine type', 'right-sized', 'compute'], shield: [500, 120, 'Shielded VM', 'Secure Boot, vTPM', 'shield'], disk: [835, 120, 'Persistent disk', 'encrypted by default', 'storage'],
      noip: [835, 290, 'No external IP', 'IAP to connect', 'network'], sa: [500, 290, 'Service account', 'least privilege, no keys', 'identity'], osl: [165, 290, 'OS Login', 'SSH access through IAM', 'key'],
      snap: [165, 460, 'Snapshot schedule', 'daily disk backups', 'refresh'], patch: [500, 460, 'OS patch management', 'updates on a schedule', 'refresh'], mon: [835, 460, 'Cloud Monitoring', 'the Ops Agent, alerts', 'bell'] },
    beats: [{ c: 'Choose a machine type for the job you have. Recommendations will tell you if it is too big.', s: ['type'], h: ['type'] },
      { c: 'Shielded VM gives Secure Boot, a virtual TPM and integrity monitoring.', a: [['type', 'shield']], h: ['shield'] },
      { c: 'Disks are encrypted at rest by default. Use your own Cloud KMS key where the rules require it.', a: [['shield', 'disk']], h: ['disk'] },
      { c: 'No external IP: admins connect through IAP.', a: [['disk', 'noip']], h: ['noip'] },
      { c: 'Attach a dedicated service account with only the roles the app needs, not the default Compute Engine service account.', a: [['noip', 'sa']], h: ['sa'] },
      { c: 'OS Login ties SSH access to IAM, so leavers lose access when their account goes.', a: [['sa', 'osl']], h: ['osl'] },
      { c: 'A snapshot schedule backs up the disks every day.', a: [['osl', 'snap']], h: ['snap'] },
      { c: 'VM Manager\'s OS patch management installs updates on a schedule.', a: [['snap', 'patch']], h: ['patch'] },
      { c: 'Cloud Monitoring, with the Ops Agent installed, alerts on a disk filling up before users notice.', a: [['patch', 'mon']], h: ['mon'] },
      { c: 'So: right-sized, Shielded VM, private, least privilege, patched and backed up.', ok: ['type', 'shield', 'noip', 'sa', 'snap', 'patch'] }] },
  // ---------------------------------------------------------------- AWS
  { id: 'aws-hier', track: 'aws', area: 'build', level: 'Basic', mods: ['m1-aws', 'maws1'], title: 'How AWS is organised', desc: 'AWS Organizations, organizational units, accounts and service control policies: where guardrails, people and budgets belong.',
    nodes: { mgmt: [165, 120, 'Management account', 'pays and governs', 'value'], root: [500, 120, 'Organization root', 'the top', 'globe'], ou: [835, 120, 'Organizational units', 'groups of accounts', 'build'],
      acct: [835, 290, 'Accounts', 'the main boundary', 'compute'], scp: [500, 290, 'SCPs', 'the most anyone can do', 'shield'], ct: [165, 290, 'AWS Control Tower', 'a ready landing zone', 'cloud'],
      idc: [165, 460, 'IAM Identity Center', 'people, permission sets', 'identity'], tags: [500, 460, 'Tags and budgets', 'who spends what', 'link'], rootu: [835, 460, 'Root user', 'locked away, with MFA', 'key'] },
    beats: [{ c: 'AWS Organizations ties your accounts together. The management account pays and governs: keep workloads out of it.', s: ['mgmt'], h: ['mgmt'] },
      { c: 'Under the organization root, organizational units group accounts, such as production, non-production and sandboxes.', a: [['mgmt', 'root'], ['root', 'ou']], h: ['ou'] },
      { c: 'Each account is the main boundary in AWS: for security, billing and limits.', a: [['ou', 'acct']], h: ['acct'] },
      { c: 'Service control policies set the most that anyone in an account can do. They grant nothing by themselves.', a: [['ou', 'scp']], h: ['scp'] },
      { c: 'AWS Control Tower can set up this landing zone for you, with controls already in place.', s: ['ct'], h: ['ct'] },
      { c: 'People sign in through IAM Identity Center, and get permission sets in the accounts they need.', s: ['idc'], h: ['idc'] },
      { c: 'Tags and budgets show who spends what, and warn before the bill surprises anyone.', s: ['tags'], h: ['tags'] },
      { c: 'Each account\'s root user is locked away with MFA, and used almost never.', s: ['rootu'], h: ['rootu'], ok: ['rootu'] },
      { c: 'So: one purpose per account, guardrails on the OUs, and people through Identity Center.', ok: ['ou', 'scp', 'idc'] }] },
  { id: 'aws-iam', track: 'aws', area: 'access', level: 'Basic', mods: ['m3-aws', 'maws4'], title: 'How AWS decides who can do what', desc: 'Permission sets and roles, identity and resource policies, SCPs, permissions boundaries and the explicit deny.',
    nodes: { user: [165, 120, 'Priya', 'signs in to the portal', 'users'], ps: [500, 120, 'Permission set', 'a role in the account', 'key'], role: [835, 120, 'IAM role', 'temporary credentials', 'identity'],
      idp: [835, 290, 'Identity policy', 'what the role allows', 'access'], resp: [500, 290, 'Resource policy', 'what the bucket allows', 'storage'], scp: [165, 290, 'SCP', 'the account ceiling', 'shield'],
      bound: [165, 460, 'Permissions boundary', 'a ceiling for one role', 'shield'], deny: [500, 460, 'Explicit deny', 'beats any allow', 'alert'], ok: [835, 460, 'Allowed', 'only if nothing denies', 'check'] },
    beats: [{ c: 'Priya signs in to the AWS access portal through IAM Identity Center.', s: ['user'], h: ['user'] },
      { c: 'Her permission set becomes an IAM role in the account she chooses.', a: [['user', 'ps']], h: ['ps'] },
      { c: 'The role gives her temporary credentials, never long-lived access keys.', a: [['ps', 'role']], h: ['role'] },
      { c: 'Every request starts out denied. It needs an allow, usually from the role\'s identity-based policies.', a: [['role', 'idp']], h: ['idp'] },
      { c: 'A resource-based policy, such as a bucket policy, can also allow access.', s: ['resp'], h: ['resp'] },
      { c: 'Service control policies set the ceiling for the whole account: if the SCP does not allow an action, no policy can grant it.', s: ['scp'], h: ['scp'] },
      { c: 'A permissions boundary sets a ceiling for one role or user.', s: ['bound'], h: ['bound'] },
      { c: 'An explicit deny anywhere beats every allow.', s: ['deny'], h: ['deny'], bad: ['deny'] },
      { c: 'So a request is allowed only if something allows it, nothing denies it, and it fits under the SCP and any boundary.', s: ['ok'], a: [['idp', 'ok']], h: ['ok'], ok: ['ok'] }] },
  { id: 'aws-net', track: 'aws', area: 'network', level: 'Intermediate', mods: ['maws2'], title: 'A safe VPC in AWS', desc: 'Public and private subnets, security groups, Session Manager, a NAT gateway, VPC endpoints and network ACLs.',
    nodes: { vpc: [165, 120, 'VPC', 'private network, one Region', 'network'], pub: [500, 120, 'Public subnets', 'route to the internet', 'globe'], priv: [835, 120, 'Private subnets', 'no route in', 'network'],
      sg: [835, 290, 'Security groups', 'stateful, allow rules', 'shield'], ec2: [500, 290, 'EC2 instance', 'no public IP', 'compute'], ssm: [165, 290, 'Session Manager', 'no SSH keys, no ports', 'key'],
      nat: [165, 460, 'NAT gateway', 'a way out, not in', 'globe'], ep: [500, 460, 'VPC endpoints', 'AWS services privately', 'storage'], nacl: [835, 460, 'Network ACLs', 'stateless, per subnet', 'shield'] },
    beats: [{ c: 'A VPC is your private network in one Region, spread across Availability Zones.', s: ['vpc'], h: ['vpc'] },
      { c: 'Public subnets have a route to an internet gateway. Load balancers and NAT gateways live there.', a: [['vpc', 'pub']], h: ['pub'] },
      { c: 'Private subnets have no route in from the internet. Servers and databases live there.', a: [['pub', 'priv']], h: ['priv'] },
      { c: 'Security groups are stateful firewalls on each instance: you write only allow rules, and replies are allowed back automatically.', a: [['priv', 'sg']], h: ['sg'] },
      { c: 'The EC2 instance sits in a private subnet, with no public IP address.', a: [['sg', 'ec2']], h: ['ec2'] },
      { c: 'Admins connect with Session Manager: no SSH keys, no open inbound ports, and every session can be logged.', a: [['ssm', 'ec2']], h: ['ssm'] },
      { c: 'A NAT gateway in a public subnet lets private instances reach the internet for updates, while nothing comes in.', s: ['nat'], h: ['nat'] },
      { c: 'VPC endpoints let instances reach S3 and other AWS services without going over the internet.', s: ['ep'], h: ['ep'] },
      { c: 'Network ACLs are stateless rules at the subnet edge: a second layer, useful for blocking address ranges.', s: ['nacl'], h: ['nacl'] },
      { c: 'So: private subnets, Session Manager in, NAT out, and endpoints for AWS services.', ok: ['ec2', 'ssm', 'nat', 'ep'] }] },
  { id: 'aws-s3', track: 'aws', area: 'storage', level: 'Intermediate', mods: ['m5-aws'], title: 'Who can read an S3 bucket', desc: 'Block Public Access, Object Ownership, IAM and bucket policies, encryption, versioning, Object Lock and CloudTrail.',
    nodes: { bucket: [500, 120, 'S3 bucket', 'objects in one Region', 'storage'], bpa: [165, 120, 'Block Public Access', 'on for the account', 'alert'], own: [835, 120, 'Object Ownership', 'no ACLs', 'access'],
      bp: [835, 290, 'Bucket policy', 'conditions and accounts', 'link'], iam: [500, 290, 'IAM policies', 'people in your account', 'key'], enc: [165, 290, 'Encryption', 'SSE-S3 or SSE-KMS', 'shield'],
      ver: [165, 460, 'Versioning', 'undo overwrites', 'refresh'], lock: [500, 460, 'Object Lock', 'write once, read many', 'clock'], trail: [835, 460, 'CloudTrail', 'who read what', 'eye'] },
    beats: [{ c: 'An S3 bucket holds objects in one Region. Five locks decide who can read them, and whether they survive mistakes.', s: ['bucket'], h: ['bucket'] },
      { c: 'Block Public Access, turned on for the whole account, overrides any policy that would make data public.', a: [['bpa', 'bucket']], h: ['bpa'] },
      { c: 'Object Ownership set to bucket owner enforced turns off ACLs, so only policies decide access. It is the default for new buckets.', a: [['own', 'bucket']], h: ['own'] },
      { c: 'IAM policies give people and roles in your account access to the bucket.', a: [['bucket', 'iam']], h: ['iam'] },
      { c: 'A bucket policy can add conditions, such as requiring HTTPS or one VPC endpoint, and can grant other accounts access.', s: ['bp'], h: ['bp'] },
      { c: 'Every new object is encrypted. SSE-KMS adds a key you control, with its own access check.', s: ['enc'], h: ['enc'] },
      { c: 'Versioning keeps earlier versions, so an overwrite or a delete can be undone.', s: ['ver'], h: ['ver'], ok: ['ver'] },
      { c: 'Object Lock stops objects being deleted or changed for a set time, in governance or compliance mode.', s: ['lock'], h: ['lock'], ok: ['lock'] },
      { c: 'CloudTrail data events record who read or changed which object.', s: ['trail'], h: ['trail'] },
      { c: 'So: never public, no ACLs, encrypted, versioned and logged.', ok: ['bucket', 'bpa'] }] },
  { id: 'aws-team', track: 'aws', area: 'identity', level: 'Advanced', mods: ['m6-aws'], title: 'Admin on demand with temporary elevated access', desc: 'TEAM, the open-source solution from AWS: eligibility, requests, approval, a time window and an audit trail.',
    nodes: { eng: [165, 120, 'An engineer', 'no standing admin', 'users'], team: [500, 120, 'TEAM', 'open source, from AWS', 'cloud'], elig: [835, 120, 'Eligibility policy', 'who may ask for what', 'key'],
      req: [835, 290, 'Request', 'reason, duration, ticket', 'alert'], appr: [500, 290, 'Approver', 'a second person', 'check'], ps: [165, 290, 'Permission set', 'assigned for the window', 'shield'],
      exp: [165, 460, 'Expiry', 'assignment removed', 'clock'], audit: [500, 460, 'Audit trail', 'TEAM and CloudTrail', 'eye'], idc: [835, 460, 'IAM Identity Center', 'does the assigning', 'identity'] },
    beats: [{ c: 'IAM Identity Center has no built-in switch for admin rights on demand, so many teams use TEAM, an open-source solution from AWS.', s: ['eng', 'team'], a: [['eng', 'team']], h: ['team'] },
      { c: 'An eligibility policy says which people or groups may request which permission sets, in which accounts.', a: [['team', 'elig']], h: ['elig'] },
      { c: 'The engineer requests elevated access, with a reason, a duration and a ticket number.', a: [['elig', 'req']], h: ['req'] },
      { c: 'An approver policy names who approves, and a second person approves the request.', a: [['req', 'appr']], h: ['appr'] },
      { c: 'TEAM asks IAM Identity Center to assign the permission set for the approved window.', a: [['appr', 'ps']], s: ['idc'], h: ['ps', 'idc'] },
      { c: 'When the window ends, the assignment is removed automatically.', a: [['ps', 'exp']], h: ['exp'], ok: ['exp'] },
      { c: 'Every request, approval and session is in TEAM\'s audit trail, and CloudTrail records what was done.', s: ['audit'], h: ['audit'] },
      { c: 'So: no standing admin, approval for the big permission sets, short windows and a full audit trail.', ok: ['team', 'ps'] }] },
  { id: 'aws-ec2', track: 'aws', area: 'compute', level: 'Intermediate', mods: ['maws3'], title: 'Running an EC2 instance properly', desc: 'Right-sized, IMDSv2, encrypted, private, no keys, patched, backed up and watched.',
    nodes: { type: [165, 120, 'Instance type', 'right-sized', 'compute'], imds: [500, 120, 'IMDSv2', 'session tokens required', 'shield'], ebs: [835, 120, 'EBS volumes', 'encrypted by default', 'storage'],
      noip: [835, 290, 'No public IP', 'Session Manager', 'network'], prof: [500, 290, 'Instance profile', 'an IAM role, no keys', 'identity'], patch: [165, 290, 'Patch Manager', 'updates on a schedule', 'refresh'],
      bak: [165, 460, 'AWS Backup', 'scheduled backups', 'value'], cw: [500, 460, 'CloudWatch', 'the agent and alarms', 'bell'], sm: [835, 460, 'Secrets Manager', 'passwords out of code', 'key'] },
    beats: [{ c: 'Choose an instance type for the job. AWS Compute Optimizer will tell you if it is too big.', s: ['type'], h: ['type'] },
      { c: 'Require IMDSv2, so the instance metadata, including its credentials, can only be read with a session token.', a: [['type', 'imds']], h: ['imds'] },
      { c: 'Turn on EBS encryption by default for the account and Region, so every new volume is encrypted.', a: [['imds', 'ebs']], h: ['ebs'] },
      { c: 'No public IP: admins connect with Session Manager.', a: [['ebs', 'noip']], h: ['noip'] },
      { c: 'An instance profile gives the instance an IAM role, so its apps get temporary credentials and need no access keys.', a: [['noip', 'prof']], h: ['prof'] },
      { c: 'Systems Manager Patch Manager installs updates on a schedule.', a: [['prof', 'patch']], h: ['patch'] },
      { c: 'AWS Backup takes scheduled backups and keeps them as long as the backup plan says.', a: [['patch', 'bak']], h: ['bak'] },
      { c: 'CloudWatch alarms, fed by the CloudWatch agent, warn about a disk filling up before users notice.', a: [['bak', 'cw']], h: ['cw'] },
      { c: 'Secrets Manager keeps database passwords out of code and configuration.', a: [['cw', 'sm']], h: ['sm'] },
      { c: 'So: right-sized, IMDSv2, encrypted, private, patched, backed up and watched.', ok: ['type', 'imds', 'ebs', 'noip', 'patch', 'bak'] }] }
];
// One list per track: the cloud you picked gets its own explainers, screens and tickets, and nothing from the others.
const VID_CACHE = {};
const vidExtra = [];   // other kinds of fix-it video register here: (track) => [videos]
function vidList() {
  const c = T0(); if (VID_CACHE[c]) return VID_CACHE[c];
  const lvOf = p => { const ls = MISSIONS.filter(m => mCons(m).includes(p)).map(m => LEVELS.indexOf(m.level)).filter(i => i >= 0); return LEVELS[ls.length ? Math.min(...ls) : 1]; };
  VID_CACHE[c] = EXPLAINERS.filter(x => x.track === c).map(x => ({ id: 'x:' + x.id, kind: 'explain', title: x.title, area: x.area, level: x.level, desc: x.desc, x }))
    .concat(CON_ALL.filter(p => prodTrack(p) === c).map(p => ({ id: 'w:' + p, kind: 'walk', title: CON[p].label, area: conGroupOf(p), level: lvOf(p), desc: CON[p].brief, p })))
    .concat(TICKETS.filter(t => (t.track || 'az') === c).map(t => ({ id: 'f:' + t.id, kind: 'fix', title: t.title, area: t.prov, level: t.level, desc: t.ticket, t })))
    .concat(...vidExtra.map(f => f(c)));
  return VID_CACHE[c];
}
// Where each screen lives, for the walkthroughs: the console's name, its address and the words to open it.
const V_PORTAL = { 'Microsoft Azure portal': ['portal.azure.com', 'Azure portal'], 'Microsoft Entra admin center': ['entra.microsoft.com', 'Microsoft Entra admin center'], 'Google Cloud console': ['console.cloud.google.com', 'Google Cloud console'],
  'Google Admin console': ['admin.google.com', 'Google Admin console'], 'Google Admin console and Google Cloud console': ['admin.google.com', 'Google Admin console'], 'AWS Management Console': ['console.aws.amazon.com', 'AWS Management Console'] };
function vPortal(p) {
  const t = CON[p].title || CLOUDS[CON[p].cloud].portal; const m = V_PORTAL[t];
  return m ? { name: t, url: m[0], short: m[1], open: 'Open the ' + m[1] + ' at ' + m[0] } : { name: t, url: '', short: t.split(',')[0] + ' app', open: 'Open ' + t.replace(/, opened from/, ' from') };
}
const vVerb = p => CON_GROUPS.identity && CON_GROUPS.identity.includes(p) ? 'Save' : 'Create';
const vDoneWord = p => vVerb(p) === 'Save' ? 'Saved' : 'Created';
const vList = a => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const vPath = s => String(s).replace(/\s+>\s+/g, ', then ');
const vFixSteps = t => sentences(vPath(loc(t.fix.portal)));
const vidById = id => vidList().find(v => v.id === id);

// ---------- beats ----------
const capDur = s => Math.min(14, Math.max(2.8, 1.3 + String(s).length / 15));
const sentences = s => String(s).replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+(?=["A-Z0-9])/).filter(Boolean);
function vidTimeline(beats) { let t = 0; beats.forEach(b => { b.dur = b.dur || capDur(b.cap); b.t0 = t; t += b.dur; }); return t; }
const vClone = f => JSON.parse(JSON.stringify(f));
function vValText(d, v) {
  if (d.type === 'chk') return v ? 'ticked' : 'not ticked';
  if (d.type === 'multi') return v.length ? v.map(x => loc(optName(d.opts, x))).join(', ') : 'nothing selected';
  if (d.opts) return '"' + loc(optName(d.opts, v)) + '"';
  return v === '' ? 'empty' : '"' + v + '"';
}
function vidWalk(p) {
  const P = CON[p]; const defs = conDefs(p); const rec = conRec(p); const f = conDefaults(p); const PT = vPortal(p); const B = [];
  B.push({ k: 'title', chap: 'The brief', cap: loc(P.label) + ': a walkthrough in the ' + PT.short + '.', dur: 4 });
  sentences(loc(P.brief)).forEach((s, i) => B.push({ k: 'brief', cap: s, i }));
  B.push({ k: 'form', chap: 'Where it lives', sec: P.secs[0][0], f: vClone(f), cap: PT.open + ', then go to ' + vPath(loc(P.crumb)) + '.' });
  P.secs.forEach(([sid, sl]) => {
    if (sid === 'review') return;
    let first = true;
    defs.filter(d => d.sec === sid).forEach(d => {
      if (d.show && !d.show(f)) return;
      if (JSON.stringify(f[d.k]) === JSON.stringify(rec[d.k])) return;
      const iss = conIssuesFor(p, f)[d.k]; const before = vClone(f); f[d.k] = vClone(rec[d.k]); const after = vClone(f);
      const lab = loc(d.label).replace(/\?$/, '');
      B.push({ k: 'form', chap: first ? sl : '', sec: sid, f: before, f2: after, focus: d.k, set: true, cap: (first ? sl + '. ' : '') + (iss ? lab + ': ' + loc(iss.msg) + '. ' : '') + (d.type === 'chk' ? (rec[d.k] ? 'Tick "' + loc(d.l) + '".' : 'Untick "' + loc(d.l) + '".') : 'Set ' + lab + ' to ' + vValText(d, rec[d.k]) + '.') });
      if (d.why) B.push({ k: 'form', sec: sid, f: after, focus: d.k, good: true, cap: loc(d.why) });
      first = false;
    });
  });
  const rules = P.rule(f); const verb = vVerb(p);
  B.push({ k: 'review', chap: 'Review', f: vClone(f), cap: 'Review: every check passes. ' + vList(rules.map(r => loc(r[0]))) + '.' });
  const lines = P.created(f).map(loc);
  B.push({ k: 'create', f: vClone(f), lines, cap: 'Press ' + verb + '. ' + lines[0] + '.', dur: Math.max(capDur(lines[0]) + 1, 2 + lines.length * 0.8) });
  P.acts.slice(0, 2).forEach((a, i) => { const r = P[a[0]](f); B.push({ k: 'act', chap: i ? '' : 'Put it to the test', label: loc(a[1]), res: r, cap: loc(a[1]) + '. ' + loc(r.title) + ': ' + r.lines.map(loc).join(' ') }); });
  B.push({ k: 'end', chap: 'Your turn', cap: 'Now do it yourself. The screen starts from the same unsafe values, and the checks tell you how you are doing.', try: { a: 'vTry', id: p }, dur: 5 });
  return B;
}
function vidFix(t) {
  const B = []; const ev = loc(t.evidence).split('\n');
  B.push({ k: 'title', chap: 'The ticket', cap: 'Fix it: ' + loc(t.title) + '. ' + (t.tr ? 'A troubleshooting lab case' : 'A ' + TK_PROV[t.prov] + ' ticket') + ' at ' + t.level + ' level.', dur: 4 });
  B.push({ k: 'ticket', cap: 'The ticket says: ' + loc(t.ticket).replace(/^"|"$/g, '') });
  B.push({ k: 'evidence', chap: 'The evidence', lines: ev, cap: 'Before changing anything, read the evidence. Look for the error, the scope and the time.', dur: Math.max(5, 2 + ev.length * 0.9) });
  B.push({ k: 'q', chap: 'What is wrong?', cap: loc(t.q) + ' Pause the video and choose before the answer appears.', dur: 7 });
  B.push({ k: 'answer', cap: 'The answer: ' + loc(t.opts[t.a]).replace(/\.$/, '') + '.' });
  sentences(loc(t.why)).forEach((s, i) => B.push({ k: 'why', chap: i ? '' : 'Why', i, cap: s }));
  vFixSteps(t).forEach((s, i) => B.push({ k: 'portal', chap: i ? '' : 'Fix it in the console', i, cap: s }));
  const code = loc(t.fix.cli);
  B.push({ k: 'cli', chap: 'Or from the command line', code, cap: 'The same from the command line. You can copy it from the ticket.', dur: Math.max(6, 2.5 + code.length / 45) });
  B.push(t.tr ? { k: 'end', chap: 'Your turn', cap: 'Now open the case in the troubleshooting lab and work through it yourself: the logs, the rules and the fix are waiting.', try: { a: 'trOpen', c: t.tr }, dur: 5 }
    : { k: 'end', chap: 'Your turn', cap: 'Now open the ticket yourself and work through it: the evidence and the fix are waiting.', try: { a: 'tutTicket', t: t.id }, dur: 5 });
  return B;
}
function vidExplain(x) {
  const B = [{ k: 'title', chap: 'Introduction', cap: x.title + '. ' + x.desc, dur: 5 }];
  let last = ''; x.beats.forEach((b, i) => { const n = (b.h || b.s || [])[0]; const ch = n && x.nodes[n] ? x.nodes[n][2] : i === 0 ? 'The idea' : ''; const chap = ch && ch !== last ? ch : ''; if (chap) last = ch; B.push({ k: 'dia', chap: i === 0 ? (chap || 'The idea') : chap, i, cap: b.c }); });
  B.push({ k: 'end', chap: 'Next', cap: x.mods && x.mods.length ? 'To go further, read the academy module, then try a mission on the same topic.' : 'Next, try a mission on the same topic.', try: { a: 'vMod', m: (x.mods || [])[0] || '' }, dur: 5 });
  return B;
}
const VID_BEATS = {};
function vidBeats(v) { const key = CTRY().key + ':' + v.id; if (!VID_BEATS[key]) { const B = v.kind === 'walk' ? vidWalk(v.p) : v.kind === 'fix' ? vidFix(v.t) : vidExplain(v.x); vidTimeline(B); VID_BEATS[key] = B; } return VID_BEATS[key]; }
const vidLen = v => { const B = vidBeats(v); const l = B[B.length - 1]; return l.t0 + l.dur; };
const vClock = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function vidChapters(B) { return B.map((b, i) => [b.chap, b.t0, i]).filter(c => c[0]); }
function vidTranscript(v) { return vidBeats(v).map(b => '[' + vClock(b.t0) + '] ' + b.cap).join('\n'); }

// ---------- drawing a frame ----------
function vFieldCtl(d, v) {
  if (d.type === 'chk') return `<span class="vchk ${v ? 'on' : ''}">${v ? '✓' : ''}</span> ${esc(loc(d.l))}`;
  if (d.type === 'multi') return d.opts.map(o => `<span class="vopt"><span class="vchk ${v.includes(o[0]) ? 'on' : ''}">${v.includes(o[0]) ? '✓' : ''}</span> ${esc(loc(o[1]))}</span>`).join('');
  if (d.type === 'radio') return d.opts.map(o => `<span class="vopt"><span class="vrad ${v === o[0] ? 'on' : ''}"></span> ${esc(loc(o[1]))}</span>`).join('');
  if (d.type === 'sel') return `<span class="vsel">${esc(loc(optName(d.opts, v)) || 'Not set')}<i>▾</i></span>`;
  return `<span class="vtxt"><span class="vv">${esc(String(v))}</span><i class="vcaret"></i></span>`;
}
function vDrawWalk(b, v) {
  const p = v.p; const P = CON[p]; const PT = vPortal(p);
  const top = `<div class="vs-top"><span class="pdot ${CON_DOT[P.cloud] || P.cloud}"></span><b>${esc(PT.name)}</b><span class="vs-url">${esc(PT.url)}</span></div><div class="vs-crumb">${esc(loc(P.crumb))}</div>`;
  if (b.k === 'title' || b.k === 'brief') {
    const bs = sentences(loc(P.brief));
    return top + `<div class="vs-card vs-briefcard"><small>${esc(VID_KIND1.walk)} · ${esc(TAB_NAME[conGroupOf(p)] || '')}</small><h2>${esc(loc(P.label))}</h2>${b.k === 'brief' ? `<p>${bs.map((s, i) => `<span class="${i === b.i ? 'on' : i < b.i ? 'past' : ''}">${esc(s)} </span>`).join('')}</p>` : `<p class="muted">${esc(PT.name)}</p>`}</div>`;
  }
  if (b.k === 'act') return top + `<div class="vs-body"><div class="vs-form"><h3>${esc(vDoneWord(p))}</h3><p class="muted">${esc(b.label)}</p><div class="simres ${b.res.lvl}"><div class="bhead"><h3 style="margin:0">${esc(loc(b.res.title))}</h3><span class="pill ${b.res.lvl}">${b.res.lvl === 'ok' ? 'Passed' : b.res.lvl === 'warn' ? 'Passed with risks' : 'Failed'}</span></div><ul class="log">${b.res.lines.map(l => `<li>${esc(loc(l))}</li>`).join('')}</ul></div></div>${vSide(p, b.f || conRec(p))}</div>`;
  if (b.k === 'end') return top + vEndCard(b);
  const f = b.f2 && VP.sub ? b.f2 : b.f; const iss = conIssuesFor(p, f);
  if (b.k === 'review' || b.k === 'create') {
    const defs = conDefs(p).filter(d => !d.show || d.show(f));
    const lines = b.k === 'create' ? `<ul class="vs-log">${b.lines.map((l, i) => `<li data-i="${i}" class="${i === 0 ? 'show' : ''}">${esc(l)}</li>`).join('')}</ul>` : '';
    return top + `<div class="vs-body"><div class="vs-form"><h3>${esc(P.secs[P.secs.length - 1][1])}</h3><div class="status ok">All checks pass.</div>${b.k === 'review' ? `<div class="kv vs-kv">${defs.map(d => `<span>${esc(loc(d.label))}</span><b>${esc(vValText(d, f[d.k]).replace(/^"|"$/g, ''))}</b>`).join('')}</div>` : lines}<div class="vs-btnrow"><span class="vs-btn primary" data-tgt="1">${esc(vVerb(p))}</span></div></div>${vSide(p, f)}</div>`;
  }
  const secs = P.secs; const fields = conDefs(p).filter(d => d.sec === b.sec && (!d.show || d.show(f)));
  return top + `<div class="vs-body"><nav class="vs-nav">${secs.map(([id, l]) => `<span class="${id === b.sec ? 'on' : ''}">${esc(l)}</span>`).join('')}</nav>
    <div class="vs-form" id="vsform"><h3>${esc((secs.find(s => s[0] === b.sec) || ['', ''])[1])}</h3>${fields.map(d => { const is = iss[d.k]; const on = d.k === b.focus; return `<div class="vf ${on ? 'on' : ''} ${on && b.good ? 'good' : ''} ${is ? is.lvl : ''}" data-k="${d.k}"><span class="vl">${esc(loc(d.label))}</span><span class="vctl ${d.type}">${vFieldCtl(d, f[d.k])}</span>${is ? `<span class="vmsg ${is.lvl}">${is.lvl === 'bad' ? '✕' : '!'} ${esc(loc(is.msg))}</span>` : ''}</div>`; }).join('')}</div>${vSide(p, f)}</div>`;
}
function vSide(p, f) { return `<aside class="vs-side"><h4>${esc(loc(CON[p].ruleTitle))}</h4><ul>${CON[p].rule(f).map(([n, ok]) => `<li class="${ok === 'ok' || ok === true ? 'ok' : ok === 'part' ? 'part' : 'no'}">${esc(loc(n))}</li>`).join('')}</ul></aside>`; }
function vEndCard(b) {
  const t = b.try || {}; const btn = t.a === 'vTry' ? `<button class="b primary" data-a="vTry" data-p="${t.id}">${icon('play')} Try it yourself</button>` : t.a === 'trOpen' ? `<button class="b primary" data-a="trOpen" data-c="${t.c}">${icon('play')} Open the case</button>` : t.a === 'tutTicket' ? `<button class="b primary" data-a="tutTicket" data-t="${t.t}">${icon('play')} Open the ticket</button>` : t.m ? `<button class="b primary" data-a="vMod" data-m="${t.m}">${icon('academy')} Read the module</button>` : '';
  const nx = vNextId(); return `<div class="vs-card vs-end"><h2>Your turn</h2><p>${esc(b.cap)}</p><div class="row" style="justify-content:center">${btn}${nx ? `<button class="b" data-a="vPick" data-id="${nx}">Next video</button>` : ''}<button class="b ghost" data-a="vReplay">Watch again</button></div></div>`;
}
function vDrawFix(b, v) {
  const t = v.t; const head = `<div class="vs-top"><span class="pdot fixdot"></span><b>${t.tr ? 'Troubleshooting lab case' : 'Fault ticket'}</b><span class="vs-url">${esc(TK_PROV[t.prov] || 'Troubleshooting lab')} · ${esc(t.level)}</span></div>`;
  if (b.k === 'title' || b.k === 'ticket') return head + `<div class="vs-card"><small>${esc(VID_KIND1.fix)}</small><h2>${esc(loc(t.title))}</h2>${b.k === 'ticket' ? `<p class="vs-quote"><span class="vv" data-full="${esc(loc(t.ticket))}"></span><i class="vcaret"></i></p>` : ''}</div>`;
  if (b.k === 'evidence') return head + `<div class="vs-term"><div class="vs-termhead">Evidence</div><pre>${b.lines.map((l, i) => `<span data-i="${i}">${esc(l)}\n</span>`).join('')}</pre></div>`;
  if (b.k === 'q' || b.k === 'answer') return head + `<div class="vs-card vs-qcard"><h3>${esc(loc(t.q))}</h3>${t.opts.map((o, i) => `<div class="vs-qo ${b.k === 'answer' ? (i === t.a ? 'right' : 'dim') : ''}"><b>${'ABCD'[i]}</b> ${esc(loc(o))}</div>`).join('')}${b.k === 'q' ? '<div class="vs-think"><i></i></div>' : ''}</div>`;
  if (b.k === 'why') { const ss = sentences(loc(t.why)); return head + `<div class="vs-card vs-qcard"><div class="vs-qo right"><b>✓</b> ${esc(loc(t.opts[t.a]))}</div><p class="vs-why">${ss.map((s, i) => `<span class="${i === b.i ? 'on' : i < b.i ? 'past' : ''}">${esc(s)} </span>`).join('')}</p></div>`; }
  if (b.k === 'portal') { const ss = vFixSteps(t); return head + `<div class="vs-card"><h3>In the console</h3><ol class="vs-steps">${ss.map((s, i) => `<li class="${i === b.i ? 'on' : i < b.i ? 'past' : ''}">${esc(s)}</li>`).join('')}</ol></div>`; }
  if (b.k === 'cli') return head + `<div class="vs-term"><div class="vs-termhead">Command line</div><pre><span class="vv" data-full="${esc(b.code)}"></span><i class="vcaret"></i></pre></div>`;
  return head + vEndCard(b);
}
const VXW = 290, VXH = 110;
const vxFit = (s, max, k) => Math.max(14, Math.min(max, Math.floor((VXW - 92) / (String(s).length * k))));
function vArrow(n1, n2) {
  const dx = n2[0] - n1[0], dy = n2[1] - n1[1]; const k = (hw, hh) => Math.min(hw / Math.max(Math.abs(dx), 1e-6), hh / Math.max(Math.abs(dy), 1e-6));
  const s = k(VXW / 2 + 8, VXH / 2 + 8); const e = k(VXW / 2 + 14, VXH / 2 + 14);
  return [n1[0] + dx * s, n1[1] + dy * s, n2[0] - dx * e, n2[1] - dy * e];
}
function vDrawExplain(b, v) {
  const x = v.x;
  if (b.k === 'title') return `<div class="vs-card vs-xtitle"><small>${esc(VID_KIND1.explain)} · ${esc(x.level)}</small><h2>${esc(x.title)}</h2><p>${esc(x.desc)}</p></div>`;
  if (b.k === 'end') return vEndCard(b);
  const upto = x.beats.slice(0, b.i + 1); const shown = new Set(); const arrows = []; const mark = {};
  upto.forEach((bb, j) => { (bb.s || []).forEach(n => shown.add(n)); (bb.a || []).forEach(a => { shown.add(a[0]); shown.add(a[1]); arrows.push({ a, fresh: j === b.i }); }); (bb.ok || []).forEach(n => { mark[n] = 'ok'; shown.add(n); }); (bb.bad || []).forEach(n => { mark[n] = 'bad'; shown.add(n); }); });
  const cur = x.beats[b.i]; const hi = new Set(cur.h || []);
  const prev = new Set(); upto.slice(0, -1).forEach(bb => { (bb.s || []).concat(bb.ok || [], bb.bad || []).forEach(n => prev.add(n)); (bb.a || []).forEach(a => { prev.add(a[0]); prev.add(a[1]); }); });
  const nodes = Object.entries(x.nodes).filter(([id]) => shown.has(id)).map(([id, n]) => { const fresh = !prev.has(id);
    return `<g class="vx-node ${hi.has(id) ? 'hi' : ''} ${mark[id] || ''} ${fresh ? 'fresh' : ''}" transform="translate(${n[0] - VXW / 2} ${n[1] - VXH / 2})"><rect width="${VXW}" height="${VXH}" rx="20"/><g transform="translate(20 31) scale(2)"><path class="vx-ic" d="${ICONS[n[4]] || ''}"/></g><text x="76" y="47" class="vx-l" style="font-size:${vxFit(n[2], 25, 0.58)}px">${esc(n[2])}</text><text x="76" y="80" class="vx-s" style="font-size:${vxFit(n[3], 19, 0.52)}px">${esc(n[3])}</text></g>`; }).join('');
  const arr = arrows.map(({ a, fresh }) => { const c = vArrow(x.nodes[a[0]], x.nodes[a[1]]); return `<line class="vx-arr ${fresh ? 'fresh' : ''}" x1="${c[0].toFixed(1)}" y1="${c[1].toFixed(1)}" x2="${c[2].toFixed(1)}" y2="${c[3].toFixed(1)}" marker-end="url(#vxm)"/>`; }).join('');
  return `<svg class="vx" viewBox="0 0 1000 560" role="img" aria-label="${esc(x.title)}"><defs><marker id="vxm" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z"/></marker></defs>${arr}${nodes}</svg>`;
}

// ---------- the player ----------
const VP = { id: '', key: '', beats: [], total: 0, t: 0, playing: false, raf: 0, last: 0, bi: -1, sub: 0, speaking: false, utter: null, drag: false, auto: false };
function vLoad(id) {
  const v = vidById(id); if (!v) return; const key = CTRY().key + ':' + id; if (VP.key === key && VP.beats.length) return;
  const keepT = VP.id === id ? VP.t : 0; vStop(); VP.id = id; VP.key = key; VP.beats = vidBeats(v); VP.total = vidLen(v); VP.t = Math.min(keepT, VP.total); VP.bi = -1; VP.sub = 0;
}
function vStop() { VP.playing = false; cancelAnimationFrame(VP.raf); vHush(); }
function vHush() { try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) { } VP.speaking = false; VP.utter = null; }
function vVoiceFor() { try { const vs = speechSynthesis.getVoices(); const want = CTRY().key === 'us' ? 'en-US' : 'en-GB'; return vs.find(x => x.lang === want && /natural|neural|online/i.test(x.name)) || vs.find(x => x.lang === want) || vs.find(x => /^en/i.test(x.lang)) || null; } catch (e) { return null; } }
function vSay(text) {
  vHush(); if (!vS().voice || !('speechSynthesis' in window)) return;
  try { const u = new SpeechSynthesisUtterance(text); u.lang = CTRY().key === 'us' ? 'en-US' : 'en-GB'; const vv = vVoiceFor(); if (vv) u.voice = vv; u.rate = Math.min(1.6, Math.max(0.7, vS().speed)); u.onend = u.onerror = () => { if (VP.utter === u) VP.speaking = false; }; VP.utter = u; VP.speaking = true; speechSynthesis.speak(u); } catch (e) { VP.speaking = false; }
}
function vPlay() {
  if (!VP.beats.length) return; if (VP.t >= VP.total - 0.05) { VP.t = 0; VP.bi = -1; }
  VP.playing = true; VP.last = performance.now(); const b = VP.beats[vBeatAt(VP.t)]; if (b) vSay(b.cap);
  cancelAnimationFrame(VP.raf); VP.raf = requestAnimationFrame(vTick); vUI();
}
function vPause() { vStop(); vUI(); }
const vBeatAt = t => { const B = VP.beats; let i = 0; while (i < B.length - 1 && B[i + 1].t0 <= t) i++; return i; };
function vTick(ts) {
  if (!VP.playing) return; if (!document.getElementById('vstage')) { vStop(); return; }
  const dt = Math.min(0.25, (ts - VP.last) / 1000) * vS().speed; VP.last = ts;
  const b = VP.beats[VP.bi]; const end = b ? b.t0 + b.dur : VP.total;
  let speakingNow = false; try { speakingNow = VP.speaking && speechSynthesis.speaking; } catch (e) { }
  if (!(vS().voice && speakingNow && VP.t + dt >= end - 0.05)) VP.t += dt;
  if (VP.t >= VP.total) { VP.t = VP.total; vDraw(); vEnded(); return; }
  vDraw(); VP.raf = requestAnimationFrame(vTick);
}
function vEnded() { VP.playing = false; vHush(); const st = vS(); st.watched[VP.id] = 1; save(); vUI(); const s = document.getElementById('vstage'); if (s) s.classList.add('ended'); }
function vDraw(force) {
  const st = document.getElementById('vstage'); if (!st || !VP.beats.length) return; const v = vidById(VP.id);
  const i = vBeatAt(VP.t); const b = VP.beats[i]; const prog = Math.max(0, Math.min(1, (VP.t - b.t0) / b.dur)); const sub = b.f2 && prog > 0.42 ? 1 : 0;
  if (i !== VP.bi || sub !== VP.sub || force) {
    const changed = i !== VP.bi; VP.bi = i; VP.sub = sub;
    const html = v.kind === 'walk' ? vDrawWalk(b, v) : v.kind === 'fix' ? vDrawFix(b, v) : vDrawExplain(b, v);
    const c = st.querySelector('.vs-content'); c.innerHTML = html; c.dataset.k = b.k; st.classList.toggle('atend', b.k === 'end');
    const cap = st.querySelector('.vs-cap'); cap.textContent = b.cap; cap.hidden = !vS().cc;
    if (changed && VP.playing && !force) vSay(b.cap);
    if (changed && sub === 0 && b.set) { const cur = st.querySelector('.vs-cursor'); if (cur) cur.classList.remove('click'); }
    if (sub === 1) { const cur = st.querySelector('.vs-cursor'); if (cur) { cur.classList.remove('click'); void cur.offsetWidth; cur.classList.add('click'); } }
    vAim(st, b); if (changed) vChapUI(i);
    if (vS().watched[VP.id] !== 1 && VP.t > VP.total * 0.9) { vS().watched[VP.id] = 1; save(); }
  }
  vAnim(st, b, prog);
  const tm = document.getElementById('vtime'); if (tm) tm.textContent = vClock(VP.t) + ' / ' + vClock(VP.total);
  const sk = document.getElementById('vseek'); if (sk && !VP.drag) { sk.value = Math.round(VP.t / VP.total * 1000); sk.style.setProperty('--pc', (VP.t / VP.total * 100).toFixed(2) + '%'); }
}
function vAnim(st, b, prog) {
  const typeIt = el => { if (!el) return; const full = el.dataset.full != null ? el.dataset.full : null; if (full == null) return; const n = Math.round(full.length * Math.min(1, prog / 0.75)); if (el.textContent.length !== n) el.textContent = full.slice(0, n); };
  if (b.k === 'ticket' || b.k === 'cli') typeIt(st.querySelector('.vs-content .vv[data-full]'));
  if (b.k === 'evidence' || b.k === 'create') { const items = st.querySelectorAll(b.k === 'evidence' ? '.vs-term pre span' : '.vs-log li'); const n = Math.ceil(items.length * Math.min(1, prog / 0.8 + 0.01)); items.forEach((el, j) => el.classList.toggle('show', j < n)); }
  if (b.k === 'form' && b.set && VP.sub === 1) { const el = st.querySelector('.vf.on .vtxt .vv'); if (el) { if (el.dataset.full == null) el.dataset.full = el.textContent; const p2 = Math.min(1, (prog - 0.42) / 0.35); const n = Math.round(el.dataset.full.length * p2); if (el.textContent.length !== n) el.textContent = el.dataset.full.slice(0, n); } }
  if (b.k === 'q') { const th = st.querySelector('.vs-think i'); if (th) th.style.width = (prog * 100).toFixed(1) + '%'; }
}
function vAim(st, b) {
  const cur = st.querySelector('.vs-cursor'); if (!cur) return;
  const tgt = st.querySelector('.vf.on .vctl') || st.querySelector('[data-tgt]');
  if (!tgt) { cur.classList.add('away'); return; }
  const form = st.querySelector('#vsform'); const fld = st.querySelector('.vf.on');
  if (form && fld) { const top = fld.offsetTop - form.offsetTop; if (top + fld.offsetHeight > form.scrollTop + form.clientHeight || top < form.scrollTop) form.scrollTop = Math.max(0, top - form.clientHeight / 3); }
  const r = tgt.getBoundingClientRect(); const s = st.getBoundingClientRect();
  cur.classList.remove('away'); cur.style.transform = `translate(${Math.round(r.left - s.left + Math.min(r.width * 0.25, 60))}px, ${Math.round(r.top - s.top + Math.min(r.height / 2, 18))}px)`;
}
function vSeekTo(t, quiet) { VP.t = Math.max(0, Math.min(VP.total, t)); const s = document.getElementById('vstage'); if (s) s.classList.remove('ended'); vDraw(true); if (VP.playing && !quiet && VP.beats[VP.bi]) vSay(VP.beats[VP.bi].cap); }
function vUI() {
  const pb = document.getElementById('vplay'); if (pb) { pb.innerHTML = icon(VP.playing ? 'pause' : 'play'); pb.setAttribute('aria-label', VP.playing ? 'Pause' : 'Play'); }
  const st = document.getElementById('vstage'); if (st) st.classList.toggle('playing', VP.playing);
  const cc = document.getElementById('vcc'); if (cc) cc.setAttribute('aria-pressed', String(!!vS().cc));
  const vo = document.getElementById('vvoice'); if (vo) vo.setAttribute('aria-pressed', String(!!vS().voice));
}
function vChapUI(i) { document.querySelectorAll('.vchaps button').forEach(el => { const j = +el.dataset.i; const B = VP.beats; let k = j; while (k + 1 < B.length && !B[k + 1].chap) k++; el.classList.toggle('on', i >= j && i <= k); }); document.querySelectorAll('.vtrans li').forEach(el => el.classList.toggle('on', +el.dataset.i === i)); }
function vBind() {
  const st = document.getElementById('vstage'); if (!st) return; vLoad(vS().cur);
  st.onkeydown = e => { if (e.key === ' ' || e.key === 'k') { e.preventDefault(); VP.playing ? vPause() : vPlay(); } else if (e.key === 'ArrowRight') { e.preventDefault(); vSeekTo(VP.t + 5); } else if (e.key === 'ArrowLeft') { e.preventDefault(); vSeekTo(VP.t - 5); } };
  vDraw(true); vUI();
  if (VP.auto) { VP.auto = false; vPlay(); } else if (VP.playing) { VP.last = performance.now(); cancelAnimationFrame(VP.raf); VP.raf = requestAnimationFrame(vTick); }
}
function vNextId() { const L = vFiltered(); const i = L.findIndex(v => v.id === VP.id); return i >= 0 && i < L.length - 1 ? L[i + 1].id : ''; }
function vFiltered() { const st = vS(); return vidList().filter(v => v.kind === st.kind && (st.area === 'all' || v.area === st.area)); }

// ---------- the view ----------
VIEWS.videos = () => {
  const st = vS(); const all = vidList(); const list = vFiltered(); if (!st.cur || !vidById(st.cur)) st.cur = (list[0] || all[0]).id;
  const v = vidById(st.cur); const B = vidBeats(v); const AN = VID_AREA();
  const areas = [...new Set(all.filter(x => x.kind === st.kind).map(x => x.area))];
  const watched = all.filter(x => st.watched[x.id]).length;
  after.push(vBind);
  return `<div class="page">
    <div class="bhead"><div><h1>Video tutorials</h1><p class="sub">${all.length} videos for the ${esc(CLOUDS[T0()].name)} track that play right here: ${all.filter(x => x.kind === 'explain').length} explainers, a walkthrough of every one of its ${all.filter(x => x.kind === 'walk').length} console screens, and ${all.filter(x => x.kind === 'fix').length} fix-it videos for its fault tickets${vidExtra.length ? ' and troubleshooting cases' : ''}. Each has chapters, captions, a transcript and an optional voice-over read by your device.</p></div><span class="pill info">${watched} of ${all.length} watched</span></div>
    <div class="vwrap">
      <div class="vplayer" id="vplayer">
        <div class="vstage" id="vstage" tabindex="0" aria-label="Video: ${esc(loc(v.title))}. Press space to play or pause."><div class="vs-content"></div><div class="vs-cursor away" aria-hidden="true"></div><div class="vs-cap" aria-live="polite"></div><button class="vs-big" data-a="vToggle" aria-label="Play">${icon('play')}</button></div>
        <div class="vctrl">
          <button class="vbtn" id="vplay" data-a="vToggle" aria-label="Play">${icon('play')}</button>
          <button class="vbtn" data-a="vBack" aria-label="Back 10 seconds">${icon('back')}</button>
          <button class="vbtn" data-a="vFwd" aria-label="Forward 10 seconds">${icon('fwd')}</button>
          <span class="vtime" id="vtime">0:00 / ${vClock(vidLen(v))}</span>
          <div class="vbar"><input type="range" id="vseek" min="0" max="1000" step="1" value="0" aria-label="Seek">${vidChapters(B).map(c => `<i style="left:${(c[1] / vidLen(v) * 100).toFixed(2)}%"></i>`).join('')}</div>
          <select id="vspeed" aria-label="Speed">${[0.75, 1, 1.25, 1.5].map(x => `<option value="${x}" ${+st.speed === x ? 'selected' : ''}>${x}×</option>`).join('')}</select>
          <button class="vbtn" id="vcc" data-a="vCC" aria-pressed="${!!st.cc}" aria-label="Captions">${icon('cc')}</button>
          <button class="vbtn" id="vvoice" data-a="vVoice" aria-pressed="${!!st.voice}" aria-label="Voice-over">${icon('vol')}</button>
          <button class="vbtn" data-a="vFull" aria-label="Full screen">${icon('full')}</button>
        </div>
      </div>
      <aside class="vside">
        <small class="muted">${esc(VID_KIND1[v.kind])} · ${esc(AN[v.area] || '')} · ${esc(v.level)} · ${vClock(vidLen(v))}</small>
        <h2 style="margin:4px 0 6px">${esc(loc(v.title))}</h2><p class="sub" style="margin:0 0 10px">${esc(loc(v.desc))}</p>
        <div class="vchaps"><h3>Chapters</h3>${vidChapters(B).map(c => `<button data-a="vChap" data-i="${c[2]}"><span>${vClock(c[1])}</span> ${esc(c[0])}</button>`).join('')}</div>
        ${'speechSynthesis' in window ? '' : '<p class="muted">Voice-over is not available in this browser: captions still work.</p>'}
      </aside>
    </div>
    <details class="vtrans block"><summary>Transcript</summary><ol>${B.map((b, i) => `<li data-i="${i}"><button class="linkb" data-a="vChap" data-i="${i}">${vClock(b.t0)}</button> ${esc(b.cap)}</li>`).join('')}</ol></details>
    <section class="block" style="margin-top:18px">
      <div class="seg" role="group" aria-label="Kind of video">${VID_KINDS.map(([k, l]) => `<button class="${st.kind === k ? 'on' : ''}" data-a="vKind" data-k="${k}">${esc(l)} <small>${all.filter(x => x.kind === k).length}</small></button>`).join('')}</div>
      <div class="vchips"><button class="vchip ${st.area === 'all' ? 'on' : ''}" data-a="vArea" data-k="all">All areas</button>${areas.map(a => `<button class="vchip ${st.area === a ? 'on' : ''}" data-a="vArea" data-k="${a}">${esc(AN[a] || a)}</button>`).join('')}</div>
      <div class="vgrid">${list.map(x => `<button class="vcard ${x.id === v.id ? 'on' : ''}" data-a="vPick" data-id="${x.id}"><span class="vthumb ${x.kind} ${x.kind === 'walk' ? 'p-' + (CON_DOT[CON[x.p].cloud] || CON[x.p].cloud) : ''}">${icon(x.kind === 'walk' ? 'play' : x.kind === 'fix' ? 'alert' : 'videos')}<em>${vClock(vidLen(x))}</em>${st.watched[x.id] ? '<b class="vseen">✓ Watched</b>' : ''}</span><span class="vct"><b>${esc(loc(x.title))}</b><small>${esc(AN[x.area] || '')} · ${esc(x.level)}</small></span></button>`).join('')}</div>
    </section>
  </div>`;
};
function vidForModule(mid) { const x = EXPLAINERS.find(e => e.track === T0() && (e.mods || []).includes(mid)); return x ? `<p><button class="b sm" data-a="vGo" data-id="x:${x.id}">${icon('play')} Watch the explainer: ${esc(x.title)}</button></p>` : ''; }
Object.assign(ACT, {
  vPick: el => { vS().cur = el.dataset.id; VP.auto = true; render(); const p = document.getElementById('vplayer'); if (p && p.getBoundingClientRect().top < 0) p.scrollIntoView({ behavior: 'smooth' }); },
  vGo: el => { const v = vidById(el.dataset.id); if (!v) return; const st = vS(); st.cur = v.id; st.kind = v.kind; st.area = 'all'; VP.auto = true; go('videos'); },
  vKind: el => { const st = vS(); st.kind = el.dataset.k; st.area = 'all'; render(); },
  vArea: el => { vS().area = el.dataset.k; render(); },
  vToggle: () => { VP.playing ? vPause() : vPlay(); },
  vBack: () => vSeekTo(VP.t - 10),
  vFwd: () => vSeekTo(VP.t + 10),
  vChap: el => { const b = VP.beats[+el.dataset.i]; if (b) { vSeekTo(b.t0 + 0.01); if (!VP.playing) vPlay(); } },
  vCC: () => { const st = vS(); st.cc = !st.cc; save(); const c = document.querySelector('.vs-cap'); if (c) c.hidden = !st.cc; vUI(); },
  vVoice: () => { const st = vS(); st.voice = !st.voice; save(); if (st.voice && VP.playing && VP.beats[VP.bi]) vSay(VP.beats[VP.bi].cap); else vHush(); vUI(); toast(st.voice ? 'Voice-over on: read by your device' : 'Voice-over off'); },
  vFull: () => { const p = document.getElementById('vplayer'); if (!p) return; try { if (document.fullscreenElement) document.exitFullscreen(); else if (p.requestFullscreen) p.requestFullscreen(); else toast('Full screen is not available here'); } catch (e) { toast('Full screen is not available here'); } },
  vReplay: () => { vSeekTo(0); vPlay(); },
  vTry: el => { const p = el.dataset.p; const g = conGroupOf(p); vStop(); S.con.pick[g] = p; go(g); },
  vMod: el => { vStop(); if (el.dataset.m) S.mod = el.dataset.m; go(el.dataset.m ? 'academy' : 'missions'); }
});
ON_CHANGE.push(el => { if (el.id === 'vseek') { VP.drag = false; vSeekTo(+el.value / 1000 * VP.total); return true; } if (el.id === 'vspeed') { vS().speed = +el.value || 1; save(); if (VP.playing && VP.beats[VP.bi]) vSay(VP.beats[VP.bi].cap); return true; } return false; });
ON_INPUT.push(el => { if (el.id === 'vseek') { VP.drag = true; vHush(); vSeekTo(+el.value / 1000 * VP.total, true); el.style.setProperty('--pc', (+el.value / 10).toFixed(1) + '%'); return true; } return false; });
document.addEventListener('fullscreenchange', () => { setTimeout(() => { const st = document.getElementById('vstage'); if (st) { VP.bi = -1; vDraw(true); } }, 120); });
window.addEventListener('resize', () => { const st = document.getElementById('vstage'); if (st && VP.beats[VP.bi]) vAim(st, VP.beats[VP.bi]); });
