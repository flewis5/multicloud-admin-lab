# 8/24 Elite Cloud Admin Lab: Azure academy notes

Names follow the UK version of the lab (UK South, contoso.co.uk). Switch the lab to the US for East US names.

14 short modules, in the order of the tutorial's stages. [Back to the Azure track](README.md).

## Basic

### The cloud model, regions and the hierarchy

Before you click anything, know where it will live, who pays for it and which rules apply to it. In Azure the answers come from the hierarchy: tenant, management groups, subscriptions and resource groups.

> **Think of it like this.** A serviced office building: the organisation is the lease, the floors are the levels of the hierarchy, each office has its own meter, and the desks are your resources.

- You run identities, access, data and configuration; Microsoft runs the buildings, the hardware and the services themselves. The more managed the service, the more Microsoft does.
- A region, such as UK South, is a place on the map. Availability zones are separate datacentres inside it, with their own power and cooling.
- The tenant root group is the top management group. Management groups hold subscriptions, subscriptions hold resource groups, and resource groups hold resources.
- A subscription is a billing and access boundary: keep production in its own.
- Policy and role assignments set at one level are inherited by everything below it, including things created later.
- A resource group holds resources that share a lifecycle: deleting the group deletes everything in it.

Check yourself:

1. What is the main billing boundary in Azure?
   <details><summary>Answer</summary>The subscription. Each subscription has its own bill and its own access, which is why production gets its own.</details>
2. Data must survive the loss of one datacentre, but not a whole region. What do you need?
   <details><summary>Answer</summary>Zone-redundant storage (ZRS). ZRS keeps copies in three availability zones of one region.</details>
3. A policy is assigned to a management group. What does it apply to?
   <details><summary>Answer</summary>Every subscription, resource group and resource below it, including new ones. Assignments are inherited downwards, which is what makes them guardrails.</details>

### Identity: people, groups and workload identities

Every request in Azure comes from an identity in Microsoft Entra ID. Get identities right and access becomes simple; get them wrong and nothing else saves you.

> **Think of it like this.** Badges from one security desk: one badge per person, team badges for whole departments, separate badges for the machines that work nights, and a sealed envelope with the master badge for emergencies.

- People are users in Entra ID, one per person, signing in with MFA. Every subscription trusts exactly one Entra tenant.
- Groups carry access: add someone to a group and they get its role assignments and licences; take them out and it all goes.
- Workloads use managed identities: Azure creates and rotates the credential, so there is no secret to store.
- External people come in as guests (B2B), with access that is reviewed and expires.
- Conditional Access decides how people sign in: MFA, compliant devices, locations.
- Keep two break-glass accounts: cloud-only, protected with FIDO2 keys kept in a safe, and alerting the security team whenever they sign in.

Check yourself:

1. A script on an Azure VM needs to read a storage account. What should it use?
   <details><summary>Answer</summary>A managed identity with a data role. A managed identity has no secret to leak, and a data role limits it to the data it needs.</details>
2. What is the best way to give thirty analysts access to the archive?
   <details><summary>Answer</summary>One role assignment to a group, then manage the group. One assignment to a group, then membership does the rest, including for leavers.</details>
3. Why keep two break-glass accounts?
   <details><summary>Answer</summary>So you can still get in if MFA, Conditional Access or PIM fails. Emergency access accounts are the way back in when normal sign-in breaks.</details>

### Access control: role, scope and inheritance

Every Azure role assignment answers three questions: who, which role, and at what scope. The details are where breaches happen.

> **Think of it like this.** Keys to a building: the role is what the key opens, the scope is which floor it works on, and a master key on the ground floor opens every floor above.

- A role assignment is a principal, a role definition and a scope: management group, subscription, resource group or resource.
- Owner does everything, including grant access; Contributor everything except grant access; Reader only looks; User Access Administrator only manages access.
- Management roles and data roles are separate: Storage Blob Data Reader reads blobs, Reader does not.
- Contributor can list storage account keys, and a key reads every blob: turn off Shared Key.
- Deny assignments and resource locks can stop even an Owner.
- Review Owner and User Access Administrator at every scope, every quarter.

Check yourself:

1. In Azure, Contributor on a storage account can read its blobs because...
   <details><summary>Answer</summary>It can list the account keys, and a key opens every blob. The key route bypasses data roles. Turn off Shared Key and Contributor can manage the account without reading the data.</details>
2. Which role can grant access but not change resources?
   <details><summary>Answer</summary>User Access Administrator. User Access Administrator manages role assignments only.</details>
3. Where should you assign a role for one team's app?
   <details><summary>Answer</summary>The resource group or resource the app uses. The smallest scope that works.</details>

### Storage services, redundancy and cost

Azure storage accounts hold blobs, file shares, queues and tables. Pick the redundancy for the failures you must survive, and the tier for how often you read.

> **Think of it like this.** A filing system: the desk drawer is fast and dear, and the basement archive is cheap, but you pay the porter each time you fetch something.

- Blob Storage for files and archives, Azure Files for shares people map, managed disks for servers.
- LRS keeps three copies in one datacentre, ZRS spreads them across three zones, and GRS and GZRS add copies in a second region.
- Access tiers: Hot for frequent use, Cool and Cold for less, Archive for rarely, with hours to bring a file back.
- Lifecycle management moves blobs between tiers by age, and deletes them when their retention ends.
- Reads, writes and early deletion cost money too: check the price list for the tier.
- Storage account names are global and permanent: 3 to 24 lowercase letters and numbers.

Check yourself:

1. Which redundancy keeps copies in three zones of one region?
   <details><summary>Answer</summary>ZRS. Zone-redundant storage.</details>
2. Contracts are read in their first months, then rarely, but must still open in seconds. What suits them later?
   <details><summary>Answer</summary>The Cool or Cold tier, moved there by a lifecycle rule. Archive needs hours to rehydrate; Cool and Cold open straight away.</details>
3. What does a lifecycle management rule do?
   <details><summary>Answer</summary>Moves or deletes blobs by age. It is how old files get cheaper without anyone remembering.</details>

### Day-to-day operations

Infrastructure work in Azure is mostly requests and checks, done the same safe way every time.

> **Think of it like this.** A pilot's checklist: not because they forget how to fly, but because the day they skip it is the day it matters.

- Before any change from the CLI, run az account show, so you know which subscription you are in.
- The Activity log records who created, changed and deleted resources; data operations need diagnostic settings set up first.
- Defender for Cloud flags risky settings: work through the recommendations weekly.
- Patch with Azure Update Manager, and test a restore from Azure Backup every month.
- Elevate in PIM for a change, and deactivate when you are done.
- Write down what you did, in the ticket, as you do it.

Check yourself:

1. Which log shows who deleted a resource group?
   <details><summary>Answer</summary>The Activity log. Control plane operations are always in the Activity log.</details>
2. Before running a delete from the CLI, what do you check first?
   <details><summary>Answer</summary>The active subscription: az account show. The right command in the wrong subscription is the classic mistake.</details>
3. Blob deletes are not in the Activity log. Why?
   <details><summary>Answer</summary>They are data operations, logged only by resource logs you set up beforehand. Set up diagnostic settings before you need them.</details>

## Intermediate

### Storage security: the five locks

Most cloud data leaks are storage left open by a setting, not clever hacking. Five locks for an Azure storage account.

> **Think of it like this.** A filing room with five locks: no open window to the street, badges instead of a key under the mat, a door only from the inside corridor, a safe, and photocopies in another building.

- No public access: Allow Blob anonymous access off on every account, enforced by Azure Policy.
- Identity, not keys: turn off Shared Key, so every request uses Microsoft Entra ID and a data role.
- Network: selected networks or private endpoints only.
- Encryption is always on; use customer-managed keys in Key Vault when policy demands control of the key.
- Undo: soft delete for blobs and containers, versioning, and immutability for records that must not change.
- Share single files with a user delegation SAS: signed with Entra ID, short-lived and revocable.

Check yourself:

1. Which setting makes it impossible for any container in an account to be made public?
   <details><summary>Answer</summary>Allow Blob anonymous access: Disabled. With it off at the account, no container can allow anonymous reads.</details>
2. Why prefer a user delegation SAS?
   <details><summary>Answer</summary>It is signed with Entra ID credentials rather than the account key, and can be revoked. Revoking the user delegation keys kills every such link at once, with no key rotation.</details>
3. What protects against an overwrite as well as a delete?
   <details><summary>Answer</summary>Versioning. Every overwrite keeps the earlier version.</details>

### Guardrails and cost control

Roles decide who may do something. Guardrails decide what may be done at all, whoever asks: Azure Policy, locks and budgets.

> **Think of it like this.** The building's fire code: it applies to every tenant, whatever their lease says.

- Azure Policy checks every create and change: Deny stops it, Audit reports it, Modify and DeployIfNotExists fix it.
- Assign at the management group so every subscription inherits it. Start in DoNotEnforce mode and read the compliance results first.
- Allowed locations keeps resources in the right country; required tags make sure costs land on someone.
- Resource locks (CanNotDelete and ReadOnly) stop even an Owner until the lock is removed.
- Budgets alert at thresholds: they do not stop spending.
- Cost Management groups costs by tag, resource group and subscription.

Check yourself:

1. Does an Azure budget stop resources when it is exceeded?
   <details><summary>Answer</summary>No: it alerts, and can trigger an action group you set up. Budgets warn; people or automation act.</details>
2. What does DoNotEnforce mode do on a policy assignment?
   <details><summary>Answer</summary>Evaluates and reports compliance, but denies nothing. Read the results, fix what would break, then enforce.</details>
3. An Owner cannot delete a resource group. What is the likely cause?
   <details><summary>Answer</summary>A CanNotDelete lock. Locks stop everyone until the lock itself is removed.</details>

### Azure from the top: tenant, management groups, subscriptions

Everything in Azure sits somewhere in one hierarchy, and policies and access flow down it. Put things in the right place first and most of the governance comes for free.

> **Think of it like this.** A company headquarters: Entra ID is the staff directory, management groups are divisions, subscriptions are departments with their own budget codes, resource groups are project cupboards and resources are what is inside.

- Microsoft Entra ID is the directory of users, groups and apps. Every subscription trusts exactly one Entra tenant.
- Management groups sit above subscriptions, up to six levels below the root management group. Azure Policy and role assignments there reach every subscription below.
- Subscriptions are the billing and scale boundary: keep production apart from development, each with its own budget.
- Resource groups hold resources that share a lifecycle. Deleting a group deletes everything in it, and each resource belongs to exactly one group.
- Tags are not inherited: Azure Policy can require them or copy them down. A resource can carry up to 50 tags.
- Locks beat roles: with a CanNotDelete or ReadOnly lock, even an Owner must remove the lock first, and that is logged.

Check yourself:

1. What happens to the resources when you delete their resource group?
   <details><summary>Answer</summary>They are deleted with it. A resource group is a lifecycle container. That is why production groups get a CanNotDelete lock.</details>
2. Where would you assign a policy that must cover every production subscription, including future ones?
   <details><summary>Answer</summary>On the management group above them. Assignments flow down the hierarchy, so a management group covers every subscription in it, new ones included.</details>
3. A resource group has a cost centre tag. Do its resources inherit it?
   <details><summary>Answer</summary>No, unless a policy copies it down. Tags are not inherited. The built-in policy "Inherit a tag from the resource group if missing" copies them.</details>

### Azure networking: VNets, NSGs, Bastion and private endpoints

Most "it cannot connect" tickets are network tickets. Plan the address space once, filter with network security groups, give admins Bastion instead of public IPs, and give servers an explicit way out.

> **Think of it like this.** An office floor plan: the virtual network is the floor, subnets are rooms, NSGs are door locks, Bastion is the staffed reception desk, the NAT gateway is the one exit everyone uses, and a private endpoint is a supplier given a desk inside your office.

- A virtual network is your private address space in one region. Ranges must never overlap with the office, other networks or partners: overlaps cannot be peered or routed.
- Network security groups filter traffic to subnets and network interfaces. Rules run from priority 100 to 4096, lowest first; the default rules allow traffic inside the network and deny other inbound traffic at 65500.
- Azure Bastion gives RDP and SSH in the browser over TLS, so servers need no public IP. It needs a subnet named AzureBastionSubnet, /26 or larger.
- Virtual networks created after 31 March 2026 have private subnets by default. Servers need an explicit way out, such as a NAT gateway.
- A private endpoint puts a service such as a storage account or key vault on a private address in your network. The matching privatelink DNS zone makes its normal name resolve there.
- Virtual network flow logs record who talked to whom. Network Watcher's IP flow verify and next hop show which rule or route decided.

Check yourself:

1. Which subnet name does Azure Bastion need?
   <details><summary>Answer</summary>AzureBastionSubnet. Exactly AzureBastionSubnet, /26 or larger.</details>
2. Two NSG rules match a packet: priority 200 allows, priority 300 denies. What happens?
   <details><summary>Answer</summary>Allowed: the lower number is processed first. NSG rules are processed in priority order, lowest number first, and processing stops at the first match.</details>
3. A VM in a new virtual network cannot reach the internet and no NSG blocks it. What is the likely cause?
   <details><summary>Answer</summary>The subnet is private by default, with no explicit outbound method. New virtual networks default to private subnets. Add a NAT gateway or another explicit method.</details>

### Virtual machines and Key Vault

A server is never just a server: it needs the right size, no exposure, patching and backup. And the passwords it uses belong in Key Vault, read by a managed identity.

> **Think of it like this.** A server is a rented flat: choose the right size, lock the front door (no public IP, Bastion), service the boiler (patching) and keep the insurance paid (backup). Key Vault is the building's safe: each resident gets a key to their own box only.

- Right-size first: a VM can be resized later with a restart. B-series is burstable, for light and spiky loads; D-series is general purpose.
- Trusted launch, with Secure Boot and vTPM, is the default for new Gen2 VMs. In the portal they are backed up with the Enhanced policy, which also allows several backups a day.
- A single VM gets the 99.9% connectivity SLA only when its OS disk is Premium SSD and every data disk is Premium SSD, Premium SSD v2 or Ultra Disk. Two or more VMs across availability zones get 99.99%.
- Azure Update Manager assesses missing patches every day and installs them in maintenance windows, for Azure and Arc-enabled servers.
- New key vaults use Azure RBAC by default: Key Vault Secrets User reads secret values, Secrets Officer manages them, and Key Vault Reader sees names only.
- Soft delete is always on, for 7 to 90 days set at creation. Purge protection, once on, cannot be turned off, and stops anyone purging early.

Check yourself:

1. Which role lets an app read a secret's value in a vault that uses Azure RBAC?
   <details><summary>Answer</summary>Key Vault Secrets User. Secrets User reads values. Key Vault Reader sees metadata only, and Key Vault Contributor manages the vault without data access.</details>
2. Purge protection was turned on by mistake. Can it be turned off?
   <details><summary>Answer</summary>No: nobody can turn it off. Purge protection is irreversible by design.</details>
3. In the portal, the Standard backup policy will not configure for a Trusted launch VM. Which policy type do you choose?
   <details><summary>Answer</summary>Enhanced. The portal backs up Trusted launch VMs with the Enhanced policy. Recent Azure CLI and PowerShell versions can also use Standard.</details>

### Troubleshooting in Azure: evidence first

Most Azure tickets are solved by reading the right log and comparing what is set with what should be set. Change one thing, then prove it worked with the same evidence that showed the fault.

> **Think of it like this.** A doctor's appointment: symptoms first, then tests, then a diagnosis, then treatment, then a check that the treatment worked.

- Read the whole error: the code, the time, the resource and the identity. RequestDisallowedByPolicy, AuthorizationFailed and AuthorizationPermissionMismatch each point somewhere different.
- Check Service Health and Resource health first: sometimes it is Azure, not you.
- The Activity log says who changed what. Resource logs say who used what. Sign-in logs say who got in.
- For network faults, Network Watcher's IP flow verify and next hop name the rule or route that decides.
- Compare with something that works: another VM, another subnet, another person.
- Fix the cause at the smallest scope, then prove it with the same log, command or test.

Check yourself:

1. What should you do before changing anything?
   <details><summary>Answer</summary>Read the error and find the evidence that explains it. Evidence first: a change made on a guess often hides the real cause.</details>
2. A user can see a storage account but gets 403 AuthorizationPermissionMismatch on its files. What is missing?
   <details><summary>Answer</summary>A data role such as Storage Blob Data Reader. Management roles show the account; reading blobs needs a data action from a data role.</details>
3. How do you know the fix worked?
   <details><summary>Answer</summary>The same evidence that showed the fault now shows success. Prove it with the same log line, command or test that showed the problem.</details>

## Advanced

### Privileged access: PIM

Standing admin access is the prize attackers look for. Privileged Identity Management turns it into access on request: eligible, activated with MFA and a reason, approved, and switched off on its own.

> **Think of it like this.** A signing-out book for the master key: you sign for it with a reason, a supervisor nods, and it comes back by five whether you remember or not.

- Eligible assignments: the role is off until the person activates it, for a maximum you set between 1 and 24 hours.
- On activation you can require MFA or a Conditional Access authentication context, a justification and ticket information.
- Require approval for the most powerful roles. Azure resource roles have no default approvers, so name at least two; nobody can approve their own request.
- Make eligible and active assignments expire, and renew them through access reviews.
- PIM covers Microsoft Entra roles, Azure resource roles and group membership (PIM for Groups).
- PIM needs Microsoft Entra ID P2 or Governance licences for the people who use it. Keep two break-glass accounts outside it.

Check yourself:

1. What is the difference between an eligible and an active assignment?
   <details><summary>Answer</summary>Eligible must be activated before it works; active works all the time. Eligible is the default for admins; active is for break-glass accounts.</details>
2. Approval is on, and the only approver is on holiday. What should the settings have said?
   <details><summary>Answer</summary>At least two approvers, ideally a group. Approval is only as good as the people who answer it.</details>
3. Why might Azure MFA on activation not stop a stolen session?
   <details><summary>Answer</summary>PIM can accept the MFA already done in that session; an authentication context can demand a fresh sign-in. Ask for a fresh, phishing-resistant sign-in for the most powerful roles.</details>

### Identity and access in Azure: Entra ID, RBAC and PIM

Who someone is lives in Entra ID; what they can do lives in role assignments. Groups, the smallest scope, just-in-time elevation and managed identities keep it safe.

> **Think of it like this.** Entra ID is the badge office, Azure RBAC says which doors each badge opens and on which floors, PIM is a visitor pass that expires, and Conditional Access is the guard checking how you arrived.

- A role assignment is three things: who (a user, group, service principal or managed identity), which role, and at what scope. It is inherited by everything below that scope.
- Owner can do everything including grant access; Contributor everything except grant access; Reader can only look; User Access Administrator only manages access. Data roles, such as Storage Blob Data Reader, act on the data itself.
- Assign roles to groups, not people, at the smallest scope that works.
- Privileged Identity Management makes powerful roles eligible rather than permanent: people activate them for a few hours, with a reason, MFA and approval if you want it.
- Conditional Access decides how people sign in. Since October 2025, Azure CLI, PowerShell and infrastructure as code also require MFA.
- Managed identities let Azure resources sign in to other services without any secret to store or rotate.

Check yourself:

1. Which built-in role manages everything except access?
   <details><summary>Answer</summary>Contributor. Contributor manages resources but cannot assign roles.</details>
2. An admin needs Owner for an hour once a month. What is the best way?
   <details><summary>Answer</summary>An eligible assignment in PIM, activated when needed. PIM makes the role eligible: activated just in time, time-limited and logged.</details>
3. A function app needs to read a storage account. What should it sign in with?
   <details><summary>Answer</summary>A managed identity with a data role. A managed identity has no secret to leak, and a data role limits it to the data it needs.</details>

## Expert

### Expert: build it as if the auditors are watching

At expert level the job changes: you design so the safe way is the only way, and you can prove it. Landing zones, code, guardrails, just-in-time access and evidence.

> **Think of it like this.** An operating theatre: the same checklist, the same instruments counted in and out, and every step written down, because one day someone will ask.

- Start from the Azure landing zone design: management groups for platform and workloads, policy assigned at the top, and subscriptions vended with the same baseline.
- Everything as code: Bicep or Terraform in a repository, reviewed by pull request, deployed by a pipeline that signs in with a managed identity or workload identity federation.
- Policy as code too: new policies start in DoNotEnforce mode, then deny once the compliance results are clean.
- No standing Owner on production: PIM with approval for Owner and User Access Administrator, and break-glass accounts tested twice a year.
- Logs go to a central Log Analytics workspace the workload teams cannot delete, with alerts on role assignments, policy changes and break-glass sign-ins.
- Keep evidence as you go: the change ticket, the pull request, the PIM activation and the compliance report tell the whole story.

Check yourself:

1. How should a new Azure Policy go live?
   <details><summary>Answer</summary>DoNotEnforce first, read the compliance results, then enforce. Find out what would break before it breaks.</details>
2. What should a deployment pipeline sign in with?
   <details><summary>Answer</summary>A managed identity or workload identity federation, with a narrow role. No secret to leak, and a role scoped to what it deploys.</details>
3. What proves a production change was safe?
   <details><summary>Answer</summary>The ticket, the reviewed pull request, the PIM activation and the logs. Evidence made as you work, not reconstructed later.</details>

