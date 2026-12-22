# 8/24 Elite Cloud Admin Lab: Azure video tutorials

Names follow the UK version of the lab (UK South, contoso.co.uk). Switch the lab to the US for East US names.

The 46 videos in the Azure track play inside the lab (the Videos tab), drawn from the lab's own data: nothing is downloaded or streamed. Each has chapters, captions, a transcript and an optional voice-over read by your device's text to speech. This page lists them all, with the full transcript of every explainer. Walkthroughs follow the [console guide](console-guide.md); fix-it videos follow the [fault tickets](fault-tickets.md) and the [troubleshooting lab](troubleshooting.md). [Back to the Azure track](README.md).

## Explainers (6)

| Video | Area | Level | Length | Chapters |
|---|---|---|---|---|
| How Azure is organised | Build it | Basic | 1:39 | Introduction, Entra tenant, Management groups, Subscriptions, Resource groups, Resources, Azure Policy, Azure RBAC, Tags, Locks, Management groups, Next |
| How Azure decides who can do what | Access | Basic | 1:18 | Introduction, Microsoft Entra ID, Token, Resource Manager, Role assignments, Deny assignments, Management plane, Data plane, Allowed, Role assignments, Next |
| A safe Azure network | Network | Intermediate | 1:24 | Introduction, Virtual network, Subnets, Security group, Virtual machine, Azure Bastion, NAT gateway, Private endpoint, Private DNS zone, Next |
| Who can read the files in a storage account | Storage | Intermediate | 1:29 | Introduction, Storage account, Network rules, Anonymous access, Account keys, Data roles, SAS tokens, Soft delete, Versioning and locks, Next |
| Admin on demand with PIM | Identity | Advanced | 1:08 | Introduction, An engineer, PIM, Activation, Approval, Owner on production, Expiry, Audit history, Access reviews, Next |
| Running a virtual machine properly | Compute | Intermediate | 1:18 | Introduction, Size, Trusted launch, Managed disks, No public IP, Managed identity, Update Manager, Azure Backup, Azure Monitor, Auto-shutdown, Next |

## Walkthroughs (20)

| Video | Area | Level | Length | Chapters |
|---|---|---|---|---|
| Azure resource group | Build it | Basic | 4:43 | The brief, Where it lives, Basics, Tags, Guardrails, Access control (IAM), Review, Put it to the test, Your turn |
| Policy: allowed locations | Build it | Advanced | 2:42 | The brief, Where it lives, Basics, Parameters, Non-compliance messages, Review, Put it to the test, Your turn |
| Budget for sub-prod | Build it | Basic | 3:00 | The brief, Where it lives, Create a budget, Set alerts, Review, Put it to the test, Your turn |
| Activity log to the security workspace | Build it | Advanced | 3:16 | The brief, Where it lives, Diagnostic setting, Destination details, Workspace retention, At scale, Review, Put it to the test, Your turn |
| Azure storage account | Storage | Basic | 5:33 | The brief, Where it lives, Basics, Advanced, Networking, Data protection, Tags, Review, Put it to the test, Your turn |
| Lifecycle rule for invoices | Storage | Intermediate | 3:43 | The brief, Where it lives, Details, Filter set, Base blobs, Versions, Review, Put it to the test, Your turn |
| Immutable storage for legal records | Storage | Advanced | 2:34 | The brief, Where it lives, Time-based retention, Lock, Review, Put it to the test, Your turn |
| Azure virtual network | Network | Basic | 4:36 | The brief, Where it lives, Basics, IP addresses, Security, Outbound and logs, Review, Put it to the test, Your turn |
| NSG rule for the web tier | Network | Basic | 3:16 | The brief, Where it lives, Source, Destination and service, Action and priority, Review, Put it to the test, Your turn |
| Private endpoint for storage | Network | Intermediate | 3:11 | The brief, Where it lives, Basics, Resource, Virtual Network, DNS, Storage account networking, Review, Put it to the test, Your turn |
| Azure virtual machine | Compute | Basic | 4:14 | The brief, Where it lives, Basics, Disks, Networking, Management, Tags, Review, Put it to the test, Your turn |
| Alert rule: VM CPU | Compute | Basic | 2:19 | The brief, Where it lives, Condition, Actions, Details, Review, Put it to the test, Your turn |
| Backup for the Finance server | Compute | Intermediate | 3:46 | The brief, Where it lives, Vault properties, Policy, Retention, Review, Put it to the test, Your turn |
| Patching schedule for Finance VMs | Compute | Basic | 3:28 | The brief, Where it lives, Basics, Resources, Updates, VM update settings, Review, Put it to the test, Your turn |
| Azure Key Vault | Secrets | Basic | 3:54 | The brief, Where it lives, Basics, Access configuration, Networking, Monitoring, Review, Put it to the test, Your turn |
| Customer-managed key for storage | Secrets | Advanced | 3:02 | The brief, Where it lives, Key vault, Create a key, Rotation policy, Storage account encryption, Review, Put it to the test, Your turn |
| New starter | Identity | Basic | 3:58 | The brief, Where it lives, Basics, Properties, Assignments, Authentication, Review, Put it to the test, Your turn |
| Leaver | Identity | Basic | 4:08 | The brief, Where it lives, Account, Sessions and devices, Azure access, Data and records, Review, Put it to the test, Your turn |
| PIM: Owner on production | Identity | Intermediate | 6:12 | The brief, Where it lives, Assignments, Activation, Approval, Assignment duration, Notifications and reviews, Review, Put it to the test, Your turn |
| Conditional Access for admins | Identity | Intermediate | 3:19 | The brief, Where it lives, Users, Target resources, Grant, Enable policy, Review, Put it to the test, Your turn |

## Fix-it videos (20)

| Video | Area | Level | Length | Chapters |
|---|---|---|---|---|
| She can see the storage account but not the files | Access | Basic | 1:19 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| The overnight export broke after a security change | Storage | Intermediate | 1:28 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| Owner cannot delete a resource group | Governance and cost | Basic | 1:01 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| A deployment fails before it starts | Governance and cost | Intermediate | 1:11 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| Half the archive cost has no cost centre | Governance and cost | Basic | 1:25 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| A new starter has no mailbox | Identity | Basic | 1:10 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| Bastion will not deploy | Network | Basic | 1:07 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| The new server cannot reach Windows Update | Network | Intermediate | 1:24 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| The app is forbidden after the vault was rebuilt | Secrets | Intermediate | 1:22 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| We cannot reuse the key vault name | Secrets | Advanced | 1:16 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| The tag policy left 214 resources untagged | Governance and cost | Advanced | 1:45 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| The private endpoint is approved, the app is still refused | Network | Advanced | 1:34 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| Activation pending since 02:04 | Privileged access | Intermediate | 1:25 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| Activation fails after the MFA prompt | Privileged access | Expert | 1:28 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| Finance can see the archive but cannot open a file | Storage | Basic | 1:40 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| Bastion cannot connect to the finance VM | Network | Basic | 1:38 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| The new VM cannot download anything | Compute | Intermediate | 1:30 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| The deployment keeps failing with a policy error | Governance and cost | Intermediate | 1:25 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| The app lost its database password after the Key Vault change | Secrets | Advanced | 1:32 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| The private endpoint is there, but the app still goes over the internet | Network | Expert | 1:53 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |

## Explainer transcripts

### How Azure is organised

_Basic, 1:39._ From the Microsoft Entra tenant down to a single resource: where policy, access, tags and locks belong.

- **0:00** How Azure is organised. From the Microsoft Entra tenant down to a single resource: where policy, access, tags and locks belong.
- **0:05** Everything starts with a Microsoft Entra tenant: one directory of people, groups and apps that every subscription trusts.
- **0:14** Management groups sit above subscriptions. Set policy and access high up once, and everything below inherits it.
- **0:23** A subscription is a billing and limits boundary. Most organisations keep production, non-production and sandboxes in separate subscriptions.
- **0:34** Resource groups hold resources that share a lifecycle: delete the group, and everything in it goes too.
- **0:42** Resources are the things you build: storage accounts, virtual networks, virtual machines.
- **0:49** Azure Policy checks every create and update. It can deny a resource in the wrong region, add a missing tag, or audit what drifts.
- **0:59** Azure RBAC grants a role to a person or group at a scope. A role on a management group reaches every subscription below it.
- **1:09** Tags such as owner and cost centre make the bill and the clean-ups possible. Policy can require them.
- **1:17** A delete lock stops a production resource group being deleted by accident: even an Owner has to remove the lock first.
- **1:26** So: guardrails and access at the top, one lifecycle per resource group, and tags and locks on what matters.
- **1:34** To go further, read the academy module, then try a mission on the same topic.

### How Azure decides who can do what

_Basic, 1:18._ From signing in to allowed or denied: tokens, role assignments, scope, deny assignments, and the management and data planes.

- **0:00** How Azure decides who can do what. From signing in to allowed or denied: tokens, role assignments, scope, deny assignments, and the management and data planes.
- **0:05** Priya signs in. Microsoft Entra ID checks who she is, and Conditional Access can ask for MFA.
- **0:13** She gets a token: proof of who she is, and of the groups she belongs to.
- **0:19** Every request to manage Azure goes through Azure Resource Manager, carrying that token.
- **0:26** Resource Manager looks for a role assignment that gives her the action, at this scope or any scope above it.
- **0:34** A deny assignment blocks the action, whatever roles she has.
- **0:40** Management roles, such as Reader or Contributor, let her see and change the storage account itself.
- **0:47** Reading the files inside is the data plane. That needs a data role, such as Storage Blob Data Reader.
- **0:55** If a role at the right scope covers the action and nothing denies it, the request is allowed. Changes are recorded in the Activity log.
- **1:06** So: grant roles to groups, at the lowest scope that does the job, and use data roles for data.
- **1:13** To go further, read the academy module, then try a mission on the same topic.

### A safe Azure network

_Intermediate, 1:24._ Virtual networks, subnets, network security groups, Bastion, a NAT gateway and private endpoints: nothing exposed, a safe way in and a controlled way out.

- **0:00** A safe Azure network. Virtual networks, subnets, network security groups, Bastion, a NAT gateway and private endpoints: nothing exposed, a safe way in and a controlled way out.
- **0:05** A virtual network is your own private address space in Azure. Pick a range that will not clash with the office or with other networks.
- **0:15** Split it into subnets, one job each: application servers, databases, Bastion.
- **0:22** A network security group allows only the traffic you need. Its rules are checked in priority order, lowest number first.
- **0:31** The virtual machine has no public IP address, so nothing on the internet can reach it directly.
- **0:39** Admins connect through Azure Bastion: RDP and SSH in the browser, with no ports open to the internet.
- **0:47** For the way out, a NAT gateway gives outbound internet access through a fixed public address, and lets nothing in.
- **0:56** A private endpoint gives the storage account an address inside your network, so its traffic never crosses the internet.
- **1:05** A private DNS zone makes the storage account's usual name resolve to that private address.
- **1:12** So: no public IPs, Bastion in, NAT out, and private endpoints for the services you use.
- **1:19** To go further, read the academy module, then try a mission on the same topic.

### Who can read the files in a storage account

_Intermediate, 1:29._ The five locks on Azure Storage: the network, anonymous access, keys, data roles, and a way back from mistakes.

- **0:00** Who can read the files in a storage account. The five locks on Azure Storage: the network, anonymous access, keys, data roles, and a way back from mistakes.
- **0:05** A storage account holds containers of files, called blobs. Five locks decide who can read them, and whether they survive mistakes.
- **0:15** First, the network: network rules or a private endpoint decide which networks can reach it at all.
- **0:23** Turn anonymous access off for the whole account, so no container can be made public by accident.
- **0:31** Account keys give full access to everything. Turn off shared key access and use Microsoft Entra ID instead.
- **0:39** With Entra ID, people need a data role such as Storage Blob Data Reader. Reader on the account shows the account, not the files.
- **0:49** SAS tokens are time-limited links. If you must use them, prefer user delegation SAS, signed with Entra ID credentials, and keep them short.
- **0:59** Soft delete brings back deleted blobs and containers within the retention period.
- **1:06** Versioning keeps earlier versions, and immutability policies stop anyone changing or deleting data for a set time.
- **1:15** So: a private network, no anonymous access, no account keys, data roles for data, and a way back from mistakes.
- **1:24** To go further, read the academy module, then try a mission on the same topic.

### Admin on demand with PIM

_Advanced, 1:08._ Privileged Identity Management: eligible instead of active, activation with a reason and MFA, approval, expiry and reviews.

- **0:00** Admin on demand with PIM. Privileged Identity Management: eligible instead of active, activation with a reason and MFA, approval, expiry and reviews.
- **0:05** Standing admin rights are a big risk in any cloud: whoever steals the account gets them too.
- **0:12** With Privileged Identity Management, the engineer is eligible for Owner on production, but not active.
- **0:21** When they need it, they activate the role, with a reason, a ticket number and MFA.
- **0:27** For the most powerful roles, a second person approves the request.
- **0:33** The role is active for a set time, such as two hours.
- **0:38** Then it expires by itself: nothing to remember to remove.
- **0:43** Every activation is recorded with who, when and why, and security can be notified.
- **0:50** Access reviews regularly ask whether each eligible person still needs the role.
- **0:56** So: eligible not active, approval for the big roles, short windows and regular reviews.
- **1:03** To go further, read the academy module, then try a mission on the same topic.

### Running a virtual machine properly

_Intermediate, 1:18._ Right-sized, Trusted launch, encrypted, private, patched, backed up and watched: the checklist for every Azure VM.

- **0:00** Running a virtual machine properly. Right-sized, Trusted launch, encrypted, private, patched, backed up and watched: the checklist for every Azure VM.
- **0:05** Choose a size for the job you have, not the one you might have one day. You can resize later.
- **0:13** Trusted launch turns on Secure Boot and a virtual TPM, protecting the VM against boot-level malware.
- **0:20** Managed disks are encrypted at rest by default. Where the rules demand it, use your own key in Key Vault.
- **0:29** No public IP: admins connect through Bastion.
- **0:33** A managed identity lets the VM's apps reach other Azure services with no password in their code.
- **0:41** Azure Update Manager installs updates on a schedule you control.
- **0:46** Azure Backup takes daily backups you can restore from, kept as long as the policy says.
- **0:53** Azure Monitor alerts on what matters, such as a disk filling up, before users notice.
- **1:00** Development VMs can shut down automatically at night, which cuts the bill.
- **1:07** So: right-sized, Trusted launch, private, patched, backed up and watched.
- **1:13** To go further, read the academy module, then try a mission on the same topic.

[Back to the Azure track](README.md).
