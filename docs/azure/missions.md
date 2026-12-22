# 8/24 Elite Cloud Admin Lab: the Azure missions

Names follow the UK version of the lab (UK South, contoso.co.uk). Switch the lab to the US for East US names.

74 client briefs for the Azure track. Start a mission in the Missions tab, work in the tab it names, and the checklist ticks itself. Hints and worked solutions are in the lab. [Back to the Azure track](README.md).

| Level | Missions |
|---|---|
| Basic | 24 |
| Intermediate | 23 |
| Advanced | 19 |
| Expert | 8 |

## Basic (24)

| # | Mission | Where | Client |
|---|---|---|---|
| 1 | Your first resource group | Build it | Accountancy practice, London, 40 staff |
| 2 | Production, not the sandbox | Build it | Marketing agency, Manchester, 60 staff |
| 3 | Know before the money runs out | Build it | Housing charity, London |
| 4 | A storage account that deploys first time | Storage | Estate agents, Manchester, 35 staff |
| 5 | Close the public door | Storage | Dental group, London, 150 staff |
| 6 | Cool for files nobody opens | Storage | Architecture practice, London, 45 staff |
| 7 | Your first virtual network | Network | Accountancy practice, London, 40 staff |
| 8 | A range that does not clash | Network | Estate agents, Manchester, 90 staff |
| 9 | Only the gateway gets in | Network | Online retailer, London |
| 10 | Your first Azure VM | Compute | Dental group, Manchester, 60 staff |
| 11 | Right-size the report server | Compute | Recruitment agency, London, 70 staff |
| 12 | Wake the right person, not everyone | Compute | Accountancy practice, London |
| 13 | Patch on Wednesday night, not Monday morning | Compute | Accountancy practice, London |
| 14 | Your first key vault | Secrets | Charity, Manchester, 80 staff |
| 15 | Developers out of the production vault | Secrets | Software house, London, 110 staff |
| 16 | A safe first day | Identity & PIM | Finance team, London |
| 17 | Keep what the manager needs | Identity & PIM | Sales team, London |
| 18 | A profile dynamic groups can use | Identity & PIM | Finance team, London |
| 19 | The guest who could grant access | Access | Law firm, London |
| 20 | Even Owners slip | Access | Housing association, Manchester |
| 21 | A public container on a private account | Access | Travel company, Manchester |
| 22 | Your first az commands | CLI lab | Accountancy practice, London |
| 23 | Check, then lock | CLI lab | School trust, Manchester |
| 24 | First tickets of the shift | Troubleshooting lab | Finance team, London |

### Your first resource group

_Basic, Build it. Accountancy practice, London, 40 staff._

The practice is moving its document archive to Azure. The partner wants it done properly from day one: in production, in UK South, and named so anyone can tell what it is and where it runs.

The brief:

- Use the production subscription
- Create it in UK South
- Name it to the standard: rg-<workload>-<environment>-<region>

> The subscription you pick decides the policies, budgets and access the group inherits.

### Production, not the sandbox

_Basic, Build it. Marketing agency, Manchester, 60 staff._

The archive was built in the sandbox subscription "to try it out" and now holds real contracts. The sandbox has no production policies, and nobody gets an alert when spending climbs.

The brief:

- In the production subscription
- An alert before the bill surprises anyone

> Subscriptions are boundaries for policy, access and billing. Resources can be moved between them, but it is far easier to build in the right one.

### Know before the money runs out

_Basic, Build it. Housing charity, London._

Last quarter a forgotten test environment doubled the bill, and nobody noticed for six weeks. Finance has approved £2,000 a month for sub-prod: set up the warnings.

The brief:

- Counts everything in sub-prod
- A warning at 80% of actual spend
- A warning when the month is forecast to go over
- Alerts to a team mailbox

> Budgets only warn. Make the warnings early, based on the forecast, and sent to people who can act.

### A storage account that deploys first time

_Basic, Storage. Estate agents, Manchester, 35 staff._

The deployment keeps failing with "name is invalid". The owner also wants the files to survive a datacentre failure and stay in the UK.

The brief:

- A valid storage account name
- In UK South
- Survives the loss of one datacentre

> LRS keeps three copies in one datacentre; ZRS spreads them over three availability zones.

### Close the public door

_Basic, Storage. Dental group, London, 150 staff._

A security scan says the patient-letters storage account is reachable from anywhere and could have public containers. The practice manager wants both closed today.

The brief:

- No container can ever be made public
- Only the office and the app network can connect

> Two separate doors: anonymous access is about identity, public network access is about where traffic comes from.

### Cool for files nobody opens

_Basic, Storage. Architecture practice, London, 45 staff._

Old drawings are written once and opened a few times a year, but they sit on the Hot tier and are the biggest line on the bill. The account has no tags either.

The brief:

- A cheaper tier for rarely read files
- env, owner and costcentre tags

> Cool storage costs less to keep and more to read, with a 30-day minimum. Lifecycle management can move older blobs on to Cold or Archive automatically.

### Your first virtual network

_Basic, Network. Accountancy practice, London, 40 staff._

The practice is moving its report servers to Azure. Before any server is built, it needs a network: in the UK, named to the standard, using the range IT reserved for Finance, with a subnet for the servers.

The brief:

- In UK South or UK West
- Named vnet-<workload>-<environment>-<region>
- 10.20.0.0/16, with a subnet for the servers

> A virtual network sits in one region and one subscription. The VMs and private endpoints that join it must be in the same region.

### A range that does not clash

_Basic, Network. Estate agents, Manchester, 90 staff._

The portal suggested 10.0.0.0/16 and someone accepted it. The office network already uses that range, so the VPN will never route to the new servers.

The brief:

- Use the range reserved for Finance
- Nothing overlaps the office or the VPN

> Overlapping ranges cannot be peered or routed over a VPN. Keep a simple register of every range in use: offices, cloud networks and partners.

### Only the gateway gets in

_Basic, Network. Online retailer, London._

The web servers are moving behind an application gateway. The change window is tonight: add the one rule that lets the gateway in on HTTPS, and nothing else.

The brief:

- Source: the gateway subnet only
- HTTPS to the web subnet only
- Before the deny-all rule at 4000
- A name and a description that say why

> One precise allow above a deny-all is easier to read, and to audit, than a broad allow.

### Your first Azure VM

_Basic, Compute. Dental group, Manchester, 60 staff._

Finance needs a reporting server. The last one was built from an old image, with a long name and RDP open "just for setup". Build this one properly.

The brief:

- A supported version of Windows
- Not reachable from the internet
- A name that fits the 15-character limit

> Windows Server 2016 leaves extended support in January 2027. Build new servers on Windows Server 2025.

### Right-size the report server

_Basic, Compute. Recruitment agency, London, 70 staff._

The supplier's spec says 4 vCPUs and 16 GiB. Someone picked an E16s "to be safe", at several times the cost, and the server has no tags, so Finance cannot see the bill.

The brief:

- 4 vCPUs and 16 GiB, as the spec says
- Finance can see what it costs

> A VM can be resized later with a restart. Start at the spec and let Azure Advisor suggest changes once real usage is in.

### Wake the right person, not everyone

_Basic, Compute. Accountancy practice, London._

Last month the finance server ran flat out for a whole evening and nobody knew until the morning. Set up an alert that pages on-call for real problems, and ignores the nightly backup.

The brief:

- Average CPU over 15 minutes
- On-call is paged
- It closes by itself

> Alert on sustained symptoms, send them to someone who can act, and give them a runbook.

### Patch on Wednesday night, not Monday morning

_Basic, Compute. Accountancy practice, London._

Last month, updates restarted the Finance servers at 09:30 on a Monday. Set up a proper schedule, for every Finance VM, including the ones still to be built.

The brief:

- Wednesday 02:00, a 3-hour window
- Every VM tagged patchgroup = finance-wed
- Critical and security updates, restart if needed
- VMs set to Customer Managed Schedules

> A schedule does nothing unless the VMs' patch orchestration lets it run.

### Your first key vault

_Basic, Secrets. Charity, Manchester, 80 staff._

The finance app keeps its database password in a config file. It is moving to Key Vault, and the vault needs to be named properly, impossible to purge and not open to the whole internet.

The brief:

- Named kv-<workload>-<environment>
- Nobody can purge it early
- Selected networks only

> Soft delete is always on. Purge protection stops anyone, even an administrator, destroying deleted secrets before the retention period ends.

### Developers out of the production vault

_Basic, Secrets. Software house, London, 110 staff._

Developers were given Key Vault Secrets Officer on production "to debug", and every IT admin has Key Vault Administrator. Only the app should read the password, and only the platform team should manage it.

The brief:

- No developer access
- No blanket access for IT-Admins
- The app can still read, and the platform team can manage

> Key Vault Secrets User reads values; Secrets Officer can also change and delete them. When people genuinely need access, give it through PIM.

### A safe first day

_Basic, Identity & PIM. Finance team, London._

Priya starts on Monday. Last time a new starter had no mailbox for three days, and the time before that someone was copied into the admin group by accident.

The brief:

- No shared starter password
- A licence she can actually receive
- The right groups, without admin rights

> Copying another user copies their mistakes. Give the groups for the role.

### Keep what the manager needs

_Basic, Identity & PIM. Sales team, London._

A leaver's account was deleted on their last day, and six weeks later their manager needed a customer's emails. This time, keep the data and keep a record.

The brief:

- Mailbox kept for the manager
- Every step recorded in the ticket

> Deleted users can be restored for 30 days, then the mailbox and OneDrive go with them.

### A profile dynamic groups can use

_Basic, Identity & PIM. Finance team, London._

Finance's dynamic group adds anyone whose department is Finance. Priya's account was created with only a name, so on day one she has no Finance apps, and her access review will have nobody to ask.

The brief:

- Department set
- Job title set
- Manager set

> Dynamic groups, licences and access reviews all run on profile data. A starter form that HR fills in, synced from the HR system, keeps it reliable.

### The guest who could grant access

_Basic, Access. Law firm, London._

A partner auditor was made Owner of the Finance resource group "temporarily" in March. They still need to see the resources, nothing more.

The brief:

- The guest cannot grant access or change anything
- The guest can still see the resource group
- No serious risks in Azure

> Owner includes granting access. A guest with Owner can invite anyone.

### Even Owners slip

_Basic, Access. Housing association, Manchester._

In the old tenant a platform engineer deleted the wrong resource group at 17:55 on a Friday. The engineers need to keep their Owner role, but nobody should be able to delete the Finance group in one click.

The brief:

- The platform team cannot delete the Finance resource group
- They can still see and manage it

> Locks apply to everyone. Removing one is a deliberate, logged act.

### A public container on a private account

_Basic, Access. Travel company, Manchester._

Marketing set a container to public read so a supplier could download brochures, and someone then allowed anonymous access on the account. The same account holds payroll exports.

The brief:

- Nobody on the internet can read the files
- The public setting removed from the container
- Anonymous access off on the account

> Turning anonymous access off on the account overrides every container setting. Share single files with a short user delegation SAS instead.

### Your first az commands

_Basic, CLI lab. Accountancy practice, London._

The partner wants the new resource group created the same way every time, so it can go in a script. Start by getting the context right.

The brief:

- Production selected
- The tagged resource group created

### Check, then lock

_Basic, CLI lab. School trust, Manchester._

Before go-live, the change board wants to see who has access to the archive, and a delete lock on its resource group, done from commands they can rerun.

The brief:

- Role assignments listed
- Delete lock on the resource group

> Locks can sit on a subscription, a resource group or a single resource, and they apply to everything below them.

### First tickets of the shift

_Basic, Troubleshooting lab. Finance team, London._

Two tickets are waiting from Finance: a team that can see the archive but not open it, and a VM nobody can reach since last night's change. Close both, with evidence.

The brief:

- For each case: find the evidence
- Name the cause
- Fix it, and let the estate prove it

> Read the log that recorded the failure before you change anything: it usually names the role or the rule.

## Intermediate (23)

| # | Mission | Where | Client |
|---|---|---|---|
| 1 | Guardrails before go-live | Build it | Housing association, Manchester, 300 staff |
| 2 | Entra ID only | Storage | Logistics firm, Manchester, 500 staff |
| 3 | No copies to strangers | Storage | Media agency, London, 130 staff |
| 4 | Seven years, as cheaply as possible | Storage | Finance team, London |
| 5 | RDP is open to the internet | Network | Construction firm, London, 250 staff |
| 6 | Windows Update cannot get out | Network | Logistics firm, Manchester, 500 staff |
| 7 | No public door to the invoices | Network | Online retailer, London |
| 8 | Backup that works with Trusted launch | Compute | Housing association, Manchester, 300 staff |
| 9 | Patch Tuesday without heroics | Compute | Manufacturer, Manchester, 650 staff |
| 10 | Backups that survive ransomware | Compute | Accountancy practice, Manchester |
| 11 | Access policies or Azure RBAC? | Secrets | Hotel group, London, 900 staff |
| 12 | Who read the password? | Secrets | Credit union, Manchester, 140 staff |
| 13 | No exclusions "for now" | Identity & PIM | Finance team, Manchester |
| 14 | A hostile leaver | Identity & PIM | Platform team |
| 15 | No standing Owners | Identity & PIM | Insurance broker, London |
| 16 | Passwordless from day one | Identity & PIM | Opticians, Manchester, 200 staff |
| 17 | Admins that phishing cannot fool | Identity & PIM | Law firm, London |
| 18 | Read the files, not the keys | Access | Accountancy firm, Manchester |
| 19 | Developers out of production | Access | Online retailer, London |
| 20 | A secure storage account in two commands | CLI lab | Logistics firm, Manchester |
| 21 | Why can Priya not open the contracts? | CLI lab | Finance team, London |
| 22 | RDP from Bastion only, as code | CLI lab | Insurance broker, London |
| 23 | A vault and one reader, from the command line | CLI lab | Software house, Manchester |

### Guardrails before go-live

_Intermediate, Build it. Housing association, Manchester, 300 staff._

Last quarter a test resource group was deleted by mistake, and a storage account turned up in another country. Before Finance moves anything in, the CTO wants guardrails on the new group: no accidental deletes, the UK regions only, and an alert before the bill surprises anyone.

The brief:

- A lock that stops deletes but not everyday work
- Only UK South and UK West allowed
- An alert on spend

> Locks beat roles: even an Owner cannot delete until the lock is removed, and removing it is logged.

### Entra ID only

_Intermediate, Storage. Logistics firm, Manchester, 500 staff._

An old connection string with the account key turned up in a supplier's email. Security wants every request to come from a real identity with MFA and Conditional Access, and the portal to stop using keys too.

The brief:

- Account keys no longer work
- The portal uses people's own Entra ID

> Check first: Azure Monitor shows requests by authorisation type, so you can see what still uses Shared Key before you turn it off.

### No copies to strangers

_Intermediate, Storage. Media agency, London, 130 staff._

Security found a script copying blobs from the archive to a storage account in another company's tenant. The account also accepts connections from any network.

The brief:

- Server-side copies only within your own tenant or network
- Not open to every network
- No problems left

> Permitted scope for copy operations limits server-side copies to accounts in the same Entra tenant, or to accounts with a private endpoint in the same virtual network.

### Seven years, as cheaply as possible

_Intermediate, Storage. Finance team, London._

The storage bill grows every month, and the auditors want proof that invoices are kept for seven years and then removed. Write the lifecycle rule, for invoices only.

The brief:

- Invoices only, not the contracts
- Cool after a month, Archive later
- Deleted after seven years, not before
- Old versions tidied

> Scope every lifecycle rule with a filter: a rule for all blobs is a delete button for the whole account.

### RDP is open to the internet

_Intermediate, Network. Construction firm, London, 250 staff._

An external scan found RDP answering on the finance servers' public IP addresses. The board wants it closed today, and the admins still need a way in.

The brief:

- No RDP from the internet
- Admins still have a way in
- No public IPs on the servers

> Bastion needs a subnet named exactly AzureBastionSubnet, /26 or larger. The servers then need no public IP at all.

### Windows Update cannot get out

_Intermediate, Network. Logistics firm, Manchester, 500 staff._

The network was created this year, so its subnets are private by default. The new servers cannot reach Windows Update, and someone suggests simply turning the private subnet setting off.

The brief:

- Servers can reach updates
- The subnet stays private
- One predictable public address for outbound traffic

> Virtual networks created after 31 March 2026 default to private subnets. Plan an explicit way out, such as a NAT gateway or a firewall.

### No public door to the invoices

_Intermediate, Network. Online retailer, London._

A penetration test found stfinarchprod01 answering on the internet. The app only ever reads it from vnet-prod, so give it a private address and shut the public door.

The brief:

- An endpoint for the blob service in vnet-prod
- The usual name resolves to the private address
- Public network access disabled

> A private endpoint only helps when DNS sends the app to it. Check the name resolves privately before you close the public door.

### Backup that works with Trusted launch

_Intermediate, Compute. Housing association, Manchester, 300 staff._

The Standard backup policy would not configure on the new server, so someone switched it to the Standard security type to make the error go away.

The brief:

- Trusted launch back on
- Backed up with a policy that supports it
- No problems left

> In the portal, Trusted launch VMs are backed up with the Enhanced policy, which also allows several backups a day. Test a restore, not just the backup job.

### Patch Tuesday without heroics

_Intermediate, Compute. Manufacturer, Manchester, 650 staff._

The last audit found servers six months behind on updates, because patching depended on one person remembering. It also flagged that temp disks and caches were not encrypted.

The brief:

- Updates assessed and installed on a schedule
- Temp disk and caches encrypted

> With periodic assessment on, Update Manager checks for missing updates every 24 hours and installs them in the maintenance windows you set.

### Backups that survive ransomware

_Intermediate, Compute. Accountancy practice, Manchester._

The cyber insurer's questionnaire asks: could an attacker with your backup admin's password delete your backups? For the Finance server, make the honest answer no.

The brief:

- A restore point every 4 hours
- A year of month-end points
- Backups no admin can delete early
- Restorable in UK West at any time

> Backups are the attacker's first target. Locked immutability, always-on soft delete and a second approver make them worth having.

### Access policies or Azure RBAC?

_Intermediate, Secrets. Hotel group, London, 900 staff._

An old template still builds vaults with access policies, so anyone who can change the vault can grant themselves access. Security wants one access model across Azure, with PIM for admins.

The brief:

- Azure RBAC as the permission model
- No problems left

> New vaults use Azure RBAC by default from API version 2026-02-01. With RBAC on, access policies are ignored, so create the role assignments before you switch an existing vault.

### Who read the password?

_Intermediate, Secrets. Credit union, Manchester, 140 staff._

Auditors ask who read the database password last quarter. Nobody can say, and the secret has no expiry date, so nothing has ever prompted a rotation.

The brief:

- Every read logged
- An expiry date that prompts a rotation

> Key Vault records nothing about reads until you add a diagnostic setting. Send the AuditEvent logs to Log Analytics and keep them as long as the auditors ask.

### No exclusions "for now"

_Intermediate, Identity & PIM. Finance team, Manchester._

To "help her settle in", someone excluded the new starter from the MFA policy and made her a User Administrator so she could reset her own team's passwords.

The brief:

- Covered by the MFA policy from day one
- A way to register MFA on her first morning
- No directory roles

> A Temporary Access Pass lets someone sign in once and register strong methods, without ever knowing a password.

### A hostile leaver

_Intermediate, Identity & PIM. Platform team._

Sam had Owner on the production subscription and left angry at 15:00. HR wants confirmation by 16:00 that every way back in is closed.

The brief:

- He cannot sign in
- Open sessions are ended
- Secrets he knew are changed
- Direct role assignments and his apps found

> Blocking sign-in stops new sign-ins; revoking sessions ends the ones already open. You need both.

### No standing Owners

_Intermediate, Identity & PIM. Insurance broker, London._

The auditors found four engineers with permanent Owner on production. The CIO wants Owner switched off until someone needs it, and a reason recorded every time.

The brief:

- Eligible, not active
- MFA at every activation
- A reason and a ticket number each time
- Activations of four hours or less

> Eligible assignments turn standing access into access on request, and PIM records who activated, when and why.

### Passwordless from day one

_Intermediate, Identity & PIM. Opticians, Manchester, 200 staff._

New starters still get Welcome123! by text, and their first job is a helpdesk call to set up MFA. The IT manager wants the first sign-in to set up strong authentication with no password to share.

The brief:

- No shared password
- A Temporary Access Pass for the first sign-in
- Covered by the MFA policy from day one

> A Temporary Access Pass is a time-limited passcode that lets a starter sign in once and register MFA or a passkey, without ever knowing a password.

### Admins that phishing cannot fool

_Intermediate, Identity & PIM. Law firm, London._

A firm down the road lost its tenant to a phishing page that relayed MFA prompts. Your admins have all registered passkeys or security keys, and report-only mode has been quiet for two weeks. Switch the protection on properly.

The brief:

- Admin roles only
- Emergency access accounts excluded
- Every resource
- Phishing-resistant MFA, switched on

> Push approvals and codes can be relayed; passkeys cannot. Always keep the emergency access accounts outside the policy.

### Read the files, not the keys

_Intermediate, Access. Accountancy firm, Manchester._

Finance-Analysts were given Contributor on the storage account "so they can open the contracts". Security points out that means they can change settings and read everything through the keys.

The brief:

- Analysts can read the files
- They cannot list keys or change the account
- Keys stop working for everyone

> Management roles act on the resource; data roles act on the files. Turning off Shared Key closes the back door for good.

### Developers out of production

_Intermediate, Access. Online retailer, London._

Web-Developers have Contributor on the whole production subscription, from a launch weekend two years ago. They should build freely in sub-dev and not touch production.

The brief:

- Developers cannot change the Finance resources
- Developers can build in rg-web-dev

> Assign at the narrowest scope that does the job: subscription-wide roles reach every group in it, now and later.

### A secure storage account in two commands

_Intermediate, CLI lab. Logistics firm, Manchester._

The team wants the secure storage settings as code, not clicks: create the account, then switch on recovery.

The brief:

- Account created with the security flags
- Soft delete and versioning on

### Why can Priya not open the contracts?

_Intermediate, CLI lab. Finance team, London._

Priya can see the storage account but every file says "you do not have permission". Find out why from the command line, then fix it for her whole team.

The brief:

- Her role assignments listed
- Finance-Analysts given the data role at the right scope

### RDP from Bastion only, as code

_Intermediate, CLI lab. Insurance broker, London._

Every new server subnet needs the same network security group rule. The team wants it as a command in the build script, not a portal click.

The brief:

- RDP allowed only from AzureBastionSubnet

> Leave gaps between rule priorities (100, 200, 300) so you can slot new rules in later without renumbering.

### A vault and one reader, from the command line

_Intermediate, CLI lab. Software house, Manchester._

The app team needs a production vault today. Build it with purge protection and Azure RBAC, then let the app's managed identity read secrets and nothing more.

The brief:

- Vault created with purge protection
- The app identity can read secrets

> Assign roles at the vault, not the resource group, so the app reads only its own vault's secrets.

## Advanced (19)

| # | Mission | Where | Client |
|---|---|---|---|
| 1 | Least privilege, and costs that land | Build it | Law firm, London, 220 staff |
| 2 | ReadOnly locked out the admins | Build it | University department, London, 400 staff |
| 3 | Data stays in the UK | Build it | Insurance group, Manchester |
| 4 | Two years of evidence | Build it | Building society, Manchester |
| 5 | Survive a regional disaster, keep contracts unaltered | Storage | Building society, London, 700 staff |
| 6 | Undo any mistake for two weeks | Storage | Housing developer, Manchester, 350 staff |
| 7 | Seven years, unalterable | Storage | Investment firm, Manchester |
| 8 | Storage traffic that stays private | Network | Insurance broker, London, 180 staff |
| 9 | Network go-live on Monday | Network | Pharmacy chain, London, 1,200 staff |
| 10 | Ready for ransomware | Compute | Law firm, London, 220 staff |
| 11 | One VM, and an SLA to match | Compute | Payroll bureau, London, 150 staff |
| 12 | An attacker with admin rights | Secrets | Wealth manager, London, 160 staff |
| 13 | A key Finance controls | Secrets | Insurance group, Manchester |
| 14 | A second pair of eyes at 02:00 | Identity & PIM | Building society, London |
| 15 | An app that could delete its own resource group | Access | Online retailer, London |
| 16 | User Access Administrator, given away | Access | Gym chain, London |
| 17 | Public link, the safe way | CLI lab | Dental group, London |
| 18 | Rebuild production from a script | CLI lab | Pharmacy chain, London |
| 19 | After the platform changes | Troubleshooting lab | Invoicing platform, Manchester |

### Least privilege, and costs that land

_Advanced, Build it. Law firm, London, 220 staff._

The app team asked for Owner "to save time", and half the tags went missing in the rush. The managing partner wants the platform team building, analysts reading the contracts and nothing more, and every penny of the archive in Finance's cost report, including the storage account inside the group.

The brief:

- No Owner for the app team
- Platform-Engineers can build; analysts can read the files
- Cost centre tag on the group, copied to resources inside it

> Tags never flow down by themselves. A Modify policy such as "Inherit a tag from the resource group if missing" does it.

### ReadOnly locked out the admins

_Advanced, Build it. University department, London, 400 staff._

After an accidental delete, someone put a ReadOnly lock on the resource group. Now nobody can restart a server or list the storage keys, and the nightly deployment fails.

The brief:

- Deletes still blocked
- Everyday changes work again
- No problems left

> ReadOnly blocks every write through Azure Resource Manager, including POST actions such as restarting a VM or listing storage keys. CanNotDelete stops deletes and lets work carry on.

### Data stays in the UK

_Advanced, Build it. Insurance group, Manchester._

The regulator has asked how the group stops data leaving the UK. Today the answer is "we ask people nicely". Make it a rule that every landing zone inherits.

The brief:

- Assigned where every landing zone, present and future, inherits it
- It blocks, not just reports
- Only the regions in the UK
- A message that tells people why

> Guardrails belong on management groups: subscriptions come and go, the hierarchy stays.

### Two years of evidence

_Advanced, Build it. Building society, Manchester._

The auditors asked who changed a firewall rule 14 months ago, and the Activity log only goes back 90 days. Make sure that never happens again, for every subscription.

The brief:

- Every Activity log category
- Sent to the security subscription's workspace
- Kept two years
- New subscriptions covered automatically

> Logs that the people being audited can delete are not evidence. Send them somewhere else, and keep them long enough.

### Survive a regional disaster, keep contracts unaltered

_Advanced, Storage. Building society, London, 700 staff._

The regulator wants the archive to survive the loss of the whole UK South region, deleted files recoverable for 30 days, and signed contracts that nobody, not even an administrator, can change or delete during their retention period.

The brief:

- A copy in UK West as well as across zones
- 30 days of blob soft delete
- Version-level immutability support on

> GZRS writes across three zones and copies to the paired region asynchronously, so the latest writes may be lost in a failover.

### Undo any mistake for two weeks

_Advanced, Storage. Housing developer, Manchester, 350 staff._

A user deleted a whole container of signed contracts, and another overwrote a lease with a draft. The board wants every mistake reversible for at least 14 days.

The brief:

- Deleted blobs recoverable for 14 days or more
- Deleted containers recoverable
- Overwrites can be rolled back
- Every storage check passes

> Soft delete covers deletes; versioning covers overwrites. Lifecycle rules can tidy old versions so they do not grow the bill for ever.

### Seven years, unalterable

_Advanced, Storage. Investment firm, Manchester._

The regulator's inspection is next month, and they will ask how you stop an insider deleting invoices. Show them a lock nobody can undo.

The brief:

- Time-based retention of seven years
- Nothing added to existing invoices
- The policy locked

> Test with an unlocked policy; lock it when you are sure, because locking cannot be undone.

### Storage traffic that stays private

_Advanced, Network. Insurance broker, London, 180 staff._

Auditors ask why the servers reach the archive storage account over its public endpoint. They want a private path, and a record of which server talked to what.

The brief:

- A subnet for private endpoints
- A private endpoint for the storage account
- Flow logs on
- Every network check passes

> A private endpoint only works if the name resolves to it: link the privatelink.blob.core.windows.net private DNS zone to the network.

### Network go-live on Monday

_Advanced, Network. Pharmacy chain, London, 1,200 staff._

The network goes live on Monday. Over the weekend the network team found a range clash, the servers sitting in the default subnet, no inbound filtering and admins planning to use a VPN client on every laptop. Fix it before the tunnel comes up.

The brief:

- The Finance range, 10.20.0.0/16
- Servers in their own subnet, not the default one
- Admins use Azure Bastion
- Every network check passes

> Separate subnets per tier let you filter between them with network security groups, and keep private endpoints and Bastion apart from servers.

### Ready for ransomware

_Advanced, Compute. Law firm, London, 220 staff._

A sister firm lost a week of work to ransomware that came in through RDP. The CISO wants this server hard to reach, backed up, patched and protected from boot.

The brief:

- No public IP and no open ports
- Backed up with the Enhanced policy
- Patched on a schedule
- Every server check passes

> Recovery is the real defence: backups the attacker cannot delete (soft delete and immutable vaults), and restores you have tested.

### One VM, and an SLA to match

_Advanced, Compute. Payroll bureau, London, 150 staff._

The finance director promised clients 99.9% availability for the payroll reports. There is only budget for one VM, which was built on the cheapest disk and size, with one tag.

The brief:

- Disks that qualify for the single-VM SLA
- Sized to the spec
- All three tags
- Every server check passes

> A single VM gets the 99.9% SLA only when its OS disk is Premium SSD and every data disk is Premium SSD, Premium SSD v2 or Ultra Disk. Two or more VMs across availability zones get 99.99%.

### An attacker with admin rights

_Advanced, Secrets. Wealth manager, London, 160 staff._

In a red-team exercise, a compromised admin account deleted and purged a test vault in two commands. Production must survive the same attack, keep deleted items for the full 90 days, and not be reachable from everywhere.

The brief:

- Purge protection on
- Deleted items kept for 90 days
- Selected networks only
- Every vault check passes

> The retention period (7 to 90 days) is set when the vault is created and cannot be changed later, and purge protection cannot be turned off. Decide both before the first deployment.

### A key Finance controls

_Advanced, Secrets. Insurance group, Manchester._

The auditors want proof that Finance, not Microsoft, controls the key protecting the invoice archive, that it rotates every year, and that nobody can purge it by mistake.

The brief:

- Purge protection on the vault
- An RSA key that rotates at least yearly
- The storage account picks up new versions
- Only the encryption role for its identity

> Customer-managed keys move the risk to you: if the key is lost, so is the data. Purge protection and least privilege are not optional.

### A second pair of eyes at 02:00

_Advanced, Identity & PIM. Building society, London._

PIM is on, but the only approver is the head of IT, assignments never end, and when MFA broke last month nobody could get in at all.

The brief:

- A group of named approvers
- Eligible and active assignments both end
- The security team told of every activation
- Two break-glass accounts outside PIM

> Approval only works if somebody answers at 02:00: name a group, not one person. Break-glass accounts are the way back in when PIM, MFA or Conditional Access fails.

### An app that could delete its own resource group

_Advanced, Access. Online retailer, London._

During a late-night deployment, the finance app's managed identity was given Contributor on the resource group. The app only ever reads and writes files in the archive.

The brief:

- The app cannot delete or change resources
- It cannot list the storage keys
- It can still read and write its files

> Give managed identities data roles on the one resource they use. Contributor on a group lets a compromised app delete everything in it.

### User Access Administrator, given away

_Advanced, Access. Gym chain, London._

To let the web team manage their own access, someone gave Web-Developers User Access Administrator on the production subscription. Finance-Analysts were given a data role on the whole subscription "so they stop asking".

The brief:

- Developers cannot grant access in production
- Analysts can still read the archive, and only the archive
- No warnings at all

> User Access Administrator can give anyone any role, including Owner. Data roles at a subscription reach every storage account in it, now and in future.

### Public link, the safe way

_Advanced, CLI lab. Dental group, London._

An old account still allows anonymous access "because the auditor needs a file". Close it, then give the auditor a link that expires, signed with your Entra ID.

The brief:

- Anonymous access off
- A three-day user delegation SAS

### Rebuild production from a script

_Advanced, CLI lab. Pharmacy chain, London._

The auditors want proof that production could be rebuilt the same way twice. Script it: the storage account, its recovery settings, the vault, the app's access and finally the lock.

The brief:

- Secure storage account
- Soft delete and versioning
- Vault with purge protection
- App can read secrets
- Delete lock

> A script is the first step to infrastructure as code. Bicep or Terraform go further: they describe the end state and show what will change before it does.

### After the platform changes

_Advanced, Troubleshooting lab. Invoicing platform, Manchester._

Two platform changes went in this week: key vaults moved to Azure RBAC, and storage moved behind private endpoints. Both broke something. Find out what, and fix it properly.

The brief:

- Fix the app that lost its secret
- Make the job use the private endpoint
- No shortcuts that undo the changes

> When a platform change breaks an app, fix the gap the change exposed, not the change.

## Expert (8)

| # | Mission | Where | Client |
|---|---|---|---|
| 1 | Guardrails that hold | Build it + Access | Housing association, Manchester |
| 2 | Capstone: the Finance archive, end to end | Build it + Storage + Network + Compute | Finance director, London |
| 3 | No public endpoint at all | Storage + Network | Law firm, London, 220 staff |
| 4 | A server nobody can reach from the internet | Network + Compute | Accountancy practice, London |
| 5 | No secrets in config files | Secrets + CLI lab | Logistics firm, Manchester |
| 6 | Owner on request, gone when they leave | Identity & PIM | Building society, London |
| 7 | The leaver who kept a key | Identity & PIM + Storage | Dental group, London |
| 8 | Guardrails and elevation, from the command line | CLI lab | Platform team |

### Guardrails that hold

_Expert, Build it + Access. Housing association, Manchester._

The resource group for the new rent system goes live tomorrow. Every guardrail must be on, the access estate must hold nothing dangerous, and a lock must stop even an Owner deleting it.

The brief:

- Every landing check passes
- Nothing red in the access estate
- A delete lock on rg-finance-archive-prod

> Policy, locks and budgets catch what roles cannot. A lock stops even an Owner, until someone with the right role removes the lock itself.

### Capstone: the Finance archive, end to end

_Expert, Build it + Storage + Network + Compute. Finance director, London._

Everything you have learnt in one build: the resource group, the storage account for the contracts, the network and the reporting server. The auditors will read every check.

The brief:

- Every landing check passes
- Every security check on the storage account
- Every network check
- Every server check

> This is the job: four screens, forty decisions, and every one of them on the record.

### No public endpoint at all

_Expert, Storage + Network. Law firm, London, 220 staff._

The insurer wants the contracts storage account to have no public endpoint whatsoever. Staff in the office will reach it over the VPN, and the servers through a private endpoint.

The brief:

- Public network access disabled
- A private endpoint for the account
- A private endpoint subnet and the private path to storage
- Nothing red on either screen

> With public access disabled, only private endpoints reach the account. The private DNS zone privatelink.blob.core.windows.net is what makes the usual name resolve to the private address.

### A server nobody can reach from the internet

_Expert, Network + Compute. Accountancy practice, London._

A reporting server for Finance, built from scratch on a new network. The penetration testers start on Monday and expect to find nothing listening on the internet.

The brief:

- Every server check passes
- Admins come in through Bastion
- A controlled way out for updates
- Inbound traffic filtered

> Nothing public: no public IP, no open port, Bastion for people and a NAT gateway for the server's own traffic out.

### No secrets in config files

_Expert, Secrets + CLI lab. Logistics firm, Manchester._

The finance app keeps its database password in a config file on the server. Move it into Key Vault, and give the app's managed identity read access to the secrets in that vault and nothing else.

The brief:

- A vault that passes every check
- The app reads secrets with its managed identity, on the vault only

> A managed identity gets its token from Entra ID with no secret of its own, and Key Vault Secrets User lets it read values and nothing more.

### Owner on request, gone when they leave

_Expert, Identity & PIM. Building society, London._

Raj is eligible for Owner and leaves on Friday. Make eligibility follow a group and demand a fresh phishing-resistant sign-in, then close Raj's leaver ticket so nothing of his survives.

The brief:

- Eligibility through the Azure-Platform-Admins group
- A fresh phishing-resistant sign-in to activate
- Leaver: out of the groups, eligible assignments removed
- Leaver: nothing red left

> When eligibility comes from a group, the leaver process removes it with everything else. An authentication context makes PIM demand a fresh strong sign-in, not one from this morning.

### The leaver who kept a key

_Expert, Identity & PIM + Storage. Dental group, London._

Sam left with a copy of a storage account key in his notes. Close his account properly, and make sure no key and no anonymous link opens the contracts any more.

The brief:

- Every leaver check passes
- Account keys turned off
- Anonymous access off

> Identity controls do nothing about a key someone copied. Turning off Shared Key makes every copied key useless at once.

### Guardrails and elevation, from the command line

_Expert, CLI lab. Platform team._

The platform team is moving to scripts. Prove the three hardest steps: an audit-only location policy, a PIM eligible assignment, and a vault role for the app.

The brief:

- Allowed locations in audit-only mode
- Azure-Platform-Admins eligible for Owner for a year
- Key Vault Secrets User for the app

> Anything the portal does, Azure Resource Manager does: az covers most of it, and az rest covers the rest.

