# 8/24 Elite Multi-Cloud Admin Lab: academy notes

Names follow the UK version of the lab (UK South, London and eu-west-2, contoso.co.uk). Switch the lab to the US for East US, us-east1 and us-east-1 names.

## 1. Cloud foundations: the model, regions and the hierarchy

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

## 2. Identity: users, groups and service identities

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

## 3. Access control: role, scope and inheritance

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

## 4. Storage services, redundancy and cost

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

## 5. Storage security: the five locks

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

## 6. Single sign-on and provisioning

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

## 7. Guardrails and cost control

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

## 8. Day-to-day operations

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

