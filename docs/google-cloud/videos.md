# 8/24 Elite Cloud Admin Lab: Google Cloud video tutorials

Names follow the UK version of the lab (London, europe-west2, contoso.co.uk). Switch the lab to the US for us-east1 names.

The 45 videos in the Google Cloud track play inside the lab (the Videos tab), drawn from the lab's own data: nothing is downloaded or streamed. Each has chapters, captions, a transcript and an optional voice-over read by your device's text to speech. This page lists them all, with the full transcript of every explainer. Walkthroughs follow the [console guide](console-guide.md); fix-it videos follow the [fault tickets](fault-tickets.md) and the [troubleshooting lab](troubleshooting.md). [Back to the Google Cloud track](README.md).

## Explainers (6)

| Video | Area | Level | Length | Chapters |
|---|---|---|---|---|
| How Google Cloud is organised | Build it | Basic | 1:27 | Introduction, Organisation, Folders, Projects, Resources, IAM allow policies, Organisation policies, Labels, Liens, Billing account, Next |
| How Google Cloud decides who can do what | Access | Basic | 1:13 | Introduction, Priya, Group, Role, Allow policy, Scope, Deny policies, Service accounts, Workload identity, Allowed, Next |
| A safe VPC network in Google Cloud | Network | Intermediate | 1:21 | Introduction, VPC network, Subnets, Firewall rules, VM, IAP TCP forwarding, Cloud NAT, Private Google Access, Firewall logging, Next |
| Who can read a Cloud Storage bucket | Storage | Intermediate | 1:22 | Introduction, Bucket, Uniform access, Never public, IAM roles, Signed URLs, VPC Service Controls, Soft delete, Object versioning, Retention policy, Next |
| Admin on demand with Privileged Access Manager | Identity | Advanced | 1:12 | Introduction, An engineer, Entitlement, Grant request, Approval, Temporary grant, Expiry, Cloud Audit Logs, Narrow roles, Next |
| Running a Compute Engine VM properly | Compute | Intermediate | 1:15 | Introduction, Machine type, Shielded VM, Persistent disk, No external IP, Service account, OS Login, Snapshot schedule, OS patch management, Cloud Monitoring, Next |

## Walkthroughs (21)

| Video | Area | Level | Length | Chapters |
|---|---|---|---|---|
| Google Cloud project | Build it | Basic | 4:39 | The brief, Where it lives, New project, Labels, Organisation policies, Protection and cost, Review, Put it to the test, Your turn |
| Organisation policy: resource locations | Build it | Advanced | 2:21 | The brief, Where it lives, Resource, Policy, Rules, Review, Put it to the test, Your turn |
| Budget for the Finance projects | Build it | Basic | 3:09 | The brief, Where it lives, Scope, Amount, Actions, Review, Put it to the test, Your turn |
| Organisation log sink | Build it | Advanced | 3:23 | The brief, Where it lives, Sink details, Choose logs to include in sink, Destination bucket, Review, Put it to the test, Your turn |
| Cloud Storage bucket | Storage | Basic | 3:56 | The brief, Where it lives, Get started, Location, Storage class, Access control, Data protection, Review, Put it to the test, Your turn |
| Lifecycle rules for invoices | Storage | Intermediate | 3:25 | The brief, Where it lives, Objects, Actions, Versions and uploads, Review, Put it to the test, Your turn |
| Bucket Lock for legal records | Storage | Advanced | 2:47 | The brief, Where it lives, Retention policy, Holds, Lock, Review, Put it to the test, Your turn |
| VPC network | Network | Basic | 4:04 | The brief, Where it lives, Name and mode, Subnets, Firewall rules, Routing and NAT, Review, Put it to the test, Your turn |
| Firewall rule for the web tier | Network | Basic | 2:55 | The brief, Where it lives, Name and network, Targets and sources, Protocols and ports, Review, Put it to the test, Your turn |
| Private endpoint for Google APIs | Network | Intermediate | 3:14 | The brief, Where it lives, Endpoint, DNS and access, Review, Put it to the test, Your turn |
| Compute Engine VM | Compute | Basic | 4:26 | The brief, Where it lives, Machine configuration, OS and storage, Networking, Security, Data protection, Review, Put it to the test, Your turn |
| Alerting policy: VM CPU | Compute | Basic | 2:46 | The brief, Where it lives, Select a metric, Configure trigger, Notifications and name, Review, Put it to the test, Your turn |
| Backup vault and plan for the batch VM | Compute | Intermediate | 3:27 | The brief, Where it lives, Backup vault, Backup plan, Review, Put it to the test, Your turn |
| Patch deployment for the batch VMs | Compute | Basic | 3:10 | The brief, Where it lives, Before you start, Target VMs, Patch config, Scheduling, Rollout options, Review, Put it to the test, Your turn |
| Secret Manager secret | Secrets | Basic | 3:26 | The brief, Where it lives, Secret details, Replication policy, Rotation, Permissions, Audit logs, Review, Put it to the test, Your turn |
| Customer-managed key for a bucket | Secrets | Advanced | 2:43 | The brief, Where it lives, Key ring, Key, Permissions, Bucket, Review, Put it to the test, Your turn |
| New starter | Identity | Basic | 3:32 | The brief, Where it lives, User information, Organisational unit, Security, Groups and access, Review, Put it to the test, Your turn |
| Leaver | Identity | Intermediate | 4:04 | The brief, Where it lives, Account, Sign-in and apps, Google Cloud access, Data and records, Review, Put it to the test, Your turn |
| PAM entitlement | Identity | Intermediate | 4:23 | The brief, Where it lives, Entitlement details, Requesters, Approvals, Notifications, Review, Put it to the test, Your turn |
| Service account | Identity | Basic | 3:24 | The brief, Where it lives, Service account details, Grant this service account access, Grant users access to this service account, Keys, Review, Put it to the test, Your turn |
| 2-Step Verification enforcement | Identity | Intermediate | 2:59 | The brief, Where it lives, Top-level organisational unit, Group: gcp-admins, Review, Put it to the test, Your turn |

## Fix-it videos (18)

| Video | Area | Level | Length | Chapters |
|---|---|---|---|---|
| Cannot make a bucket public for a supplier | Storage | Intermediate | 1:09 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| Bucket creation refused | Governance and cost | Basic | 1:01 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| A Viewer downloaded a contract | Access | Advanced | 1:22 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| A vendor tool wants a service account key | Governance and cost | Intermediate | 1:21 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| A project was deleted by mistake | Governance and cost | Basic | 1:04 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| SSH through IAP fails for every VM | Network | Intermediate | 1:05 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| The batch job cannot reach Cloud Storage | Network | Basic | 1:05 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| The Cloud Run service cannot read its secret | Secrets | Basic | 1:04 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| A web server could have deleted the database | Compute | Advanced | 1:28 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| The grant request expired, and nobody saw it | Privileged access | Intermediate | 1:29 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| A restored account came back as an admin | Identity | Advanced | 1:19 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| Grant approved, SSH still refused | Privileged access | Expert | 1:24 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| The auditor cannot be given access to the bucket | Access | Basic | 1:41 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| SSH through IAP times out on the batch VM | Compute | Basic | 1:35 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| Batch VMs cannot download the vendor's update | Network | Intermediate | 1:23 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| The pipeline cannot create a service account key | Governance and cost | Intermediate | 1:35 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| The rebuilt batch VM cannot read its secret | Secrets | Advanced | 1:32 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| The export broke when the data perimeter went live | Network | Expert | 1:38 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |

## Explainer transcripts

### How Google Cloud is organised

_Basic, 1:27._ The organisation, folders, projects and resources: where IAM, organisation policies, labels and liens belong.

- **0:00** How Google Cloud is organised. The organisation, folders, projects and resources: where IAM, organisation policies, labels and liens belong.
- **0:05** At the top is the organisation, tied to your Cloud Identity or Google Workspace domain.
- **0:12** Folders group projects by department or environment. Policy and access set on a folder reach everything inside it.
- **0:21** Projects hold resources. Each has its own enabled APIs, quotas and link to a billing account.
- **0:29** Every resource, such as a bucket, a network or a VM, lives in exactly one project.
- **0:35** IAM allow policies grant roles on the organisation, a folder, a project or a resource. They are inherited downwards, and they add up.
- **0:45** Organisation policies set constraints, such as which regions are allowed, or that buckets can never be public.
- **0:54** Labels such as team and cost centre appear on the bill, so you can see who spends what.
- **1:01** A lien stops a project being deleted until someone removes the lien.
- **1:07** A billing account pays for projects, and budgets send alerts before the bill surprises anyone.
- **1:15** So: guardrails and access high up, one purpose per project, and labels on everything.
- **1:22** To go further, read the academy module, then try a mission on the same topic.

### How Google Cloud decides who can do what

_Basic, 1:13._ Principals, roles, allow policies, scope and inheritance, deny policies, and identities for workloads.

- **0:00** How Google Cloud decides who can do what. Principals, roles, allow policies, scope and inheritance, deny policies, and identities for workloads.
- **0:05** Priya signs in with her Google identity, from Cloud Identity or Google Workspace.
- **0:12** Grant roles to groups, not people: she gets access because she is in the finance analysts group.
- **0:19** A role is a set of permissions. Prefer predefined roles over the basic Owner, Editor and Viewer roles.
- **0:28** An allow policy binds the group to the role.
- **0:32** It is set at a scope: the organisation, a folder, a project or one resource. Lower levels inherit from the levels above.
- **0:41** Deny policies are checked first, and a deny wins over any allow.
- **0:47** Workloads use service accounts, never people's accounts.
- **0:52** Workload Identity Federation lets workloads outside Google Cloud act as a service account without a key file.
- **1:00** If an allow policy here or above covers the permission and no deny blocks it, the request is allowed.
- **1:08** To go further, read the academy module, then try a mission on the same topic.

### A safe VPC network in Google Cloud

_Intermediate, 1:21._ A global VPC, regional subnets, firewall rules, IAP, Cloud NAT and Private Google Access.

- **0:00** A safe VPC network in Google Cloud. A global VPC, regional subnets, firewall rules, IAP, Cloud NAT and Private Google Access.
- **0:05** A VPC network in Google Cloud is global: one network can span every region.
- **0:11** Subnets are regional. Plan their ranges so they will not clash with the office or with other networks.
- **0:19** Firewall rules allow or deny traffic to instances chosen by network tag or service account. Every VPC also has implied rules: outbound allowed, inbound denied.
- **0:31** The VM has no external IP address, so the internet cannot reach it.
- **0:37** Admins connect with Identity-Aware Proxy TCP forwarding: SSH and RDP through Google, after an IAM check. The firewall must allow IAP's range, 35.235.240.0/20.
- **0:49** Cloud NAT lets VMs without external IPs reach the internet for updates, and lets nothing in.
- **0:56** Private Google Access lets them reach Google APIs, such as Cloud Storage, without external IPs.
- **1:04** Firewall Rules Logging shows what was allowed and what was blocked.
- **1:10** So: no external IPs, IAP in, Cloud NAT out, and narrow firewall rules.
- **1:16** To go further, read the academy module, then try a mission on the same topic.

### Who can read a Cloud Storage bucket

_Intermediate, 1:22._ Uniform bucket-level access, public access prevention, IAM roles, a perimeter, and a way back from mistakes.

- **0:00** Who can read a Cloud Storage bucket. Uniform bucket-level access, public access prevention, IAM roles, a perimeter, and a way back from mistakes.
- **0:05** A bucket holds objects. Five locks decide who can read them, and whether they survive mistakes.
- **0:13** Uniform bucket-level access turns off object ACLs, so IAM alone decides access.
- **0:19** Public access prevention stops the bucket being made public, even by mistake.
- **0:26** People read objects through IAM roles such as Storage Object Viewer, granted to groups.
- **0:33** Signed URLs give time-limited access to one object. Keep them short and rare.
- **0:39** VPC Service Controls draw a perimeter, so data cannot be copied to projects outside it.
- **0:46** Soft delete keeps deleted objects for a retention period, seven days by default, so they can be restored.
- **0:55** Object versioning keeps older versions when objects are replaced or deleted.
- **1:01** A retention policy, made permanent with bucket lock, stops objects being deleted or replaced for a set time.
- **1:09** So: IAM only, never public, a perimeter for sensitive data, and a way back from mistakes.
- **1:17** To go further, read the academy module, then try a mission on the same topic.

### Admin on demand with Privileged Access Manager

_Advanced, 1:12._ Entitlements, grant requests, approval, expiry and audit logs: roles only when the job needs them.

- **0:00** Admin on demand with Privileged Access Manager. Entitlements, grant requests, approval, expiry and audit logs: roles only when the job needs them.
- **0:05** Permanent admin roles are a standing risk. Privileged Access Manager grants them only when the job needs them.
- **0:14** An entitlement says which roles can be requested, on which resource, by which requesters, and for how long at most.
- **0:23** The engineer requests a grant, with a justification.
- **0:27** An approver from a named group approves or denies it. Lower-risk entitlements can skip approval.
- **0:35** The roles are granted for the time requested, up to the entitlement's maximum.
- **0:42** When the grant ends, the roles are removed automatically.
- **0:47** Every request, approval and grant is in Cloud Audit Logs, and admins can be told by email.
- **0:54** Keep entitlements narrow: the roles the job needs, not Owner.
- **0:59** So: requesters not admins, approval for the big roles, short grants and everything logged.
- **1:07** To go further, read the academy module, then try a mission on the same topic.

### Running a Compute Engine VM properly

_Intermediate, 1:15._ Right-sized, Shielded VM, private, least privilege, patched, backed up and watched.

- **0:00** Running a Compute Engine VM properly. Right-sized, Shielded VM, private, least privilege, patched, backed up and watched.
- **0:05** Choose a machine type for the job you have. Recommendations will tell you if it is too big.
- **0:12** Shielded VM gives Secure Boot, a virtual TPM and integrity monitoring.
- **0:18** Disks are encrypted at rest by default. Use your own Cloud KMS key where the rules require it.
- **0:26** No external IP: admins connect through IAP.
- **0:30** Attach a dedicated service account with only the roles the app needs, not the default Compute Engine service account.
- **0:39** OS Login ties SSH access to IAM, so leavers lose access when their account goes.
- **0:46** A snapshot schedule backs up the disks every day.
- **0:50** VM Manager's OS patch management installs updates on a schedule.
- **0:56** Cloud Monitoring, with the Ops Agent installed, alerts on a disk filling up before users notice.
- **1:04** So: right-sized, Shielded VM, private, least privilege, patched and backed up.
- **1:10** To go further, read the academy module, then try a mission on the same topic.

[Back to the Google Cloud track](README.md).
