# 8/24 Elite Cloud Admin Lab: AWS academy notes

Names follow the UK version of the lab (Europe (London), eu-west-2, contoso.co.uk). Switch the lab to the US for us-east-1 names.

14 short modules, in the order of the tutorial's stages. [Back to the AWS track](README.md).

## Basic

### The cloud model, regions and the hierarchy

Before you click anything, know where it will live, who pays for it and which rules apply to it. In AWS the answers come from AWS Organizations: the root, organisational units and accounts.

> **Think of it like this.** A serviced office building: the organisation is the lease, the floors are the levels of the hierarchy, each office has its own meter, and the desks are your resources.

- You run identities, access, data and configuration; AWS runs the buildings, the hardware and the services themselves.
- A Region, such as Europe (London) (eu-west-2), contains Availability Zones: separate datacentres with their own power and networking.
- The management account owns the organisation. Organisational units (OUs) group member accounts, and service control policies attach to the root, OUs or accounts.
- The account is the strongest boundary in AWS: for billing, security and limits. Keep production in its own accounts.
- Service control policies set the most that any principal in the accounts below can do. They never grant anything themselves.
- Tags do the work that folders and resource groups do elsewhere: who owns it, who pays, which environment.

Check yourself:

1. What is the strongest isolation boundary in AWS?
   <details><summary>Answer</summary>An account. Accounts separate billing, security and limits, which is why most companies run many.</details>
2. Where should production workloads live?
   <details><summary>Answer</summary>In their own accounts, in a Prod OU. The management account should run nothing but the organisation; production gets its own accounts with the Prod OU's guardrails.</details>
3. Which S3 storage class keeps data in a single Availability Zone?
   <details><summary>Answer</summary>S3 One Zone-IA. One Zone-IA stores data in one zone; the others spread it across at least three.</details>

### Identity: people, groups and workload identities

Every request in AWS comes from a principal: a person signed in through IAM Identity Center, an IAM role, or the root user. Get identities right and access becomes simple.

> **Think of it like this.** Badges from one security desk: one badge per person, team badges for whole departments, separate badges for the machines that work nights, and a sealed envelope with the master badge for emergencies.

- People are users in IAM Identity Center, in its own directory, signing in to the AWS access portal with MFA.
- Groups carry access: a group gets a permission set on an account, and membership does the rest.
- Workloads use IAM roles: an instance profile on EC2, an execution role on Lambda, OIDC for pipelines. Temporary credentials, no keys.
- IAM users with long-lived access keys are the thing to avoid: the keys work from anywhere until someone deletes them.
- The root user of each account can do anything: centralise root access, or protect it with MFA and use it almost never.
- Keep an emergency way in that does not depend on Identity Center, stored safely and tested.

Check yourself:

1. A job on EC2 needs to write to a bucket. What should it use?
   <details><summary>Answer</summary>An IAM role attached as an instance profile. The role gives the instance temporary credentials that rotate themselves.</details>
2. What is the best way to give thirty analysts read access to one account?
   <details><summary>Answer</summary>A permission set assigned to an Identity Center group on that account. Assign once to a group; membership does the rest.</details>
3. Why avoid IAM users with access keys for people?
   <details><summary>Answer</summary>The keys are long-lived and work from anywhere until deleted. Identity Center gives people short sessions and MFA instead.</details>

### Access control: role, scope and inheritance

Every AWS request is checked against policies: identity policies, resource policies, permissions boundaries and service control policies. One explicit deny anywhere wins.

> **Think of it like this.** Keys to a building: the role is what the key opens, the scope is which floor it works on, and a master key on the ground floor opens every floor above.

- A permission set becomes an IAM role in each account it is assigned to; its policies decide what people can do there.
- Resource policies, such as bucket policies and key policies, say who may use that resource, including other accounts.
- An explicit deny in any policy wins over every allow.
- Service control policies and permissions boundaries set ceilings: they limit, they never grant.
- AdministratorAccess is for a few platform admins, and better still given just in time.
- IAM Access Analyzer finds resources shared outside the account and permissions nobody uses.

Check yourself:

1. A service control policy denies an action that a permission set allows. What happens?
   <details><summary>Answer</summary>Denied: an explicit deny wins. Any explicit deny ends the evaluation.</details>
2. A bucket uses SSE-KMS. A user has s3:GetObject but no kms:Decrypt on the key. Result?
   <details><summary>Answer</summary>Access denied: reading the object also needs the key. The key policy is a second lock on the data.</details>
3. What does a permissions boundary do?
   <details><summary>Answer</summary>Sets the most a role or user can ever do, whatever policies are attached. Effective permissions are the overlap of the policies and the boundary.</details>

### Storage services, redundancy and cost

S3 keeps objects in buckets in one Region. Choose the storage class for how often you read, and copy to another Region only when you must survive losing one.

> **Think of it like this.** A filing system: the desk drawer is fast and dear, and the basement archive is cheap, but you pay the porter each time you fetch something.

- S3 for objects, EFS and FSx for file shares, EBS volumes for EC2.
- Most S3 classes store data across at least three Availability Zones; One Zone-IA uses one.
- Standard, Standard-IA, Glacier Instant Retrieval, Glacier Flexible Retrieval and Glacier Deep Archive trade storage price against retrieval price and speed.
- Intelligent-Tiering moves objects between tiers by itself, for a small monitoring charge.
- Cross-Region Replication copies new objects to a bucket in another Region.
- Lifecycle rules move objects between classes and expire them by age.

Check yourself:

1. Contracts are read in their first months, then rarely, but must still open instantly. Which class suits them later?
   <details><summary>Answer</summary>Glacier Instant Retrieval. Instant Retrieval reads in milliseconds at a low storage price; Deep Archive takes hours.</details>
2. Which S3 storage class keeps data in a single Availability Zone?
   <details><summary>Answer</summary>S3 One Zone-IA. Cheaper, and lost if that zone is destroyed.</details>
3. What copies new objects to a bucket in another Region?
   <details><summary>Answer</summary>Cross-Region Replication. Replication needs versioning on both buckets.</details>

### Day-to-day operations

Infrastructure work in AWS is mostly requests and checks, done the same safe way every time.

> **Think of it like this.** A pilot's checklist: not because they forget how to fly, but because the day they skip it is the day it matters.

- Before any change from the CLI, run aws sts get-caller-identity, so you know which account and role you are using.
- CloudTrail records management events in every account: send them to a log archive account the admins cannot change.
- Security Hub and GuardDuty flag risky settings and suspicious activity: work through them weekly.
- Patch with Systems Manager Patch Manager, and test a restore from AWS Backup every month.
- Request elevated access for a change, and let it end.
- Write down what you did, in the ticket, as you do it.

Check yourself:

1. Which log shows who deleted an S3 bucket?
   <details><summary>Answer</summary>CloudTrail. DeleteBucket is a management event in CloudTrail.</details>
2. Before running a delete from the CLI, what do you check first?
   <details><summary>Answer</summary>aws sts get-caller-identity: which account and role. The right command in the wrong account is the classic mistake.</details>
3. Why send CloudTrail to a separate log archive account?
   <details><summary>Answer</summary>So admins in the workload accounts cannot change or delete the record. Evidence must survive the people it is about.</details>

## Intermediate

### Storage security: the five locks

Most cloud data leaks are storage left open by a setting, not clever hacking. Five locks for an S3 bucket.

> **Think of it like this.** A filing room with five locks: no open window to the street, badges instead of a key under the mat, a door only from the inside corridor, a safe, and photocopies in another building.

- No public access: Block Public Access on for the account and every bucket.
- Policies, not ACLs: Object Ownership set to bucket owner enforced, so ACLs do nothing.
- Network: a bucket policy that allows access only through your VPC endpoint.
- Encryption: SSE-KMS with a customer managed key, so the key policy decides who can read.
- Undo: versioning, and Object Lock for records that must not change.
- Share single files with a presigned URL: it lasts no longer than the credentials that signed it.

Check yourself:

1. A presigned URL signed with Identity Center credentials stopped working after an hour. Why?
   <details><summary>Answer</summary>It cannot outlive the temporary credentials that signed it. Temporary credentials end with the session, and the link with them.</details>
2. What does Object Ownership "bucket owner enforced" do?
   <details><summary>Answer</summary>Turns off ACLs, so only policies control access. It removes a whole second way of sharing.</details>
3. What protects against an overwrite as well as a delete?
   <details><summary>Answer</summary>Versioning. Every version is kept, and a delete only adds a marker.</details>

### Guardrails and cost control

Roles decide who may do something. Guardrails decide what may be done at all, whoever asks: service control policies, Block Public Access and budgets.

> **Think of it like this.** The building's fire code: it applies to every tenant, whatever their lease says.

- Service control policies set the most any principal in a member account can do, root user included. They never apply to the management account.
- A Region SCP keeps work in the right country, with exceptions for global services such as IAM.
- Block Public Access at the account level overrides any bucket that tries to be public.
- Centralised root access lets you remove root credentials from member accounts.
- AWS Budgets alert at thresholds. Budget actions can apply a policy or stop some resources, but by default a budget only alerts.
- Tags feed Cost Explorer and the cost allocation reports.

Check yourself:

1. An SCP allows only eu-west-2. An administrator in a member account launches elsewhere. Result?
   <details><summary>Answer</summary>Denied, whoever they are. SCPs cap everyone in member accounts.</details>
2. Who is never affected by service control policies?
   <details><summary>Answer</summary>Principals in the management account. Which is why the management account should run nothing else.</details>
3. What does account-level Block Public Access do?
   <details><summary>Answer</summary>Overrides any bucket policy or ACL that would make data public. One setting protects every bucket in the account.</details>

### AWS from the top: Organizations, OUs and accounts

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

### VPC networking: subnets, security groups and endpoints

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

### EC2, Systems Manager and Secrets Manager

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

### Troubleshooting in AWS: evidence first

Most AWS tickets are solved by reading the right CloudTrail event and comparing what is set with what should be set. Change one thing, then prove it worked with the same evidence that showed the fault.

> **Think of it like this.** A doctor's appointment: symptoms first, then tests, then a diagnosis, then treatment, then a check that the treatment worked.

- Read the whole AccessDenied message: it says whether an identity policy, a resource policy, an SCP or a boundary decided.
- Check the AWS Health Dashboard first: sometimes it is AWS, not you.
- CloudTrail says who called what and whether it failed. Data events cover object reads and writes.
- Reachability Analyzer explains network paths; the IAM policy simulator explains permissions.
- Compare with something that works: another instance, another subnet, another role.
- Fix the cause at the smallest scope, then prove it with the same log, command or test.

Check yourself:

1. What should you do before changing anything?
   <details><summary>Answer</summary>Read the error and find the evidence that explains it. Evidence first: a change made on a guess often hides the real cause.</details>
2. An AccessDenied says "explicit deny in a service control policy". Where is that policy?
   <details><summary>Answer</summary>On the OU or root above the account, in AWS Organizations. SCPs attach to the root, OUs and accounts in AWS Organizations, outside the member account.</details>
3. How do you know the fix worked?
   <details><summary>Answer</summary>The same evidence that showed the fault now shows success. Prove it with the same log line, command or test that showed the problem.</details>

## Advanced

### Privileged access: temporary elevated access

Standing admin access is the prize attackers look for. IAM Identity Center has no built-in just-in-time switch, so AWS points to temporary elevated access: validated partner products, or TEAM, the open-source solution from AWS.

> **Think of it like this.** A signing-out book for the master key: you sign for it with a reason, a supervisor nods, and it comes back by five whether you remember or not.

- TEAM adds a permission set assignment for the approved window, then removes it. Eligibility and approval follow Identity Center groups.
- An eligibility policy says which groups may ask for which permission sets on which accounts, the maximum duration, and whether approval is needed.
- Approver policies name the approver groups for each account or OU. Requests nobody actions expire.
- Make a justification and a ticket number mandatory, and add an auditors group that sees each request and its CloudTrail activity.
- Credentials issued during the window last for the permission set's session duration: keep it short.
- Remove the permanent assignment once a test request works, or nothing has changed.

Check yourself:

1. Does IAM Identity Center have a built-in just-in-time feature?
   <details><summary>Answer</summary>No: you add a partner solution or TEAM. AWS validates partner solutions and publishes TEAM as open source.</details>
2. The TEAM window ended at 04:00, but CloudTrail shows the engineer working at 06:00. Why?
   <details><summary>Answer</summary>The credentials were issued for the permission set's longer session duration. Keep the session duration of elevated permission sets short.</details>
3. What makes elevation real rather than decoration?
   <details><summary>Answer</summary>Removing the permanent admin assignment. While standing access exists, the elevation process can simply be ignored.</details>

### IAM in AWS: roles, policies and boundaries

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

## Expert

### Expert: build it as if the auditors are watching

At expert level the job changes: you design so the safe way is the only way, and you can prove it. A multi-account foundation, code, guardrails, just-in-time access and evidence.

> **Think of it like this.** An operating theatre: the same checklist, the same instruments counted in and out, and every step written down, because one day someone will ask.

- Start from AWS's multi-account guidance: OUs for security, infrastructure and workloads, SCPs at the top, and accounts vended with the same baseline.
- Everything as code: CloudFormation or Terraform in a repository, reviewed by pull request, deployed by a pipeline that assumes a role through OIDC.
- SCP changes go through the same review and are tried on one OU first. They never affect the management account, so keep it empty.
- No standing admin on production: temporary elevated access with approval, and an emergency way in that is tested.
- An organisation trail sends CloudTrail from every account to a log archive account, with alerts on IAM, SCP and root activity.
- Keep evidence as you go: the change ticket, the pull request, the elevation request and CloudTrail tell the whole story.

Check yourself:

1. Why keep the management account free of workloads?
   <details><summary>Answer</summary>SCPs never apply to it, and it controls the whole organisation. The less happens there, the less can go wrong there.</details>
2. How should a pipeline outside AWS authenticate?
   <details><summary>Answer</summary>An IAM role it assumes through OIDC. Temporary credentials, and no key to leak.</details>
3. Where should CloudTrail from every account go?
   <details><summary>Answer</summary>A log archive account, through an organisation trail. A record the workload admins cannot change.</details>

