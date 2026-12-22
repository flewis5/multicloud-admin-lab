# 8/24 Elite Cloud Admin Lab: Google Cloud academy notes

Names follow the UK version of the lab (London, europe-west2, contoso.co.uk). Switch the lab to the US for us-east1 names.

14 short modules, in the order of the tutorial's stages. [Back to the Google Cloud track](README.md).

## Basic

### The cloud model, regions and the hierarchy

Before you click anything, know where it will live, who pays for it and which rules apply to it. In Google Cloud the answers come from the hierarchy: organisation, folders and projects.

> **Think of it like this.** A serviced office building: the organisation is the lease, the floors are the levels of the hierarchy, each office has its own meter, and the desks are your resources.

- You run identities, access, data and configuration; Google runs the buildings, the hardware and the services themselves.
- A region, such as London (europe-west2), contains zones such as europe-west2-a. Some resources are zonal, some regional and some global.
- The organisation sits at the top, tied to your Cloud Identity or Google Workspace domain. Folders group projects by team or environment, and can nest.
- A project is the boundary for billing, APIs, quotas and access: keep production in its own projects.
- IAM bindings and organisation policies set on the organisation or a folder are inherited by every project below.
- Project IDs are permanent and global: they can never be changed or reused, even after deletion.

Check yourself:

1. What is the main billing and isolation boundary in Google Cloud?
   <details><summary>Answer</summary>The project. Each project links to a billing account and has its own APIs, quotas and IAM.</details>
2. A VM must keep running if one zone in London fails. What do you need?
   <details><summary>Answer</summary>VMs in more than one zone, for example a regional managed instance group. A zone is one failure domain: spread across zones to survive one failing.</details>
3. An organisation policy is set on the Finance folder. What does it apply to?
   <details><summary>Answer</summary>Every project and resource below the folder. Policies and IAM bindings are inherited down the hierarchy.</details>

### Identity: people, groups and workload identities

Every request in Google Cloud comes from a principal: a Google account, a group or a service account. People come from Cloud Identity or Google Workspace on your own domain.

> **Think of it like this.** Badges from one security desk: one badge per person, team badges for whole departments, separate badges for the machines that work nights, and a sealed envelope with the master badge for emergencies.

- People are Cloud Identity or Google Workspace users on your domain, with 2-Step Verification enforced.
- Google groups carry access: grant roles to groups, and manage the members in the Google Admin console.
- Workloads use service accounts attached to the VM or service, with no keys: Google provides short-lived credentials.
- Pipelines outside Google Cloud use Workload Identity Federation instead of service account keys.
- Super admins can control the whole organisation: keep few, give them security keys, and do daily work with a normal account.
- The domain restricted sharing policy decides whether accounts outside your domain can be granted roles at all.

Check yourself:

1. A job on a Compute Engine VM needs to read a bucket. What should it use?
   <details><summary>Answer</summary>A service account attached to the VM, with a narrow role. An attached service account gets short-lived credentials, with nothing to leak.</details>
2. What is the best way to give thirty analysts read access to a bucket?
   <details><summary>Answer</summary>One binding to a Google group, then manage the group. One binding to a group, then membership does the rest.</details>
3. Why should super admins use a normal account for daily work?
   <details><summary>Answer</summary>A phished super admin session controls the whole organisation. Keep the most powerful accounts for the rare jobs that need them.</details>

### Access control: role, scope and inheritance

Every Google Cloud IAM binding answers three questions: who, which role, and on what resource. Bindings are inherited down the hierarchy.

> **Think of it like this.** Keys to a building: the role is what the key opens, the scope is which floor it works on, and a master key on the ground floor opens every floor above.

- An allow policy on a resource holds bindings: a member, a role and, optionally, a condition.
- Basic roles (Owner, Editor, Viewer) carry thousands of permissions: use predefined or custom roles instead.
- A binding on a folder reaches every project in it; a binding on a bucket reaches only that bucket.
- Deny policies override allow policies: a backstop for the permission nobody should have.
- Service Account User lets someone act as a service account, and so reach everything it can.
- IAM Recommender and Policy Analyzer show unused roles and who can do what.

Check yourself:

1. Which role reads objects in a bucket and nothing else?
   <details><summary>Answer</summary>Storage Object Viewer. A predefined role for exactly that job.</details>
2. A deny policy and an allow policy disagree. Which wins?
   <details><summary>Answer</summary>The deny. Deny policies are checked first, and a matching deny wins.</details>
3. Why is Service Account User powerful?
   <details><summary>Answer</summary>It lets you act as the service account and use all its access. Grant it on one service account, to the few people who need it.</details>

### Storage services, redundancy and cost

Cloud Storage keeps objects in buckets. Choose the location for the failures you must survive and the rules you must follow, and the class for how often you read.

> **Think of it like this.** A filing system: the desk drawer is fast and dear, and the basement archive is cheap, but you pay the porter each time you fetch something.

- Cloud Storage for objects, Filestore for file shares, Persistent Disk and Hyperdisk for VMs.
- Location types: region, dual-region and multi-region. A regional bucket keeps its data across zones in that region.
- Classes: Standard, Nearline, Coldline and Archive, cheaper to store and dearer to read. Autoclass moves objects for you.
- Every class opens in milliseconds, but the colder ones have minimum storage durations and retrieval charges.
- Bucket names are global and public: keep secrets and personal data out of them.
- Object Lifecycle Management deletes objects, or changes their class, by age or number of versions.

Check yourself:

1. Where does a bucket's data live if you choose the US multi-region?
   <details><summary>Answer</summary>Spread across several regions in the US. Multi-region buckets spread data across a large area.</details>
2. How fast can you read an object in the Archive class?
   <details><summary>Answer</summary>In milliseconds, with retrieval charges. Unlike some archive services, Cloud Storage classes all read in milliseconds.</details>
3. What does Autoclass do?
   <details><summary>Answer</summary>Moves objects between classes based on how often they are read. It saves you guessing how often each object will be read.</details>

### Day-to-day operations

Infrastructure work in Google Cloud is mostly requests and checks, done the same safe way every time.

> **Think of it like this.** A pilot's checklist: not because they forget how to fly, but because the day they skip it is the day it matters.

- Before any change from the CLI, run gcloud config list, so you know which project you are in.
- Admin Activity audit logs are always on and record who changed what. Data Access logs for Cloud Storage stay off until you turn them on.
- Security Command Center flags risky settings: work through the findings weekly.
- Patch with VM Manager, and test restoring a snapshot every month.
- Request a Privileged Access Manager grant for a change, and let it end.
- Write down what you did, in the ticket, as you do it.

Check yourself:

1. Object reads in Cloud Storage do not appear in the audit logs. Why?
   <details><summary>Answer</summary>Data Access logs are off by default for Cloud Storage. Turn them on for the buckets that matter.</details>
2. Which command shows the project gcloud is about to change?
   <details><summary>Answer</summary>gcloud config list. Check before you change.</details>
3. Which audit logs are always on and cannot be turned off?
   <details><summary>Answer</summary>Admin Activity. They record configuration changes, at no charge.</details>

## Intermediate

### Storage security: the five locks

Most cloud data leaks are storage left open by a setting, not clever hacking. Five locks for a Cloud Storage bucket.

> **Think of it like this.** A filing room with five locks: no open window to the street, badges instead of a key under the mat, a door only from the inside corridor, a safe, and photocopies in another building.

- No public access: public access prevention on every bucket, enforced by organisation policy.
- IAM only: uniform bucket-level access, so no object ACL shares files behind your back.
- Network: VPC Service Controls draw a perimeter around the project's data.
- Encryption is always on; use customer-managed keys in Cloud KMS when policy demands control.
- Undo: soft delete (7 days by default) and object versioning, with retention policies for records.
- Share single files with a signed URL that expires.

Check yourself:

1. Which setting stops a bucket ever being made public?
   <details><summary>Answer</summary>Public access prevention. It blocks allUsers and allAuthenticatedUsers, whatever IAM says.</details>
2. Why use uniform bucket-level access?
   <details><summary>Answer</summary>Access comes only from IAM, so object ACLs cannot share files. One place to look, and one place to control.</details>
3. How long can a V4 signed URL stay valid at most?
   <details><summary>Answer</summary>Seven days. Seven days is the limit, so long-term sharing needs another route.</details>

### Guardrails and cost control

Roles decide who may do something. Guardrails decide what may be done at all, whoever asks: organisation policies, liens and budgets.

> **Think of it like this.** The building's fire code: it applies to every tenant, whatever their lease says.

- Organisation policies restrict configurations across the hierarchy: resource locations, no service account keys, no external IPs, public access prevention.
- Set them on the organisation or a folder, and the projects below inherit them.
- A lien protects a project from deletion until someone removes it.
- A deleted project can be restored for 30 days.
- Budgets alert at thresholds and can notify automation through Pub/Sub, but on their own they do not stop spending.
- Labels feed the billing reports, so costs land on a team.

Check yourself:

1. What protects a project from deletion?
   <details><summary>Answer</summary>A lien. Deletion fails while the lien is in place.</details>
2. Which organisation policy stops buckets and VMs being created outside approved locations?
   <details><summary>Answer</summary>Resource locations (gcp.resourceLocations). It applies to every location-bound resource below where it is set.</details>
3. Does a Google Cloud budget stop spending at 100%?
   <details><summary>Answer</summary>No: it alerts, and can notify automation through Pub/Sub. Stopping spend is up to you or your automation.</details>

### Google Cloud from the top: organisation, folders and projects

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

### VPC networking: firewall rules, IAP, Cloud NAT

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

### Compute Engine and Secret Manager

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

### Troubleshooting in Google Cloud: evidence first

Most Google Cloud tickets are solved by reading the right audit log and comparing what is set with what should be set. Change one thing, then prove it worked with the same evidence that showed the fault.

> **Think of it like this.** A doctor's appointment: symptoms first, then tests, then a diagnosis, then treatment, then a check that the treatment worked.

- Read the whole error: the status, the permission, the constraint and the principal. PERMISSION_DENIED and FAILED_PRECONDITION point somewhere different.
- Check the Google Cloud status page and Personalized Service Health first.
- Admin Activity audit logs say who changed what. Data Access logs say who read what, where they are turned on.
- Policy Troubleshooter explains IAM decisions; Connectivity Tests explain network paths.
- Compare with something that works: another VM, another subnet, another service account.
- Fix the cause at the smallest scope, then prove it with the same log, command or test.

Check yourself:

1. What should you do before changing anything?
   <details><summary>Answer</summary>Read the error and find the evidence that explains it. Evidence first: a change made on a guess often hides the real cause.</details>
2. A request fails with FAILED_PRECONDITION and names a constraint. What decided it?
   <details><summary>Answer</summary>An organisation policy. FAILED_PRECONDITION with a constraint means an organisation policy stopped it, whatever the role.</details>
3. How do you know the fix worked?
   <details><summary>Answer</summary>The same evidence that showed the fault now shows success. Prove it with the same log line, command or test that showed the problem.</details>

## Advanced

### Privileged access: Privileged Access Manager

Standing admin access is the prize attackers look for. Privileged Access Manager turns it into access on request: an entitlement says who may ask for which roles, for how long, and who approves.

> **Think of it like this.** A signing-out book for the master key: you sign for it with a reason, a supervisor nods, and it comes back by five whether you remember or not.

- An entitlement lists the requesters (up to 20 principals, so use groups), the roles to grant, and a maximum duration from 30 minutes to 7 days.
- Roles in an entitlement can carry IAM conditions, and are granted on the resource the entitlement belongs to and everything below it.
- Approval is optional. You cannot approve your own request, and a request nobody answers expires after 24 hours.
- Ask requesters and approvers for a justification, and add email recipients so the security team hears about grants.
- When a grant ends, the roles are removed for you. The grant itself is deleted 30 days later; Cloud Audit Logs keep the history.
- Remove the standing bindings once a test grant works, or the entitlement changes nothing.

Check yourself:

1. Who removes the roles when a grant ends?
   <details><summary>Answer</summary>Privileged Access Manager, by itself. That is the point: nothing to remember to undo.</details>
2. What happens to a request nobody approves?
   <details><summary>Answer</summary>It expires after 24 hours. The requester has to ask again.</details>
3. Why use a group as the requester?
   <details><summary>Answer</summary>An entitlement takes up to 20 principals, and the joiner and leaver process keeps a group right. Leavers drop out of the group, and so out of the entitlement.</details>

### IAM in Google Cloud: roles, service accounts and federation

Google Cloud IAM is bindings of members to roles on resources. Narrow roles, groups, service accounts without keys and deny policies keep it tidy.

> **Think of it like this.** Roles are job descriptions, bindings are contracts saying who does which job where, and service accounts are the robots that work nights.

- A binding is member, role and resource. Basic roles (Owner, Editor, Viewer) are broad: prefer predefined roles, or custom roles when needed.
- Grant to Cloud Identity groups, at the lowest level that works: project, folder, or the resource itself, such as a bucket or a secret.
- Service Account User lets someone run things as a service account; Service Account Token Creator lets them mint its tokens.
- Avoid service account keys: attach service accounts to resources on Google Cloud, and use Workload Identity Federation from GitHub Actions, GitLab or any other OIDC or SAML identity provider.
- IAM Conditions add rules such as an expiry date. Deny policies block permissions whatever the allow policies say.
- The IAM recommender shows unused permissions to remove, and Policy Analyzer answers "who can access this?".

Check yourself:

1. What is the safest way for a GitHub Actions workflow to deploy to Google Cloud?
   <details><summary>Answer</summary>Workload Identity Federation. Federation swaps GitHub's short-lived token for a Google one: nothing to leak.</details>
2. Which role lets someone run things as a service account?
   <details><summary>Answer</summary>Service Account User. Service Account User is as powerful as the account itself.</details>
3. A deny policy blocks a permission that an allow policy grants. Which wins?
   <details><summary>Answer</summary>The deny policy. Deny policies are checked first and override allows.</details>

## Expert

### Expert: build it as if the auditors are watching

At expert level the job changes: you design so the safe way is the only way, and you can prove it. Foundations, code, guardrails, just-in-time access and evidence.

> **Think of it like this.** An operating theatre: the same checklist, the same instruments counted in and out, and every step written down, because one day someone will ask.

- Start from Google's enterprise foundations design: folders for environments, organisation policies at the top, and projects created by automation with the same baseline.
- Everything as code: Terraform in a repository, reviewed by pull request, deployed by a pipeline that signs in with Workload Identity Federation.
- IAM and organisation policy changes go through the same review, and are tried on a test folder first.
- No standing Owner on production: Privileged Access Manager entitlements with approval, and super admin accounts kept for emergencies.
- Aggregated log sinks send audit logs to a logging project the workload teams cannot change, with alerts on IAM and policy changes.
- Keep evidence as you go: the change ticket, the pull request, the grant and the audit logs tell the whole story.

Check yourself:

1. How should a pipeline outside Google Cloud authenticate?
   <details><summary>Answer</summary>Workload Identity Federation. No key to leak.</details>
2. Where should audit logs go?
   <details><summary>Answer</summary>An aggregated sink to a logging project the workload teams cannot change. Evidence must survive the people it is about.</details>
3. What replaces standing Owner on production?
   <details><summary>Answer</summary>Privileged Access Manager entitlements with approval. Access on request, with a reason, for a while.</details>

