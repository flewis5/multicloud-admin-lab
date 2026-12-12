# 8/24 Elite Multi-Cloud Admin Lab: interview questions

Names follow the UK version of the lab (UK South, London and eu-west-2, contoso.co.uk). Switch the lab to the US for East US, us-east1 and us-east-1 names.

Model answers to adapt with your own examples. Say what you did, why, and how you checked it. The first section applies to every cloud; each track then has ten questions of its own.

## Every track

### Foundations

**Explain the resource hierarchy in Azure, Google Cloud and AWS.**

Azure: an Entra tenant with a root management group, then management groups, subscriptions, resource groups and resources. Google Cloud: an organisation, folders, projects and resources. AWS: an organisation with a management account, organisational units, member accounts and resources. Policies and access flow downwards, and subscriptions, projects and accounts are the billing and isolation boundaries.

**What is the shared responsibility model?**

The provider secures the cloud itself: buildings, hardware, the hypervisor and the inside of its managed services. You secure what you put in it: identities, access, data, configuration, network rules and, for servers, the operating system. The more managed the service, the more the provider does, but identity and data are always yours.

**Regions and availability zones: when do you need each?**

Zones are separate datacentres in one region, so zone-redundant services survive a datacentre failure with no data loss. A second region protects against a regional disaster, but copies are usually asynchronous, failover takes planning, and data residency rules may limit which regions you can use.

### Identity

**How would you set up a new starter so they have the right cloud access on day one?**

Create them from HR data or a standard process with department, manager and usage location set. Add them to role-based groups for licences, their team and cloud access. Keep them in the MFA policy and give them a Temporary Access Pass for the first sign-in. Let SCIM provision them into AWS and Google Cloud, give no admin roles, and check with them on day one.

**An administrator leaves on bad terms. What do you do?**

Disable the account and revoke sessions in Entra. Remove privileged roles and group memberships. Confirm SCIM has disabled them in AWS and Google Cloud, and end any AWS role session they already have with the prepared deny policy and by deleting their Identity Center session. Rotate keys and passwords they knew, check the audit logs for recent changes, keep the mailbox and files for the manager, and record every step with times.

**Managed identity, service account, IAM role: what are they and why use them?**

They are identities for workloads rather than people: a managed identity in Azure, a service account in Google Cloud and an IAM role in AWS. Attached to a server, function or container, they get short-lived tokens automatically, so there is no password or key to store, rotate or leak. Grant them roles like any other identity, as narrowly as possible.

### Access

**What is least privilege, and how do you apply it day to day?**

Give the narrowest role, at the narrowest scope, for the shortest time that does the job. In practice: grant groups, not people; prefer data roles and predefined roles over Owner, Editor or AdministratorAccess; use just-in-time elevation such as Entra PIM for admin rights; and review access regularly, removing what nobody uses.

**In Azure, why might someone with Contributor be able to read data in a storage account?**

Contributor can list the storage account keys, and an account key gives full access to all the data, bypassing Entra ID. Close that path by turning off storage account key access and granting data roles such as Storage Blob Data Reader instead.

**How does AWS decide whether a request is allowed?**

It starts from deny. An explicit deny anywhere, in an identity policy, a resource policy, an SCP, an RCP, a permissions boundary or a session policy, ends it. Otherwise the limits that apply, such as SCPs, must allow it, and an identity-based or resource-based policy must allow it.

**What are Google Cloud basic roles, and why avoid them?**

Owner, Editor and Viewer are legacy roles that span almost every service. Editor can change nearly everything, and through convenience values on new buckets even project Viewers can read objects. Use predefined or custom roles at the narrowest scope, and remove convenience bindings from sensitive buckets.

### Storage

**Design secure storage for confidential contracts in one cloud of your choice.**

In the right region with zone redundancy; no public access; identity-only access with data roles for a Finance group and key access off; network limited to the office and the app; encryption with a customer-managed key if security needs control; soft delete, versioning and, for signed records, immutability or Object Lock; tags for cost; and alerts and logs for access.

**How do you share one file with an external auditor safely?**

Use a time-limited link rather than opening the storage: a user delegation SAS in Azure, a signed URL in Google Cloud or a presigned URL in AWS. Read-only, HTTPS only, as short as practical and never more than 7 days. Remember that an AWS presigned URL dies with the credentials that signed it.

**Soft delete, versioning and immutability: what is the difference?**

Soft delete keeps deleted data for a retention period so you can undelete it. Versioning keeps previous versions whenever data is overwritten. Immutability, or Object Lock in AWS, stops anyone, even an administrator, changing or deleting data until a retention date, for records that must not change.

**How do you stop storage ever becoming public across the whole organisation?**

Enforce it centrally: in Azure, the built-in policy "Storage account public access should be disallowed" with a deny effect; in Google Cloud, the storage.publicAccessPrevention organisation policy; in AWS, account-level Block Public Access, with an SCP that stops anyone turning it off. Then monitor with Defender for Cloud, Security Command Center or IAM Access Analyzer.

### SSO

**Explain how SAML single sign-on works.**

The user goes to the service provider, such as the AWS access portal. It redirects them to the identity provider, Entra ID, which signs them in with MFA and Conditional Access, then sends back a signed assertion naming the user. The service provider checks the signature against the certificate it was given and lets them in. No password ever reaches the service provider.

**What is SCIM, and what problems does it solve?**

SCIM is a standard API that the identity provider uses to create, update and disable accounts in another system. It means new starters exist in AWS or Google Cloud before they first sign in, changes such as name or department flow through, and leavers are disabled automatically instead of being forgotten.

**SSO into AWS suddenly fails for everyone. What do you check?**

Start with what changed and what expired: the SAML signing certificate in Entra, the metadata AWS holds, the identity source setting in IAM Identity Center, and recent changes to the app or Conditional Access. Look at the Entra sign-in logs for the app and the exact AWS error. Keep a break-glass path into AWS while you fix it.

### Governance

**How do you keep data in one country across three clouds?**

With guardrails rather than good intentions: the Allowed locations policy in Azure, the gcp.resourceLocations organisation policy in Google Cloud and a region-deny SCP in AWS, applied at the top of each hierarchy. Choose storage redundancy that stays in the country, and check backups and logs land there too.

**How do you keep cloud costs under control as an admin?**

Tag or label everything for an owner and cost centre, enforced by policy. Set budgets with alerts per subscription, project or account. Review cost reports weekly for spikes, act on recommendations for idle or oversized resources, choose storage tiers and lifecycle rules well, and switch off or schedule non-production resources.

### Operations

**Someone deleted a production resource. How do you find out who, and recover?**

Check the management audit log: the Azure Activity log, Google Cloud Admin Activity logs or CloudTrail, filtered on delete operations and the time. Then recover: undelete projects within 30 days, restore from soft delete or versions, or from backup. Afterwards add the protection that was missing, such as a lock, a lien or a deny policy.

**How do you make sure you run a command in the right place?**

Check before acting: az account show, gcloud config list, aws sts get-caller-identity. Use named configurations or profiles for each environment, put the subscription, project or profile in the command itself for production, and protect production with locks, liens and deny policies in case you still get it wrong.

### Scenario

**You are moving from support into infrastructure. What would you do in your first 30 days on a new cloud estate?**

Learn the hierarchy, naming and tagging standards. Get read-only access everywhere and map what exists. Review privileged access, public storage, MFA coverage, budgets and the expiry dates of certificates and tokens. Read the runbooks and shadow changes. Then automate one small, repeated task and write down everything you find.

## Azure track

### Azure

**Walk me through setting up a new subscription for a production workload.**

Place it under the production management group so policies such as allowed locations and required tags apply. Create resource groups per workload with the naming standard and tags, assign roles to Entra groups at the right scope (Reader and data roles for most, PIM for Owner), add a budget with alerts, send activity logs to the central Log Analytics workspace, and put CanNotDelete locks on the production groups.

### Networking

**How do you give admins access to Azure VMs that have no public IP?**

Azure Bastion in a subnet named AzureBastionSubnet, /26 or larger, with the VM NSGs allowing RDP and SSH only from that subnet. Admins sign in to the portal with Entra ID and MFA, then connect in the browser or with the native client. Defender for Cloud's just-in-time VM access is another option for specific ports.

**A VM in a new virtual network cannot reach the internet. What do you check?**

First whether the subnet is private: virtual networks created after 31 March 2026 default to private subnets with no implicit outbound access. Then the outbound method (NAT gateway, load balancer outbound rules or a public IP), NSG outbound rules, route tables such as a 0.0.0.0/0 route to a firewall, and DNS. Network Watcher next hop and IP flow verify confirm each step.

**What is a private endpoint, and why does DNS matter?**

A private endpoint gives a service such as a storage account a private IP in your virtual network. Clients must resolve the service's normal name to that IP, which the privatelink private DNS zone does. Without the zone linked to the network, clients still resolve the public address and go over the internet, or get blocked by the service firewall.

### Compute

**How do you patch Azure VMs at scale?**

Azure Update Manager: periodic assessment shows missing updates every day, and maintenance configurations install them in scheduled windows, scoped by tags or dynamic scopes. Patch development first, production a week later, and report compliance. It covers Arc-enabled servers on-premises too.

**How do you back up a Trusted launch VM, and how do you know it works?**

Azure Backup with the Enhanced policy, which is what the portal offers for Trusted launch and allows several backups a day, in a Recovery Services vault in the same region. Then test a restore to a new VM regularly: a backup job that succeeds is not proof that the restore works.

### Secrets

**Key Vault: Azure RBAC or access policies?**

Azure RBAC. It is the default for new vaults from API version 2026-02-01, works with PIM and Conditional Access, and assignments are managed like any other Azure role. With access policies, anyone who can change the vault can grant themselves access. Apps get Key Vault Secrets User through a managed identity.

**What do soft delete and purge protection do in Key Vault?**

Soft delete keeps deleted vaults and objects recoverable for 7 to 90 days, 90 by default and set at creation. Purge protection stops anyone purging them before that period ends and cannot be turned off once on. Services using customer-managed keys, such as Storage, need it.

### Identity

**How do you handle a leaver in Entra ID and Azure?**

Block sign-in, revoke sessions, disable their devices, and remove them from groups, which removes Azure role assignments, licences and SCIM-provisioned access elsewhere. Check direct role assignments and PIM eligibility, hand over owned apps and rotate any secrets they knew. Deleted users can be restored for 30 days.

### Scenario

**A developer asks for Owner on the production subscription. What do you do?**

Ask what they need to do. Usually Contributor, or a narrower role on one resource group, covers it. If Owner is truly needed, make it eligible through PIM with approval and a time limit, never a standing assignment, and record the justification.

## Google Cloud track

### Organisation

**How would you structure a Google Cloud organisation for a new company?**

Folders for environments or business units (Production, Non-production, Shared), a project per workload and environment, organisation policies at the top for locations, no service account keys and no external IPs, Cloud Identity groups for IAM, a billing account with budgets, and log sinks to a central logging project.

### Networking

**How do admins SSH into VMs that have no external IP?**

Identity-Aware Proxy TCP forwarding: a firewall rule allows tcp:22 from 35.235.240.0/20, admins get IAP-secured Tunnel User, and OS Login ties SSH to their IAM roles. gcloud compute ssh --tunnel-through-iap does the rest.

**Automatic or custom mode VPC?**

Custom mode for anything real: you choose every subnet and range, so nothing clashes with the office, other VPCs or partners. Automatic mode creates a subnet in every region from 10.128.0.0/9, which overlaps between automatic networks.

**What are Cloud NAT and Private Google Access for?**

Both serve VMs without external IPs. Cloud NAT lets them start connections to the internet, for updates. Private Google Access lets them reach Google APIs such as Cloud Storage. Private Google Access is set per subnet; Cloud NAT sits on a Cloud Router in each region.

### Compute

**Why not use the Compute Engine default service account?**

It is shared by every VM in the project, and in organisations created before May 2024 it usually has the Editor role. With the cloud-platform scope, any code on any VM could use that. Each workload should run as its own service account with only its roles.

### Secrets

**How does rotation work in Secret Manager?**

A rotation schedule only sends a SECRET_ROTATE message to the secret's Pub/Sub topics. A subscriber, such as a Cloud Run function, creates the new password, adds a new version and updates the system that uses it. Keep the previous version enabled until the new one is proven, then disable it, and destroy it later.

**How do you restrict who can read a secret?**

Grant Secret Manager Secret Accessor on the individual secret to the workload's service account, not on the project. Remember that Owner on the project can read every secret too (Editor and Viewer cannot). Turn on Data Access audit logs, off by default, to see reads.

### Identity

**How do you remove service account keys from CI/CD?**

Workload Identity Federation: a workload identity pool and provider for GitHub, GitLab or another OIDC issuer, mapped to the service account, so the pipeline swaps its own token for short-lived Google credentials. Then enforce iam.disableServiceAccountKeyCreation and delete the old keys.

**Service Account User versus Service Account Token Creator?**

Service Account User lets someone attach the account to resources or run jobs as it. Token Creator lets them mint its access tokens directly, which is impersonation. Both are as powerful as the account itself, so grant them narrowly.

### Scenario

**A bucket should be readable by one team only, but every project Viewer can read it. Why?**

New buckets give project Viewers read access through convenience bindings: projectViewer with the legacy bucket and object reader roles. Remove the projectViewer legacyObjectReader binding from the bucket and grant the team Storage Object Viewer on that bucket only.

## AWS track

### Organisation

**How would you set up a multi-account AWS environment?**

AWS Organizations, ideally through Control Tower: OUs for Security, Infrastructure, Workloads (Prod and Non-prod) and Sandbox, SCPs for allowed Regions and to protect logging, centralised root access, IAM Identity Center connected to Entra ID, CloudTrail to a log archive account and budgets per account.

### Networking

**Security groups versus network ACLs?**

Security groups are stateful, allow-only and attach to network interfaces: replies come back automatically. Network ACLs are stateless, ordered by rule number with allows and denies, and apply to whole subnets, so return traffic on ephemeral ports must be allowed too. Most designs rely on security groups and keep NACLs simple.

**How do you keep S3 traffic from private subnets off the internet and off the NAT bill?**

A gateway VPC endpoint for S3 on the private route tables. It has no charge, traffic stays on the AWS network, and an endpoint policy or a bucket policy with aws:SourceVpce can limit which buckets are reachable.

### Compute

**How do you get into an EC2 instance with no inbound ports?**

Session Manager. The instance needs the SSM Agent, an instance profile with AmazonSSMManagedInstanceCore and HTTPS to the ssm, ssmmessages and ec2messages endpoints, through a NAT gateway or interface endpoints. Access is controlled with IAM and every session is logged.

**Why require IMDSv2?**

IMDSv2 needs a session token from a PUT request, which most server-side request forgery cannot obtain, so the role's credentials stay put. Require it per instance and as the account default in each Region, use the MetadataNoToken metric to find IMDSv1 callers, then enforce it.

**How do you make sure every new EBS volume is encrypted?**

Turn on EBS encryption by default in each Region, with the aws/ebs key or a customer managed key. It is free and only affects new volumes, so encrypt existing ones by snapshot, encrypted copy and restore. An SCP or AWS Config rule catches exceptions.

### Secrets

**How do you rotate a database password with Secrets Manager?**

For RDS, Aurora or Redshift, managed rotation. Otherwise a Lambda rotation function that creates a new password, sets it on the database, tests it and marks the new version current. Apps read the secret at runtime, so nothing is redeployed.

### Identity

**IAM users or roles for workloads?**

Roles. An instance profile, a Lambda execution role or EKS Pod Identity gives temporary credentials that rotate automatically, while IAM users with access keys are long-lived secrets that leak. For workloads outside AWS, IAM Roles Anywhere or OIDC federation.

**What is a permissions boundary?**

A managed policy set as the maximum permissions for a user or role. Effective permissions are the overlap of the boundary and the identity policies, so even if someone attaches AdministratorAccess later, the role can only do what the boundary allows.

### Scenario

**A leaver was removed from IAM Identity Center, but CloudTrail shows their activity an hour later. Why, and what do you do?**

Removing or disabling the user stops new sign-ins, but a role session they already had lasts until it expires, up to the permission set's session duration. Add their Identity Center user ID to the prepared deny policy, delete their active sessions in Identity Center, and keep the deny for 12 hours.

