# 8/24 Elite Multi-Cloud Admin Lab: academy notes

Names follow the UK version of the lab (UK South, London and eu-west-2, contoso.co.uk). Switch the lab to the US for East US, us-east1 and us-east-1 names.

The first eight modules apply to every cloud. Each track then adds four of its own.

## Every track

### 1. Cloud foundations: the model, regions and the hierarchy

Before you click anything, know where it will live, who pays for it and which rules apply to it. All three clouds answer those questions with a hierarchy.

> **Think of it like this.** A serviced office building: the organisation is the lease, management groups, folders or OUs are floors, subscriptions, projects and accounts are offices with their own meters, and resources are the desks.

- Shared responsibility: the provider runs the buildings, power, hardware and its services. You own identities, access, data, configuration and anything you build on top.
- A region is a geographic area; availability zones are separate datacentres inside it. Spreading across zones survives a datacentre failure; a second region survives a regional disaster.
- Azure: tenant > management groups > subscriptions > resource groups > resources. Google Cloud: organisation > folders > projects > resources. AWS: organisation > OUs > accounts > resources.
- Policies and access set at one level flow down to everything below it. Put things in the right place first: moving them later is work.
- Subscriptions, projects and accounts are your billing and isolation boundaries: keep production apart from development.
- Name and tag everything to a standard: many names are permanent, and tags drive the cost reports.

Check yourself:

1. What is the main billing and isolation boundary in Google Cloud?
   <details><summary>Answer</summary>A project. Projects hold resources, turn on APIs and link to a billing account.</details>
2. Data must survive the loss of one datacentre, but not a whole region. What do you need?
   <details><summary>Answer</summary>Zone redundancy within the region. Availability zones are separate datacentres in one region.</details>
3. Who decides who can read your storage?
   <details><summary>Answer</summary>You, the customer. Access and data are always the customer's side of shared responsibility.</details>

### 2. Identity: users, groups and service identities

Every request in every cloud comes from an identity. Get identities right and access control becomes simple; get them wrong and nothing else saves you.

> **Think of it like this.** Badges at the security desk: one badge per person from one desk, groups instead of door-by-door lists, and separate badges for the robots that work nights.

- People get one identity from one directory: Microsoft Entra ID in this lab, federated into the other clouds.
- Grant access to groups, not individuals, so joiners and leavers become group membership changes.
- Workloads get their own identities: managed identities in Azure, service accounts in Google Cloud, IAM roles in AWS. No passwords or keys in code.
- MFA for everyone. Azure now requires it for the portal, the CLI and PowerShell.
- Joiner, mover, leaver: create with the right attributes, change access when the job changes, remove everything the day they go.
- Keep two break-glass admin accounts outside normal policies, with long passwords stored safely and an alert whenever they are used.

Check yourself:

1. A script on an Azure server needs to read a storage account. What should it use?
   <details><summary>Answer</summary>A managed identity with a data role. A managed identity has no secret to leak.</details>
2. What is the best way to give 30 analysts access to a bucket?
   <details><summary>Answer</summary>Grant a group and manage its membership. Groups scale and make leavers easy.</details>
3. Why keep two break-glass accounts?
   <details><summary>Answer</summary>To get back in if SSO or MFA breaks, under tight control. They are the way back in when normal sign-in is broken.</details>

### 3. Access control: role, scope and inheritance

Every grant in every cloud answers the same three questions: who, which role, and where. The clouds differ in the details, and the details are where breaches happen.

> **Think of it like this.** Keys to a building: the role is what the key opens, the scope is which floor it works on, and a master key for the whole building is a master key for every floor.

- Who, role, scope: write every request in that form before you grant it.
- Assignments are inherited downwards: a role on a subscription, folder or account reaches everything below it, including things created later.
- Least privilege: the narrowest role at the narrowest scope that does the job, for only as long as needed.
- Management plane versus data plane: managing a storage account is not the same as reading its files. Azure keeps them in different roles.
- Broad roles (Owner, Editor, AdministratorAccess) belong to a few platform admins, if anyone.
- Denies: AWS explicit denies and Google Cloud deny policies override allows. Azure relies on locks and policy rather than denies you write yourself.

Check yourself:

1. In Azure, Contributor on a storage account can read its blobs because...
   <details><summary>Answer</summary>Contributor can list the account keys, and a key opens all the data. Listing keys is a management action that gives full data access, unless key access is turned off.</details>
2. An SCP denies an action that a permission set allows. What happens?
   <details><summary>Answer</summary>Denied: an explicit deny always wins. Explicit deny beats any allow.</details>
3. Which Google Cloud role reads objects in a bucket and nothing else?
   <details><summary>Answer</summary>roles/storage.objectViewer. Storage Object Viewer lists and reads objects.</details>

### 4. Storage services, redundancy and cost

Three kinds of storage, several ways to copy it, and price lists that reward knowing how often you read your data.

> **Think of it like this.** A filing system: the desk drawer is fast and dear, the basement archive is cheap but you pay the porter every time you fetch a box.

- Object storage (Blob Storage, Cloud Storage, S3) for files and archives; file shares (Azure Files, Filestore, EFS) for SMB or NFS; block disks (Managed Disks, Persistent Disk, EBS) for servers.
- Redundancy: Azure LRS, ZRS, GRS and GZRS; Google Cloud regions, dual-regions and multi-regions; S3 Standard stores across at least three availability zones.
- Tiers and classes trade storage price against read price: Hot, Cool, Cold and Archive; Standard, Nearline, Coldline and Archive; S3 Standard, Standard-IA and the Glacier classes.
- Lifecycle rules move or delete data automatically as it ages.
- Minimum storage periods and retrieval fees mean the cheapest class is not always the cheapest bill.
- Storage account and bucket names are global and appear in web addresses: no secrets in names.

Check yourself:

1. Which Azure redundancy keeps copies in three zones of one region?
   <details><summary>Answer</summary>ZRS. Zone-redundant storage.</details>
2. Contracts are read in their first months, then rarely, but must still open instantly. Which S3 class suits them later?
   <details><summary>Answer</summary>Glacier Instant Retrieval. Millisecond reads at a lower storage price.</details>
3. Where does a Cloud Storage bucket go if you choose no location?
   <details><summary>Answer</summary>The US multi-region. The default is the US multi-region.</details>

### 5. Storage security: the five locks

Most cloud data leaks are storage left open by a setting, not clever hacking. Five locks, the same in every cloud.

> **Think of it like this.** A filing room with five locks: no open window to the street, badges instead of a master key under the mat, a door only from inside the building, a safe for the most sensitive files, and copies in case of fire.

- No public access: Allow Blob anonymous access off, public access prevention, S3 Block Public Access.
- Identity, not keys: Entra ID with data roles, IAM on buckets, IAM policies; turn off Shared Key in Azure; no service account keys.
- Network: firewalls, selected networks and private endpoints; VPC Service Controls; VPC endpoints for S3.
- Encryption: always on at rest; customer-managed keys when security must control and audit the key.
- Recovery: soft delete, versioning, and immutability or Object Lock for records that must not change.
- Share single files with time-limited links: a user delegation SAS, a signed URL or a presigned URL, each 7 days at most.

Check yourself:

1. Which setting makes it impossible for any Azure container to be made public?
   <details><summary>Answer</summary>Allow Blob anonymous access: off. It overrides every container's public setting.</details>
2. A presigned URL signed with SSO credentials stopped working after an hour. Why?
   <details><summary>Answer</summary>It ends when the signing credentials expire. Temporary credentials limit the URL.</details>
3. What protects against an overwrite as well as a delete?
   <details><summary>Answer</summary>Versioning. Versions keep the previous content.</details>

### 6. Single sign-on and provisioning

One identity everywhere: Entra ID signs people in to AWS and Google Cloud, and creates and removes their accounts there automatically.

> **Think of it like this.** A trusted passport: AWS and Google do not check your password, they check Entra's stamp. SCIM is the list Entra sends ahead, so the border knows who to expect and who has been cancelled.

- SAML (or OpenID Connect) signs people in: the identity provider, Entra ID, vouches for the user; the service provider, AWS or Google, trusts its signature.
- The trust is a metadata exchange: the service provider's Entity ID and ACS URL go into Entra; Entra's certificate and sign-in URL go to the service provider.
- SCIM provisioning creates, updates and disables accounts in the other cloud automatically, from the groups assigned to the app.
- Assign groups directly: IAM Identity Center does not unpack nested groups.
- Names must match: the Name ID that SSO sends must equal the username that provisioning created.
- Things expire: Entra SAML certificates (three years by default) and AWS SCIM tokens (one year). Send the warnings to a team mailbox and keep a runbook.
- Exceptions: Google super admins and break-glass accounts bypass SSO, so give them strong MFA of their own.

Check yourself:

1. What does SCIM add on top of SAML?
   <details><summary>Answer</summary>Automatic creation and removal of accounts. SAML signs in; SCIM provisions.</details>
2. You test Google SSO with your super admin and it works. What did you prove?
   <details><summary>Answer</summary>Nothing: super admins never use SSO. Super admins always sign in with Google credentials.</details>
3. Engineers in a group nested inside the assigned group get "user not found" in AWS. The fix?
   <details><summary>Answer</summary>Assign their team group directly. Nested groups are not unpacked.</details>

### 7. Guardrails and cost control

Roles decide who may do something. Guardrails decide what may be done at all, whoever asks.

> **Think of it like this.** The building's fire code: it applies to every tenant, whatever their lease says.

- Guardrails stop mistakes whatever someone's role: Azure Policy, Google Cloud organisation policies, AWS SCPs and RCPs.
- Location rules keep data where the law and contracts say: Allowed locations, gcp.resourceLocations, a region-deny SCP.
- Deletion protection: Azure locks, Google Cloud liens, AWS deny statements and termination protection.
- Budgets alert; they do not stop spending. Wire them to automation if you need a hard stop.
- Tags and labels drive cost allocation: enforce them with policy rather than hope.
- Where the tool allows (Azure Policy's Audit effect, Google Cloud's dry-run policies), report first, fix what it finds, then deny.

Check yourself:

1. Does an Azure budget stop resources when it is exceeded?
   <details><summary>Answer</summary>No: it alerts, and automation must act. Budgets notify.</details>
2. What protects a Google Cloud project from deletion?
   <details><summary>Answer</summary>A lien. A lien blocks resourcemanager.projects.delete.</details>
3. An SCP allows only eu-west-2. An administrator in a member account launches elsewhere. Result?
   <details><summary>Answer</summary>Denied by the SCP. SCPs cap every identity in member accounts, administrators included.</details>

### 8. Day-to-day operations

Infrastructure work is mostly requests and checks, done the same safe way every time.

> **Think of it like this.** A pilot's checklist: not because they forget how to fly, but because the day they skip it is the day it matters.

- Most of the job is requests: access, new environments, restores, shares, cost questions. Runbooks make them consistent.
- Check where you are before every change: which tenant, subscription, project, account and region.
- Change control: small changes, a second pair of eyes for production, and a way back.
- Audit logs answer "who did what": the Activity log, Cloud Audit Logs and CloudTrail record management actions; logging of data access has to be switched on.
- Review regularly: privileged access monthly or quarterly, public exposure and unused keys weekly, costs as they happen.
- Automate the repeats: scripts and infrastructure as code, once you have done it by hand and understand it.

Check yourself:

1. Which log shows who deleted an S3 bucket?
   <details><summary>Answer</summary>CloudTrail management events. DeleteBucket is a management event, always recorded.</details>
2. Before running a delete from the CLI, what do you check first?
   <details><summary>Answer</summary>Which subscription, project or account you are in. The wrong context is a classic outage.</details>
3. Object reads in Cloud Storage do not appear in the audit logs. Why?
   <details><summary>Answer</summary>Data Access logs are off by default and must be turned on. Admin Activity logs are always on; Data Access logs are opt-in.</details>

## Azure track

### 9. Azure from the top: tenant, management groups, subscriptions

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

### 10. Azure networking: VNets, NSGs, Bastion and private endpoints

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

### 11. Virtual machines and Key Vault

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

### 12. Identity and access in Azure: Entra ID, RBAC and PIM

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

## Google Cloud track

### 13. Google Cloud from the top: organisation, folders and projects

Google Cloud hangs everything from an organisation tied to your domain. Folders and projects decide who pays, who can act and which rules apply.

> **Think of it like this.** A university: the organisation is the university, folders are faculties, projects are departments with their own budgets, and organisation policies are the university rules no department can opt out of.

- The organisation resource belongs to a Cloud Identity or Google Workspace domain. Folders group projects by environment or team; projects hold the resources.
- Projects are the billing and isolation boundary. A project ID is permanent and globally unique, 6 to 30 characters.
- IAM grants are inherited: a role on a folder applies to every project in it. An inherited allow cannot be taken away lower down, except by a deny policy.
- Organisation policies are guardrails, such as constraints/gcp.resourceLocations for allowed locations and no service account keys.
- Organisations created on or after 3 May 2024 start with secure-by-default policies, such as no service account keys and no Editor for default service accounts.
- Labels are lowercase key-value pairs, up to 64 per resource, and feed billing reports. A lien stops a project being deleted.

Check yourself:

1. You grant a group Viewer on a folder. Where does it apply?
   <details><summary>Answer</summary>On every project in the folder. IAM grants are inherited down the hierarchy.</details>
2. How do you stop new resources being created outside London?
   <details><summary>Answer</summary>The organisation policy constraint gcp.resourceLocations. Resource locations are an organisation policy: creation outside the allowed values is refused.</details>
3. Can you change a project ID?
   <details><summary>Answer</summary>No, it is permanent. The project ID is permanent; only the display name can change.</details>

### 14. VPC networking: firewall rules, IAP, Cloud NAT

A Google Cloud VPC is global, its subnets regional. Keep VMs without external IPs, let admins in through IAP, and give the servers controlled ways out.

> **Think of it like this.** A VPC is a private road network across the world: subnets are local streets, firewall rules are gates, IAP is a guarded staff tunnel, and Cloud NAT is a one-way exit to the motorway.

- Use custom mode so you choose every subnet and range. Automatic mode creates a subnet in every region from 10.128.0.0/9.
- Every VPC has implied rules at the lowest priority: deny all ingress, allow all egress. Add allow rules only for what is needed.
- Firewall rules target VMs by network tag or service account, and the lower priority number wins.
- Identity-Aware Proxy lets admins SSH or RDP to VMs with no external IP: allow tcp:22 or 3389 from 35.235.240.0/20, and grant IAP-secured Tunnel User.
- Cloud NAT gives private VMs a way out for updates. Private Google Access, set per subnet, lets them reach Google APIs such as Cloud Storage.
- VPC Flow Logs sample connections per subnet, and Connectivity Tests explain why a packet is blocked.

Check yourself:

1. Which source range must a firewall rule allow for IAP TCP forwarding?
   <details><summary>Answer</summary>35.235.240.0/20. IAP connects to the VMs from 35.235.240.0/20.</details>
2. A VM without an external IP must read Cloud Storage. What is the simplest fix?
   <details><summary>Answer</summary>Turn on Private Google Access on its subnet. Private Google Access lets VMs with only internal IPs reach Google APIs.</details>
3. What do the implied rules of every VPC do?
   <details><summary>Answer</summary>Deny all ingress, allow all egress. They are always there, at the lowest priority.</details>

### 15. Compute Engine and Secret Manager

Each VM should be right-sized, private, Shielded, running as its own service account and backed up. Its secrets live in Secret Manager, read by that service account only.

> **Think of it like this.** A VM is a hired van: choose the right size, give the driver their own badge (a service account), log who has the keys (OS Login) and keep the receipts (snapshots). Secret Manager is a locker with numbered versions of each key.

- Pick a machine type for the job and let rightsizing recommendations adjust it. Shared-core e2 types suit light work only.
- Shielded VM: vTPM and integrity monitoring are on by default; turn Secure Boot on unless you need unsigned drivers.
- Give each workload its own service account. The Compute Engine default one is shared, and in older organisations has Editor.
- OS Login ties SSH to IAM roles, so access ends when the role goes. Block project-wide SSH keys too.
- Snapshot schedules back up persistent disks automatically, and snapshots are incremental.
- Secret Manager keeps versions of each secret. Grant Secret Accessor on the secret, use user-managed replication to keep copies where they must live, and remember that a rotation schedule only sends a Pub/Sub message.

Check yourself:

1. Which role reads a secret's value?
   <details><summary>Answer</summary>Secret Manager Secret Accessor. Viewer sees metadata; Version Adder can add versions but not read them.</details>
2. A rotation schedule fires. What does Secret Manager do?
   <details><summary>Answer</summary>Sends SECRET_ROTATE to the secret's Pub/Sub topics. You build what happens next, for example a function that adds the new version.</details>
3. Why give a VM its own service account?
   <details><summary>Answer</summary>So its token has only the roles that workload needs. Any code on the VM can use the VM's service account, so keep it narrow.</details>

### 16. IAM in Google Cloud: roles, service accounts and federation

Google Cloud IAM is bindings of members to roles on resources. Narrow roles, groups, service accounts without keys and deny policies keep it tidy.

> **Think of it like this.** Roles are job descriptions, bindings are contracts saying who does which job where, and service accounts are the robots that work nights.

- A binding is member, role and resource. Basic roles (Owner, Editor, Viewer) are broad: prefer predefined roles, or custom roles when needed.
- Grant to Cloud Identity groups, at the lowest level that works: project, folder, or the resource itself, such as a bucket or a secret.
- Service Account User lets someone run things as a service account; Service Account Token Creator lets them mint its tokens.
- Avoid service account keys: attach service accounts to resources on Google Cloud, and use Workload Identity Federation from GitHub, AWS or Azure.
- IAM Conditions add rules such as an expiry date. Deny policies block permissions whatever the allow policies say.
- The IAM recommender shows unused permissions to remove, and Policy Analyzer answers "who can access this?".

Check yourself:

1. What is the safest way for a GitHub Actions workflow to deploy to Google Cloud?
   <details><summary>Answer</summary>Workload Identity Federation. Federation swaps GitHub's short-lived token for a Google one: nothing to leak.</details>
2. Which role lets someone run things as a service account?
   <details><summary>Answer</summary>Service Account User. Service Account User is as powerful as the account itself.</details>
3. A deny policy blocks a permission that an allow policy grants. Which wins?
   <details><summary>Answer</summary>The deny policy. Deny policies are checked first and override allows.</details>

## AWS track

### 17. AWS from the top: Organizations, OUs and accounts

In AWS the account is the hard boundary. Organizations groups accounts into OUs, and service control policies set the most any account can ever do.

> **Think of it like this.** A holding company: the management account is head office, OUs are divisions, accounts are subsidiaries with their own books, and SCPs are group rules no subsidiary can override.

- AWS Organizations groups member accounts under a management account. Organisational units group accounts, such as Workloads > Prod.
- Accounts are the main isolation and billing boundary: separate production, development, security and log archive accounts.
- Service control policies set the maximum permissions for the accounts in an OU. They never grant anything, and they do not apply to the management account.
- Centralised root access removes root credentials from member accounts; privileged root tasks run from the management account.
- AWS Control Tower sets up a landing zone with controls and an account factory.
- Tags are case sensitive, up to 50 per resource. Activate them as cost allocation tags to use them in Cost Explorer.

Check yourself:

1. An SCP allows s3:*. Does that give anyone S3 access?
   <details><summary>Answer</summary>No: SCPs only set the maximum, identities still need IAM permissions. SCPs are filters, not grants.</details>
2. Where do SCPs have no effect?
   <details><summary>Answer</summary>The management account. Another reason to keep workloads out of the management account.</details>
3. Why use separate accounts for production and development?
   <details><summary>Answer</summary>They are hard boundaries for access, blast radius and billing. Nothing crosses an account boundary unless you allow it.</details>

### 18. VPC networking: subnets, security groups and endpoints

A VPC is your network in one Region. Servers belong in private subnets, security groups do most of the filtering, and endpoints keep AWS traffic private and cheap.

> **Think of it like this.** A VPC is a walled campus: subnets are buildings, the internet gateway is the main gate, a NAT gateway is a staff-only exit, security groups are the locks on each office door, and network ACLs are checkpoints at each building.

- A VPC lives in one Region and spans its Availability Zones; each subnet sits in one zone. The primary CIDR cannot be changed later, so never let it overlap.
- A public subnet has a route to an internet gateway. Servers go in private subnets, and NAT gateways let them start connections out.
- Security groups are stateful and allow-only, attached to network interfaces. Network ACLs are stateless, ordered by rule number, and apply to subnets.
- Gateway endpoints for S3 and DynamoDB have no charge. Interface endpoints reach other services privately, charged per hour and per GB.
- Session Manager replaces SSH and RDP: no inbound ports, no keys, and every session is logged.
- VPC Flow Logs record accepted and rejected traffic, and Reachability Analyzer shows which component blocks a path.

Check yourself:

1. What makes a subnet public?
   <details><summary>Answer</summary>A route to an internet gateway. The route table decides.</details>
2. The security group allows the traffic, but the replies are dropped. What is the likely cause?
   <details><summary>Answer</summary>A stateless network ACL with no outbound rule for the return ports. Network ACLs need rules in both directions.</details>
3. Which VPC endpoint type for S3 has no charge?
   <details><summary>Answer</summary>Gateway. Gateway endpoints for S3 and DynamoDB are free.</details>

### 19. EC2, Systems Manager and Secrets Manager

Run EC2 instances the modern way: no keys, no open ports, IMDSv2, encrypted volumes and scheduled backups. Their passwords live in Secrets Manager and rotate themselves.

> **Think of it like this.** An EC2 instance is a hire car: pick the size, keep the keys out of the glovebox (Session Manager, not key pairs), fit the immobiliser (IMDSv2) and insure it (AWS Backup). Secrets Manager is the key cabinet that changes the locks on schedule.

- Choose an instance type for the workload and let Compute Optimizer suggest changes. T-family instances are burstable.
- Require IMDSv2, and set it as the account default in each Region: session tokens block most server-side request forgery from stealing role credentials.
- Turn on EBS encryption by default in every Region you use. It is free and only affects new volumes.
- Session Manager needs the SSM Agent, an instance profile with AmazonSSMManagedInstanceCore and HTTPS to the ssm, ssmmessages and ec2messages endpoints.
- AWS Backup plans back up EC2, EBS, RDS and more on a schedule, chosen by tag.
- Secrets Manager rotates secrets with a Lambda function, or with managed rotation for RDS, Aurora and Redshift. A deleted secret waits 7 to 30 days, 30 by default.

Check yourself:

1. What does IMDSv2 add?
   <details><summary>Answer</summary>A session token required for metadata requests. The token comes from a PUT request most SSRF bugs cannot make.</details>
2. An instance never appears in Session Manager. What is most likely missing?
   <details><summary>Answer</summary>An instance profile with AmazonSSMManagedInstanceCore. Then check the network path to the three endpoints.</details>
3. You delete a secret with the defaults. What happens?
   <details><summary>Answer</summary>It is scheduled for deletion after a 30-day recovery window. You can restore it until the window ends.</details>

### 20. IAM in AWS: roles, policies and boundaries

People sign in through IAM Identity Center and workloads use roles. Policies, boundaries and SCPs together decide what actually happens, and an explicit deny always wins.

> **Think of it like this.** A role is a uniform in a locker: whoever is allowed to wear it gets its access, only while they wear it. A boundary is the building rule that no uniform ever opens the vault.

- IAM users have long-lived credentials; roles give temporary ones. People sign in through IAM Identity Center; workloads use roles.
- Policies come as identity-based (on users, groups and roles), resource-based (on buckets, keys and secrets), SCPs and permissions boundaries. An explicit deny anywhere wins.
- A role has a trust policy, which says who may assume it, and permissions policies, which say what it can do.
- A permissions boundary caps what a role or user can ever do, so teams can create their own roles safely.
- IAM Access Analyzer finds resources shared outside your organisation and unused access, and can generate policies from CloudTrail activity.
- Lock the root user away. With centralised root access, member accounts have no root credentials at all.

Check yourself:

1. Which part of a role says who can use it?
   <details><summary>Answer</summary>The trust policy. The trust policy names who may call sts:AssumeRole.</details>
2. An identity policy allows s3:DeleteObject and the bucket policy explicitly denies it. Result?
   <details><summary>Answer</summary>Denied: an explicit deny wins. Explicit denies beat any allow.</details>
3. How should an EC2 workload get AWS credentials?
   <details><summary>Answer</summary>An IAM role through an instance profile. Temporary, rotated automatically, nothing to copy.</details>

