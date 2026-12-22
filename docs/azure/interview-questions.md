# 8/24 Elite Cloud Admin Lab: Azure interview questions

Names follow the UK version of the lab (UK South, contoso.co.uk). Switch the lab to the US for East US names.

Model answers to adapt with your own examples. Say what you did, why, and how you checked it. [Back to the Azure track](README.md).

## Foundations

**Explain the Azure resource hierarchy.**

At the top is the Microsoft Entra tenant and its tenant root group. Management groups sit below it, up to six levels deep, and hold subscriptions. Each subscription is a billing and access boundary that holds resource groups, which hold the resources. Policy and role assignments are inherited downwards, so you set guardrails high and access low, and production gets its own subscriptions.

**What is the shared responsibility model?**

The provider secures the cloud itself: buildings, hardware, the hypervisor and the inside of its managed services. You secure what you put in it: identities, access, data, configuration, network rules and, for servers, the operating system. The more managed the service, the more the provider does, but identity and data are always yours.

**Regions and availability zones: when do you need each?**

Zones are separate datacentres in one region, so zone-redundant services such as ZRS storage survive a datacentre failure with no data loss. A second region, such as the UK West pair for GRS, protects against a regional disaster, but copies are asynchronous, failover takes planning, and data residency rules may limit which regions you can use.

## Identity

**How would you set up a new starter so they have the right access on day one?**

Create the user in Entra ID with the right sign-in name, usage location, department and manager, and an auto-generated password, or better a Temporary Access Pass. Add them to the groups for their role, not a copy of a colleague's, so licences and Azure role assignments follow. Make sure Conditional Access requires MFA from the first sign-in, and give no admin roles.

**An administrator leaves on bad terms. What do you do?**

Within the hour: block sign-in and revoke sessions in Entra ID, reset the password and disable their devices. Remove them from admin and access groups, their Entra roles and eligible PIM assignments, and any role assigned to them directly. Remove app registrations and secrets they own, rotate storage account keys and passwords they knew, keep the mailbox for their manager, and record every step with times.

**What is a managed identity, and why use one?**

An identity in Entra ID that Azure manages for a resource such as a VM, a function or an app. Azure creates and rotates its credentials, so there is no secret in code or config to leak. System-assigned identities live and die with the resource; user-assigned ones can be shared and outlive it. Give it a narrow role, such as Storage Blob Data Reader on one account.

**What are break-glass accounts, and how do you look after them?**

Two emergency access accounts that still get in when MFA, Conditional Access or PIM fails: cloud-only on the onmicrosoft.com domain, with a permanent Global Administrator assignment, signing in with FIDO2 keys kept in a safe. Alert the security team on every sign-in, test them twice a year, and never use them for daily work.

**How do you handle a leaver in Entra ID and Azure?**

Block sign-in, revoke sessions, disable their devices, and remove them from groups, which removes their Azure role assignments and licences. Check direct role assignments and PIM eligibility, hand over owned apps and rotate any secrets they knew. Deleted users can be restored for 30 days.

## Access

**What is least privilege, and how do you apply it day to day?**

Give each identity only what it needs, at the smallest scope, for as long as it needs it. Day to day: assign roles to groups at the resource group or resource, use data roles such as Storage Blob Data Reader instead of Contributor, keep Owner for a few platform admins through PIM, and run access reviews so access nobody needs is removed.

**In Azure, why might someone with Contributor be able to read data in a storage account?**

Contributor can list the storage account keys, and an account key gives full access to all the data, bypassing Entra ID. Close that path by turning off storage account key access and granting data roles such as Storage Blob Data Reader instead.

## Storage

**Design secure storage for confidential contracts in Azure.**

A StorageV2 account in the right region with zone-redundant storage, anonymous access off and Shared Key off, so every request uses Entra ID and a data role. Selected networks or a private endpoint only, soft delete for blobs and containers, versioning, and immutability if the contracts are records. Lifecycle rules move old files to Cool or Cold. Storage Blob Data Reader for the Finance group, and reads logged through diagnostic settings.

**How do you share one file with an external auditor safely?**

Never make the container public. Create a user delegation SAS for that one blob: read only, HTTPS only, expiring in days, and signed with your Entra ID rather than the account key, so it can be revoked. Send the link through a separate channel, log its use, and let it expire.

**Soft delete, versioning and immutability: what is the difference?**

Soft delete keeps deleted blobs and containers for a retention period so you can undelete them. Versioning keeps every earlier version, so an overwrite can be rolled back too. Immutability, a time-based retention policy or a legal hold, stops anyone, even an admin, changing or deleting the data until it ends. Use all three for records.

**How do you stop storage ever becoming public across the whole organisation?**

Assign the Azure Policy that denies storage accounts allowing anonymous blob access at the top management group, so every subscription inherits it, and remediate the accounts that already allow it. Defender for Cloud reports anything that slips through, and with Shared Key off as well, a leaked key opens nothing.

## Privileged access

**What is PIM, and how would you roll it out?**

Privileged Identity Management makes powerful roles eligible instead of permanent. Start with discovery: who holds Global Administrator, Owner and User Access Administrator. Make them eligible, ideally through groups; require MFA or an authentication context, a justification and a ticket at activation; add approval for the most powerful roles with at least two approvers; set short activations and expiring assignments; and keep two break-glass accounts outside it.

**An engineer needs admin rights at 02:00 for an outage. Walk me through it.**

They open PIM and activate their eligible Owner role for an hour or two, with MFA, a reason and the incident number. If the role needs approval, the on-call manager approves it from their phone. They fix the outage and deactivate the role, and the activation, reason and approval are in the audit history for the morning review.

## Governance

**How do you keep data in Azure in one country?**

Assign the Allowed locations policy, and Allowed locations for resource groups, at the top management group with only UK South and UK West: in DoNotEnforce mode first, then enforced. Check each service's data residency, choose redundancy that stays in the country (GRS pairs UK South with UK West), and watch the compliance report.

**How do you keep cloud costs under control as an admin?**

Tag everything with an owner and cost centre, enforced by Azure Policy. Set budgets with alerts on each subscription and resource group, review Cost Management weekly for spikes, act on Advisor's recommendations for idle or oversized resources, pick storage tiers and lifecycle rules well, and switch off or schedule what is not production.

## Operations

**Someone deleted a production resource. How do you find out who, and recover?**

The Activity log for the resource group shows the delete operation and who called it, in the portal or with az monitor activity-log list. Recover from soft delete, backup or infrastructure as code, depending on the resource: Key Vault and storage have soft delete, and VMs have Azure Backup. Then put a delete lock on what must never go, and review who has delete rights.

**How do you make sure you run a command in the right place?**

Check before acting: az account show. Keep a separate login context per environment, put --subscription in the command itself for production, and protect production with locks and deny effects in case you still get it wrong.

## Scenario

**You are moving from support into infrastructure. What would you do in your first 30 days on a new cloud estate?**

Learn the hierarchy, naming and tagging standards. Get read-only access everywhere and map what exists. Review privileged access, public storage, MFA coverage, budgets and the expiry dates of certificates and secrets. Read the runbooks and shadow changes. Then automate one small, repeated task and write down everything you find.

**A developer asks for Owner on the production subscription. What do you do?**

Ask what they need to do. Usually Contributor, or a narrower role on one resource group, covers it. If Owner is truly needed, make it eligible through PIM with approval and a time limit, never a standing assignment, and record the justification.

## Expert

**How would you design an Azure landing zone for a company with twenty application teams?**

Management groups for platform and landing zones, with corp and online beneath, and sandboxes kept apart. Policy at the top: allowed locations, required tags, no public storage, diagnostics to a central workspace. Subscriptions vended by a pipeline with the same baseline: a network peered to a hub, budgets, groups for access and PIM for Owner. Everything in Bicep or Terraform, reviewed by pull request.

**A new policy broke deployments in production. How would you roll out policy next time?**

Test in a non-production management group first, then assign at the top in DoNotEnforce mode, read the compliance results, and give teams time to fix what would fail. Use exemptions with an end date for real exceptions, enforce once compliance is clean, and keep definitions and assignments as code, so every change is reviewed and can be rolled back.

**How do you prove to an auditor that only approved people had Owner last quarter?**

Show the PIM settings for Owner (eligible only, approval, MFA, short activations), the access review results for each quarter, and the PIM audit history of every activation with its reason, ticket and approver. Back it with the Activity log entries for role assignment changes, kept in a Log Analytics workspace the admins cannot change.

## Azure

**Walk me through setting up a new subscription for a production workload.**

Place it under the production management group so policies such as allowed locations and required tags apply. Create resource groups per workload with the naming standard and tags, assign roles to Entra groups at the right scope (Reader and data roles for most, PIM for Owner), add a budget with alerts, send activity logs to the central Log Analytics workspace, and put CanNotDelete locks on the production groups.

## Networking

**How do you give admins access to Azure VMs that have no public IP?**

Azure Bastion in a subnet named AzureBastionSubnet, /26 or larger, with the VM NSGs allowing RDP and SSH only from that subnet. Admins sign in to the portal with Entra ID and MFA, then connect in the browser or with the native client. Defender for Cloud's just-in-time VM access is another option for specific ports.

**A VM in a new virtual network cannot reach the internet. What do you check?**

First whether the subnet is private: virtual networks created after 31 March 2026 default to private subnets with no implicit outbound access. Then the outbound method (NAT gateway, load balancer outbound rules or a public IP), NSG outbound rules, route tables such as a 0.0.0.0/0 route to a firewall, and DNS. Network Watcher next hop and IP flow verify confirm each step.

**What is a private endpoint, and why does DNS matter?**

A private endpoint gives a service such as a storage account a private IP in your virtual network. Clients must resolve the service's normal name to that IP, which the privatelink private DNS zone does. Without the zone linked to the network, clients still resolve the public address and go over the internet, or get blocked by the service firewall.

## Compute

**How do you patch Azure VMs at scale?**

Azure Update Manager: periodic assessment shows missing updates every day, and maintenance configurations install them in scheduled windows, scoped by tags or dynamic scopes. Patch development first, production a week later, and report compliance. It covers Arc-enabled servers on-premises too.

**How do you back up a Trusted launch VM, and how do you know it works?**

Azure Backup with the Enhanced policy, which is what the portal offers for Trusted launch and allows several backups a day, in a Recovery Services vault in the same region. Then test a restore to a new VM regularly: a backup job that succeeds is not proof that the restore works.

## Secrets

**Key Vault: Azure RBAC or access policies?**

Azure RBAC. It is the default for new vaults from API version 2026-02-01, works with PIM and Conditional Access, and assignments are managed like any other Azure role. With access policies, anyone who can change the vault can grant themselves access. Apps get Key Vault Secrets User through a managed identity.

**What do soft delete and purge protection do in Key Vault?**

Soft delete keeps deleted vaults and objects recoverable for 7 to 90 days, 90 by default and set at creation. Purge protection stops anyone purging them before that period ends and cannot be turned off once on. Services using customer-managed keys, such as Storage, need it.

## Troubleshooting

**Someone can see a storage account but cannot open the files in it. How do you work the ticket?**

I read the storage log for the request first. AuthorizationPermissionMismatch means they signed in but have no data role; AuthorizationFailure points at the storage firewall; KeyBasedAuthenticationNotPermitted means Shared Key is off. Most often they have Reader, a management role, so I assign Storage Blob Data Reader to their group at the container, wait a few minutes, and check the log shows 200.

**A new VM cannot reach the internet. Walk me through it.**

I confirm the symptom from the VM, then check the path: does the subnet have an explicit way out, a NAT gateway, a load balancer outbound rule or a public IP? New virtual networks have private subnets, so there is no default outbound any more. Then NSG outbound rules, and any route table sending 0.0.0.0/0 to a firewall. The fix is usually a NAT gateway on the subnet.

**A deployment fails with a deny you did not write. Where do you look?**

RequestDisallowedByPolicy means Azure Policy denied it, and Owner does not bypass it. The error names the policy assignment and its scope, often a management group. I read what it allows, fix the request to comply, and only ask for an exemption when there is an approved reason.

