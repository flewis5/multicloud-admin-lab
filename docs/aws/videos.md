# 8/24 Elite Cloud Admin Lab: AWS video tutorials

Names follow the UK version of the lab (Europe (London), eu-west-2, contoso.co.uk). Switch the lab to the US for us-east-1 names.

The 45 videos in the AWS track play inside the lab (the Videos tab), drawn from the lab's own data: nothing is downloaded or streamed. Each has chapters, captions, a transcript and an optional voice-over read by your device's text to speech. This page lists them all, with the full transcript of every explainer. Walkthroughs follow the [console guide](console-guide.md); fix-it videos follow the [fault tickets](fault-tickets.md) and the [troubleshooting lab](troubleshooting.md). [Back to the AWS track](README.md).

## Explainers (6)

| Video | Area | Level | Length | Chapters |
|---|---|---|---|---|
| How AWS is organised | Build it | Basic | 1:17 | Introduction, Management account, Organizational units, Accounts, SCPs, AWS Control Tower, IAM Identity Center, Tags and budgets, Root user, Next |
| How AWS decides who can do what | Access | Basic | 1:10 | Introduction, Priya, Permission set, IAM role, Identity policy, Resource policy, SCP, Permissions boundary, Explicit deny, Allowed, Next |
| A safe VPC in AWS | Network | Intermediate | 1:26 | Introduction, VPC, Public subnets, Private subnets, Security groups, EC2 instance, Session Manager, NAT gateway, VPC endpoints, Network ACLs, Next |
| Who can read an S3 bucket | Storage | Intermediate | 1:24 | Introduction, S3 bucket, Block Public Access, Object Ownership, IAM policies, Bucket policy, Encryption, Versioning, Object Lock, CloudTrail, Next |
| Admin on demand with temporary elevated access | Identity | Advanced | 1:10 | Introduction, TEAM, Eligibility policy, Request, Approver, Permission set, Expiry, Audit trail, Next |
| Running an EC2 instance properly | Compute | Intermediate | 1:19 | Introduction, Instance type, IMDSv2, EBS volumes, No public IP, Instance profile, Patch Manager, AWS Backup, CloudWatch, Secrets Manager, Next |

## Walkthroughs (21)

| Video | Area | Level | Length | Chapters |
|---|---|---|---|---|
| AWS account | Build it | Basic | 4:05 | The brief, Where it lives, Account details, Organisation, Guardrails, Access and cost, Review, Put it to the test, Your turn |
| SCP: the workload baseline | Build it | Advanced | 3:09 | The brief, Where it lives, Policy details, Statements, Targets, Review, Put it to the test, Your turn |
| Budget for finance-archive-prod | Build it | Basic | 3:51 | The brief, Where it lives, Budget setup, Set budget amount, Configure alerts, Review, Put it to the test, Your turn |
| Organisation trail | Build it | Advanced | 3:26 | The brief, Where it lives, General details, Choose log events, Review, Put it to the test, Your turn |
| Amazon S3 bucket | Storage | Basic | 3:14 | The brief, Where it lives, General configuration, Versioning and tags, Default encryption, Lifecycle, Review, Put it to the test, Your turn |
| Lifecycle rule for invoices | Storage | Intermediate | 3:55 | The brief, Where it lives, Lifecycle rule configuration, Lifecycle rule actions, Versions and uploads, Review, Put it to the test, Your turn |
| S3 Object Lock for legal records | Storage | Advanced | 2:25 | The brief, Where it lives, Object Lock, Default retention, Review, Put it to the test, Your turn |
| Amazon VPC | Network | Basic | 4:06 | The brief, Where it lives, VPC settings, Subnets, Security group, NAT and endpoints, Flow logs, Review, Put it to the test, Your turn |
| Security group for the web tier | Network | Basic | 3:25 | The brief, Where it lives, Basic details, Inbound rules, Outbound rules, Tags, Review, Put it to the test, Your turn |
| VPC endpoints for Session Manager | Network | Intermediate | 3:22 | The brief, Where it lives, Services, Network settings, Security groups, Review, Put it to the test, Your turn |
| EC2 instance | Compute | Basic | 4:09 | The brief, Where it lives, Name and AMI, Instance type and key pair, Network settings, Configure storage, Advanced details, Review, Put it to the test, Your turn |
| CloudWatch alarm: EC2 CPU | Compute | Basic | 2:24 | The brief, Where it lives, Specify metric and conditions, Configure actions, Add name and description, Review, Put it to the test, Your turn |
| Backup plan and Vault Lock | Compute | Intermediate | 3:13 | The brief, Where it lives, Vault Lock, Backup rules, Resource assignment, Review, Put it to the test, Your turn |
| Patch policy for Finance instances | Compute | Basic | 2:50 | The brief, Where it lives, Scanning and installation, Targets, Rate control, Review, Put it to the test, Your turn |
| Secrets Manager secret | Secrets | Basic | 3:22 | The brief, Where it lives, Secret type, Configure secret, Resource permissions, Configure rotation, Review, Put it to the test, Your turn |
| Customer managed key for S3 | Secrets | Advanced | 2:46 | The brief, Where it lives, Add labels, Key administrators, Key usage permissions, Rotation and bucket, Review, Put it to the test, Your turn |
| New starter | Identity | Basic | 3:31 | The brief, Where it lives, Specify user details, Add user to groups, AWS account access, MFA settings, Review, Put it to the test, Your turn |
| Leaver | Identity | Intermediate | 3:28 | The brief, Where it lives, User, Sessions, Groups and assignments, Keys and secrets, Review, Put it to the test, Your turn |
| Temporary elevated access | Identity | Intermediate | 4:21 | The brief, Where it lives, Eligibility policy, Approver policy, Settings, Review, Put it to the test, Your turn |
| IAM role for a workload | Identity | Basic | 3:10 | The brief, Where it lives, Select trusted entity, Add permissions, Name, review and create, Review, Put it to the test, Your turn |
| Permission set for Finance analysts | Identity | Intermediate | 2:54 | The brief, Where it lives, Select permission set type, Specify permission set details, Assign users and groups, Review, Put it to the test, Your turn |

## Fix-it videos (18)

| Video | Area | Level | Length | Chapters |
|---|---|---|---|---|
| create-bucket fails with a location error | Command line | Basic | 1:04 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| Full S3 access, still Access Denied | Access | Intermediate | 1:14 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| Cannot save a public bucket policy | Storage | Basic | 1:14 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| A three-day link died after an hour | Storage | Advanced | 1:14 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| Disabled at 15:02, still in AWS at 17:30 | Identity | Intermediate | 1:30 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| The server never appears in Session Manager | Compute | Intermediate | 1:29 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| Allowed by the security group, still blocked | Network | Advanced | 1:17 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| A new starter sees no accounts in the portal | Identity | Basic | 1:17 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| An analyst signed in with only a password | Identity | Basic | 1:26 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| The window closed at 04:00, he was working at 09:30 | Privileged access | Intermediate | 1:21 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| An access key still working after the leaver | Identity | Advanced | 1:29 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| The leaver deny policy stopped nobody | Privileged access | Expert | 1:26 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| Finance can list the reports but cannot open one | Storage | Basic | 1:32 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| Session Manager will not connect to the new instance | Compute | Basic | 1:30 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| Private instances cannot reach the internet after the rebuild | Network | Intermediate | 1:40 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| Developers cannot launch anything in the second Region | Governance and cost | Intermediate | 1:31 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| Reports fail since the bucket moved to our own KMS key | Secrets | Advanced | 1:31 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |
| Nobody can change the backup bucket any more | Storage | Expert | 1:44 | The ticket, The evidence, What is wrong?, Why, Fix it in the console, Or from the command line, Your turn |

## Explainer transcripts

### How AWS is organised

_Basic, 1:17._ AWS Organizations, organizational units, accounts and service control policies: where guardrails, people and budgets belong.

- **0:00** How AWS is organised. AWS Organizations, organizational units, accounts and service control policies: where guardrails, people and budgets belong.
- **0:05** AWS Organizations ties your accounts together. The management account pays and governs: keep workloads out of it.
- **0:14** Under the organization root, organizational units group accounts, such as production, non-production and sandboxes.
- **0:23** Each account is the main boundary in AWS: for security, billing and limits.
- **0:29** Service control policies set the most that anyone in an account can do. They grant nothing by themselves.
- **0:37** AWS Control Tower can set up this landing zone for you, with controls already in place.
- **0:45** People sign in through IAM Identity Center, and get permission sets in the accounts they need.
- **0:52** Tags and budgets show who spends what, and warn before the bill surprises anyone.
- **0:59** Each account's root user is locked away with MFA, and used almost never.
- **1:05** So: one purpose per account, guardrails on the OUs, and people through Identity Center.
- **1:12** To go further, read the academy module, then try a mission on the same topic.

### How AWS decides who can do what

_Basic, 1:10._ Permission sets and roles, identity and resource policies, SCPs, permissions boundaries and the explicit deny.

- **0:00** How AWS decides who can do what. Permission sets and roles, identity and resource policies, SCPs, permissions boundaries and the explicit deny.
- **0:05** Priya signs in to the AWS access portal through IAM Identity Center.
- **0:11** Her permission set becomes an IAM role in the account she chooses.
- **0:17** The role gives her temporary credentials, never long-lived access keys.
- **0:23** Every request starts out denied. It needs an allow, usually from the role's identity-based policies.
- **0:31** A resource-based policy, such as a bucket policy, can also allow access.
- **0:37** Service control policies set the ceiling for the whole account: if the SCP does not allow an action, no policy can grant it.
- **0:46** A permissions boundary sets a ceiling for one role or user.
- **0:51** An explicit deny anywhere beats every allow.
- **0:56** So a request is allowed only if something allows it, nothing denies it, and it fits under the SCP and any boundary.
- **1:05** To go further, read the academy module, then try a mission on the same topic.

### A safe VPC in AWS

_Intermediate, 1:26._ Public and private subnets, security groups, Session Manager, a NAT gateway, VPC endpoints and network ACLs.

- **0:00** A safe VPC in AWS. Public and private subnets, security groups, Session Manager, a NAT gateway, VPC endpoints and network ACLs.
- **0:05** A VPC is your private network in one Region, spread across Availability Zones.
- **0:12** Public subnets have a route to an internet gateway. Load balancers and NAT gateways live there.
- **0:19** Private subnets have no route in from the internet. Servers and databases live there.
- **0:26** Security groups are stateful firewalls on each instance: you write only allow rules, and replies are allowed back automatically.
- **0:36** The EC2 instance sits in a private subnet, with no public IP address.
- **0:42** Admins connect with Session Manager: no SSH keys, no open inbound ports, and every session can be logged.
- **0:50** A NAT gateway in a public subnet lets private instances reach the internet for updates, while nothing comes in.
- **0:59** VPC endpoints let instances reach S3 and other AWS services without going over the internet.
- **1:06** Network ACLs are stateless rules at the subnet edge: a second layer, useful for blocking address ranges.
- **1:15** So: private subnets, Session Manager in, NAT out, and endpoints for AWS services.
- **1:21** To go further, read the academy module, then try a mission on the same topic.

### Who can read an S3 bucket

_Intermediate, 1:24._ Block Public Access, Object Ownership, IAM and bucket policies, encryption, versioning, Object Lock and CloudTrail.

- **0:00** Who can read an S3 bucket. Block Public Access, Object Ownership, IAM and bucket policies, encryption, versioning, Object Lock and CloudTrail.
- **0:05** An S3 bucket holds objects in one Region. Five locks decide who can read them, and whether they survive mistakes.
- **0:14** Block Public Access, turned on for the whole account, overrides any policy that would make data public.
- **0:22** Object Ownership set to bucket owner enforced turns off ACLs, so only policies decide access. It is the default for new buckets.
- **0:32** IAM policies give people and roles in your account access to the bucket.
- **0:38** A bucket policy can add conditions, such as requiring HTTPS or one VPC endpoint, and can grant other accounts access.
- **0:47** Every new object is encrypted. SSE-KMS adds a key you control, with its own access check.
- **0:54** Versioning keeps earlier versions, so an overwrite or a delete can be undone.
- **1:01** Object Lock stops objects being deleted or changed for a set time, in governance or compliance mode.
- **1:09** CloudTrail data events record who read or changed which object.
- **1:14** So: never public, no ACLs, encrypted, versioned and logged.
- **1:19** To go further, read the academy module, then try a mission on the same topic.

### Admin on demand with temporary elevated access

_Advanced, 1:10._ TEAM, the open-source solution from AWS: eligibility, requests, approval, a time window and an audit trail.

- **0:00** Admin on demand with temporary elevated access. TEAM, the open-source solution from AWS: eligibility, requests, approval, a time window and an audit trail.
- **0:05** IAM Identity Center has no built-in switch for admin rights on demand, so many teams use TEAM, an open-source solution from AWS.
- **0:15** An eligibility policy says which people or groups may request which permission sets, in which accounts.
- **0:23** The engineer requests elevated access, with a reason, a duration and a ticket number.
- **0:30** An approver policy names who approves, and a second person approves the request.
- **0:37** TEAM asks IAM Identity Center to assign the permission set for the approved window.
- **0:43** When the window ends, the assignment is removed automatically.
- **0:49** Every request, approval and session is in TEAM's audit trail, and CloudTrail records what was done.
- **0:57** So: no standing admin, approval for the big permission sets, short windows and a full audit trail.
- **1:05** To go further, read the academy module, then try a mission on the same topic.

### Running an EC2 instance properly

_Intermediate, 1:19._ Right-sized, IMDSv2, encrypted, private, no keys, patched, backed up and watched.

- **0:00** Running an EC2 instance properly. Right-sized, IMDSv2, encrypted, private, no keys, patched, backed up and watched.
- **0:05** Choose an instance type for the job. AWS Compute Optimizer will tell you if it is too big.
- **0:12** Require IMDSv2, so the instance metadata, including its credentials, can only be read with a session token.
- **0:21** Turn on EBS encryption by default for the account and Region, so every new volume is encrypted.
- **0:28** No public IP: admins connect with Session Manager.
- **0:33** An instance profile gives the instance an IAM role, so its apps get temporary credentials and need no access keys.
- **0:42** Systems Manager Patch Manager installs updates on a schedule.
- **0:47** AWS Backup takes scheduled backups and keeps them as long as the backup plan says.
- **0:54** CloudWatch alarms, fed by the CloudWatch agent, warn about a disk filling up before users notice.
- **1:02** Secrets Manager keeps database passwords out of code and configuration.
- **1:08** So: right-sized, IMDSv2, encrypted, private, patched, backed up and watched.
- **1:14** To go further, read the academy module, then try a mission on the same topic.

[Back to the AWS track](README.md).
