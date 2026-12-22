# 8/24 Elite Cloud Admin Lab: the Azure tutorial, from no experience to expert

Names follow the UK version of the lab (UK South, contoso.co.uk). Switch the lab to the US for East US names.

Five stages. Each one says what you will be able to do, then what to read, build, fix and type. In the lab the Tutorial tab ticks things off as you go and always shows the next thing to do. [Back to the Azure track](README.md).

## 1. No experience

Never used a cloud console? Start here: plain-English basics, then six guided lessons that tell you exactly what to click and what to type.

**By the end of this stage you can** explain regions, subscriptions and resource groups in plain English, and build your first resource group, storage account, network and server by following the steps.

### The basics, in twelve steps

**1. What a cloud admin does.** An Azure administrator builds the places workloads live, keeps the data in them safe, decides who gets in, and keeps the bill and the risks in check. If you have done service desk work, you already know half of it: users, groups, permissions and tickets.

> Think of it like this: Moving from support to infrastructure is like going from fixing people's keys to deciding which doors the building has.

- Microsoft runs the hardware; you run identities, access, data and configuration.
- The more managed the service, the more Microsoft does, but identity and data are always yours.
- Your main tools: the Azure portal, the Azure CLI or PowerShell, and Azure Policy.

**2. Regions and zones.** A region is a place on the map, such as UK South. Inside it, availability zones are separate datacentres with their own power and cooling. Where you put data, and how many copies, decides what failures it survives.

> Think of it like this: Spare keys: one in your pocket (one datacentre), one at a neighbour's (another zone), one with family in another city (another region).

- Zone-redundant storage (ZRS) survives a datacentre failure with no data loss.
- Geo-redundant storage adds copies in a second region, UK West, usually a little behind.
- Laws and contracts can limit which regions you may use: check before you build.

**3. The hierarchy.** Azure organises everything in a tree: the tenant root group, management groups, subscriptions and resource groups. Policies and access set at one level apply to everything below it, so where you create something matters as much as how.

> Think of it like this: Floors, offices and desks: a fire rule for the whole building applies to every office, and a key to a floor opens every office on it.

- Management groups organise subscriptions, up to six levels deep.
- A subscription is a billing and access boundary: keep production in its own.
- A resource group holds resources that share a lifecycle.

**4. Naming and tagging.** Some names in Azure are permanent, and some are global and public, such as storage account and Key Vault names. Tags are how cost reports and automation know what something is and who pays.

> Think of it like this: Labelling boxes before you move house: you can do it later, but you will not.

- Use a standard: type, workload, environment and region, as in rg-finance-archive-prod-uksouth.
- Never put secrets or personal data in names.
- Tags are not inherited in Azure unless a policy copies them down.

**5. Identities: people, groups and workloads.** Every request in Azure comes from an identity in Microsoft Entra ID. People sign in with MFA; workloads get managed identities, with no passwords to leak.

> Think of it like this: Staff badges from one security desk, team badges for whole departments, and separate badges for the robots that work nights.

- Grant groups, not individuals.
- Workloads: managed identities, never keys in code.
- MFA for everyone, and two break-glass accounts for emergencies.

**6. Roles and scopes.** Access in Azure is always three things: who, which role, and at what scope. The higher the scope, the more it reaches, including things created later.

> Think of it like this: A key (the role) that works on one door, one floor or the whole building (the scope).

- Start narrow: the resource or resource group, not the subscription.
- Owner is for a few platform admins, and better still through PIM.
- Review and remove access that is no longer needed.

**7. Managing it versus reading it.** Managing a storage account (settings, networking, keys) is a different job from reading the files in it. Azure keeps these in separate roles, and an account key can quietly bridge the two.

> Think of it like this: The building manager can change the locks without being allowed to read the post. Unless the master key is hanging on the wall.

- Management roles: Owner, Contributor, Reader.
- Data roles: Storage Blob Data Reader, Contributor, Owner.
- Turn off account keys so management roles cannot read data through them.

**8. Kinds of storage.** Three kinds cover almost everything: Blob Storage for files and archives, Azure Files for shared drives, and managed disks for servers.

> Think of it like this: A warehouse of labelled boxes (object), a shared filing cabinet (file share), and the drawer in your own desk (disk).

- Blob Storage has access tiers: Hot, Cool, Cold and Archive.
- Azure Files shares map as drives, over SMB or NFS.
- Managed disks come in Standard HDD, Standard SSD, Premium SSD and Ultra Disk.

**9. The five locks on storage.** Most cloud data leaks are a setting, not a hacker. Five locks for an Azure storage account: no anonymous access, identity instead of keys, network limits, encryption you control when needed, and a way to undo mistakes.

> Think of it like this: Shutting the window, using badges instead of a key under the mat, a door only from inside, a safe, and photocopies.

- Turn each lock on in the widget and watch who can still reach the data.
- A user delegation SAS shares one file without opening the account.
- Soft delete and versioning are your undo button.

**10. Signing in, and admin on demand.** People sign in to Azure with Microsoft Entra ID: a password or passkey, MFA and Conditional Access. Admin rights are switched on only when needed, with Privileged Identity Management.

> Think of it like this: A staff badge and a signing-out book: the badge gets you into the building; for the vault you sign the book, a supervisor nods, and the key comes back by five.

- MFA for every person, and phishing-resistant methods such as passkeys for admins.
- Eligible roles in PIM, activated with a reason, for a few hours.
- Sessions and tokens can be revoked when someone leaves.

**11. Guardrails.** Guardrails are rules no role can break: Azure Policy, resource locks and budgets. They catch the mistakes access control cannot.

> Think of it like this: The fire code: it applies to every tenant in the building, whatever their lease says.

- Keep data in the right country with Allowed locations.
- Deny public storage across every subscription.
- Budgets alert you; they do not stop spending.

**12. The admin's week.** Day to day, the job is requests done safely and checks done on time. The Day to day tab has Azure runbooks for the common ones; this is the rhythm around them.

> Think of it like this: A pilot's checklist: not because they forget how to fly, but because the day they skip it is the day it matters.

- Daily: the queue and the alerts.
- Weekly: exposure, costs, old keys.
- Monthly and quarterly: restores, expiries and access reviews.

### Six guided lessons

In the lab each lesson opens the right tab with a lesson bar at the top: the step to do now, a tip, and a "Show me this step" button that fills it in for you.

#### Lesson 1: Create your first resource group

_In the Build it tab._ A resource group is a folder for resources that live and die together. Build the one Finance's archive will live in, one page of the wizard at a time.

1. Basics: choose the subscription sub-prod. _Production gets its own subscription, with its own bill and its own access._
2. Name it rg-finance-archive-prod-uksouth. _The standard is rg, the workload, the environment and the region, so anyone can read what it is._
3. Set the region to UK South. _Data rules say where things may live. Keep the group with its resources._
4. Tags page: tick all four tags, and turn on tag inheritance. _Cost reports use tags to work out who pays. Azure does not copy tags down to resources unless a policy does it._
5. Guardrails page: Allowed locations, a delete lock and a budget alert. _Guardrails stop the mistakes roles cannot: a resource in the wrong country, a delete, a surprise bill._
6. Access control page: Contributor, Reader and the data role, and untick Owner. _Owner can hand access to anyone. Nobody on the app team needs that._
7. Open Review + create and press Create. _If Create is greyed out, a red problem is left: press Fix next to it._

> What you learnt: You built a resource group the way a careful admin does: named, tagged, guarded, and with the least access that works.

#### Lesson 2: Create your first storage account

_In the Storage tab._ A storage account holds files (blobs), file shares and more. Build one for Finance's signed contracts that nobody outside can reach.

1. Basics: name it stfinarchproduk01, in UK South. _Storage account names are 3 to 24 lowercase letters and numbers, and unique across all of Azure._
2. Still on Basics: pick zone-redundant storage (ZRS). _ZRS keeps copies in three datacentres in the region, so losing one loses nothing._
3. Advanced page: turn off anonymous access and account key access, and default to Microsoft Entra authorisation. _With keys off, every request must come from a signed-in identity that has a role._
4. Still on Advanced: the Cool tier, and copies only within your tenant. _Cool costs less for files that are rarely opened._
5. Networking page: selected networks only, then add the office range and the app network. _Even with the right roles, a request from anywhere else is refused._
6. Data protection page: soft delete for blobs (14 days) and containers, and versioning. _These are the undo buttons for a delete or an overwrite._
7. Tags page: add all three tags.
8. Open Review + create and press Create.

> What you learnt: Private, recoverable and in the right place: the five locks on storage, built in one go.

#### Lesson 3: Create your first virtual network

_In the Network tab._ A virtual network is your private piece of the Azure network. Build one where servers have no public addresses, admins come in through Bastion, and the servers can still reach their updates.

1. Basics: name it vnet-finance-prod-uksouth, in UK South.
2. IP addresses page: use 10.20.0.0/16. _The office already uses 10.0.0.0/16. Ranges that overlap can never be joined by a VPN or peering._
3. Add three subnets: servers, private endpoints and AzureBastionSubnet. _Separate subnets let each tier have its own rules._
4. Security page: a network security group that allows only what is needed, and Azure Bastion for admins. _Bastion gives admins RDP in the browser after signing in with MFA. No server needs a public IP._
5. Outbound and logs page: a NAT gateway, the private path to storage, and flow logs.
6. Open Review + create and press Create.

> What you learnt: No public addresses, a safe way in for people and a controlled way out for servers: the shape of almost every production network.

#### Lesson 4: Create your first virtual machine

_In the Compute tab._ Build the Finance reporting server: right-sized, private, patched and backed up from the first minute.

1. Basics: name it vm-finrep-prd01. _Windows computer names stop at 15 characters._
2. Still on Basics: Windows Server 2025, and the D4s size. _Bigger is not safer, just dearer. Start at what the brief asks for._
3. Disks page: Premium SSD, and encryption at host.
4. Networking page: no public IP and no inbound ports. _Admins reach it through Bastion, so nothing listens on the internet._
5. Management page: the Enhanced backup policy, and Azure Update Manager patching.
6. Tags page: add all three tags.
7. Open Review + create and press Create.

> What you learnt: A server is never just a server: its network, backup, patching and identity are part of the build.

#### Lesson 5: Give access the right way

_In the Access tab._ Every role assignment is three things: who, which role, and where. Fix a messy estate one assignment at a time, and watch the grid change as you go.

1. Find the partner auditor's Owner role on rg-finance-archive-prod in the tree, and remove it with the cross. _Guests should never be Owners: Owner can grant access to anyone._
2. Add the auditor back as Reader on rg-finance-archive-prod. _Pick who, the role and the scope in the form under the tree, then press Add._
3. Remove Web-Developers' Contributor on sub-prod: they build in sub-dev.
4. Finance-Analysts have Contributor on the storage account: remove it, and give them Storage Blob Data Reader there instead. _They need to read the files, not manage the account._
5. Turn off storage account key access (Shared Key). _A key opens every file, whatever the roles say._
6. Check that nothing red is left in the risk list.

> What you learnt: Who, which role, where: the smallest role at the smallest scope, given to a group, with no key that goes around it.

#### Lesson 6: Your first commands

_In the CLI lab tab._ The command line does the same jobs as the portal, faster and the same way every time. Two commands to start: point at the right subscription, then create a resource group.

1. Task "Point the CLI at production": type the command in the terminal and press Run. _Stuck? Press Hint, or Show the answer and type it in yourself._
2. Pick the next task, "Create a tagged resource group", and run it. _Most mistakes are the right command in the wrong subscription: that is why the first step comes first._

> What you learnt: az account set, then az group create: every script you write starts by checking where it is.

## 2. Basic

You can find your way round. Now do the everyday jobs on your own, with the checks to guide you.

**By the end of this stage you can** build each of those again without help, give people the right access, run your first Azure CLI commands and fix simple faults.

**Read** ([academy notes](academy.md)): The cloud model, regions and the hierarchy; Identity: people, groups and workload identities; Access control: role, scope and inheritance; Storage services, redundancy and cost; Day-to-day operations.

**Build** ([missions](missions.md)): Your first resource group; Production, not the sandbox; Know before the money runs out; A storage account that deploys first time; Close the public door; Cool for files nobody opens; Your first virtual network; A range that does not clash; Only the gateway gets in; Your first Azure VM; Right-size the report server; Wake the right person, not everyone; Patch on Wednesday night, not Monday morning; Your first key vault; Developers out of the production vault; A safe first day; Keep what the manager needs; A profile dynamic groups can use; The guest who could grant access; Even Owners slip; A public container on a private account; Your first az commands; Check, then lock; First tickets of the shift.

**Fix** ([fault tickets](fault-tickets.md)): She can see the storage account but not the files; Owner cannot delete a resource group; Half the archive cost has no cost centre; A new starter has no mailbox; Bastion will not deploy.

**Troubleshoot** ([troubleshooting lab](troubleshooting.md)): Finance can see the archive but cannot open a file; Bastion cannot connect to the finance VM.

**Type** ([command line](cli.md)): Point the CLI at production; Create a tagged resource group; Close anonymous access on an old account; Check who has access.

## 3. Intermediate

You can build. Now choose well, and run the day to day.

**By the end of this stage you can** choose redundancy, network rules and data roles well, handle joiners and leavers in Entra ID, keep secrets in Key Vault, and do routine jobs from the command line.

**Read** ([academy notes](academy.md)): Storage security: the five locks; Guardrails and cost control; Azure from the top: tenant, management groups, subscriptions; Azure networking: VNets, NSGs, Bastion and private endpoints; Virtual machines and Key Vault; Troubleshooting in Azure: evidence first.

**Build** ([missions](missions.md)): Guardrails before go-live; Entra ID only; No copies to strangers; Seven years, as cheaply as possible; RDP is open to the internet; Windows Update cannot get out; No public door to the invoices; Backup that works with Trusted launch; Patch Tuesday without heroics; Backups that survive ransomware; Access policies or Azure RBAC?; Who read the password?; No exclusions "for now"; A hostile leaver; No standing Owners; Passwordless from day one; Admins that phishing cannot fool; Read the files, not the keys; Developers out of production; A secure storage account in two commands; Why can Priya not open the contracts?; RDP from Bastion only, as code; A vault and one reader, from the command line.

**Fix** ([fault tickets](fault-tickets.md)): The overnight export broke after a security change; A deployment fails before it starts; The new server cannot reach Windows Update; The app is forbidden after the vault was rebuilt; Activation pending since 02:04.

**Troubleshoot** ([troubleshooting lab](troubleshooting.md)): The new VM cannot download anything; The deployment keeps failing with a policy error.

**Type** ([command line](cli.md)): Create a secure storage account; Let Finance read the files; Stop the group being deleted; Allow RDP only from Bastion; Create a key vault that cannot be purged.

**Run the day to day** ([runbooks](runbooks.md)): A new starter needs read access to the Finance archive; A leaver: remove all their access today; Storage was made public: find it and fix it; Restore a deleted file; Share one file with an auditor for three days; Quarterly access review: who has admin?; Create a new environment for a project; A budget alert fired: what is costing money?; Elevate for a change: admin rights just in time; Who deleted it? Find it in the audit log.

## 4. Advanced

You design and defend.

**By the end of this stage you can** set guardrails at the top of the hierarchy, use managed identities and customer-managed keys, run PIM for admin roles, and handle incidents.

**Read** ([academy notes](academy.md)): Privileged access: PIM; Identity and access in Azure: Entra ID, RBAC and PIM.

**Build** ([missions](missions.md)): Least privilege, and costs that land; ReadOnly locked out the admins; Data stays in the UK; Two years of evidence; Survive a regional disaster, keep contracts unaltered; Undo any mistake for two weeks; Seven years, unalterable; Storage traffic that stays private; Network go-live on Monday; Ready for ransomware; One VM, and an SLA to match; An attacker with admin rights; A key Finance controls; A second pair of eyes at 02:00; An app that could delete its own resource group; User Access Administrator, given away; Public link, the safe way; Rebuild production from a script; After the platform changes.

**Fix** ([fault tickets](fault-tickets.md)): We cannot reuse the key vault name; The tag policy left 214 resources untagged; The private endpoint is approved, the app is still refused.

**Troubleshoot** ([troubleshooting lab](troubleshooting.md)): The app lost its database password after the Key Vault change.

**Type** ([command line](cli.md)): Make deletes recoverable; Share one file safely for three days; Let the app read its secrets, and nothing else.

## 5. Expert

You put it all together, and can prove it.

**By the end of this stage you can** deliver builds that span several screens, do the hardest jobs from the command line, design for an audit, and answer senior interview questions about Azure.

**Read** ([academy notes](academy.md)): Expert: build it as if the auditors are watching.

**Build** ([missions](missions.md)): Guardrails that hold; Capstone: the Finance archive, end to end; No public endpoint at all; A server nobody can reach from the internet; No secrets in config files; Owner on request, gone when they leave; The leaver who kept a key; Guardrails and elevation, from the command line.

**Fix** ([fault tickets](fault-tickets.md)): Activation fails after the MFA prompt.

**Troubleshoot** ([troubleshooting lab](troubleshooting.md)): The private endpoint is there, but the app still goes over the internet.

**Type** ([command line](cli.md)): Test a guardrail before it bites; Make the platform group eligible for Owner.

**Prove it in an interview** ([questions](interview-questions.md)): How would you design an Azure landing zone for a company with twenty application teams? A new policy broke deployments in production. How would you roll out policy next time? How do you prove to an auditor that only approved people had Owner last quarter?

