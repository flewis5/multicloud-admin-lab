# 8/24 Elite Cloud Admin Lab: the AWS tutorial, from no experience to expert

Names follow the UK version of the lab (Europe (London), eu-west-2, contoso.co.uk). Switch the lab to the US for us-east-1 names.

Five stages. Each one says what you will be able to do, then what to read, build, fix and type. In the lab the Tutorial tab ticks things off as you go and always shows the next thing to do. [Back to the AWS track](README.md).

## 1. No experience

Never used a cloud console? Start here: plain-English basics, then six guided lessons that tell you exactly what to click and what to type.

**By the end of this stage you can** explain Regions, accounts and OUs in plain English, and build your first account, bucket, VPC and EC2 instance by following the steps.

### The basics, in twelve steps

**1. What a cloud admin does.** An AWS administrator builds the places workloads live, keeps the data in them safe, decides who gets in, and keeps the bill and the risks in check. If you have done service desk work, you already know half of it: users, groups, permissions and tickets.

> Think of it like this: Moving from support to infrastructure is like going from fixing people's keys to deciding which doors the building has.

- AWS runs the hardware; you run identities, access, data and configuration.
- The more managed the service, the more AWS does, but identity and data are always yours.
- Your main tools: the AWS Management Console, the AWS CLI, IAM Identity Center for people, and service control policies.

**2. Regions and zones.** A Region is a place on the map, such as Europe (London) (eu-west-2). Inside it, Availability Zones are separate datacentres with their own power and networking. Where you put data, and how many copies, decides what failures it survives.

> Think of it like this: Spare keys: one in your pocket (one datacentre), one at a neighbour's (another zone), one with family in another city (another region).

- S3 Standard spreads data across at least three Availability Zones.
- Cross-Region Replication copies objects to another Region, such as Europe (Ireland), a little behind the original.
- Laws and contracts can limit which Regions you may use: check before you build.

**3. The hierarchy.** AWS organises accounts in a tree: the organisation root, organisational units and accounts. Policies set at one level apply to every account below it, so where you put an account matters as much as how you build it.

> Think of it like this: Floors, offices and desks: a fire rule for the whole building applies to every office, and a key to a floor opens every office on it.

- OUs organise accounts, and can nest.
- The account is the strongest boundary in AWS: keep production in its own accounts.
- There is no level inside an account: tags do that job.

**4. Naming and tagging.** Some names in AWS are global and public, such as S3 bucket names. Tags are how Cost Explorer and automation know what something is and who pays.

> Think of it like this: Labelling boxes before you move house: you can do it later, but you will not.

- Use a standard, and add the account number and Region to bucket names to keep them unique.
- Never put secrets or personal data in names.
- Tags are case sensitive: CostCentre and costcentre are two different tags.

**5. Identities: people, groups and workloads.** Every request in AWS comes from a principal. People sign in through IAM Identity Center with MFA; workloads use IAM roles, with no access keys to leak.

> Think of it like this: Staff badges from one security desk, team badges for whole departments, and separate badges for the robots that work nights.

- Grant groups, not individuals.
- Workloads: IAM roles, never access keys in code.
- MFA for everyone, root locked away, and an emergency way in that is tested.

**6. Roles and scopes.** Access in AWS is a permission set on an account, plus policies that name resources. The more accounts and resources it covers, the more it reaches.

> Think of it like this: A key (the role) that works on one door, one floor or the whole building (the scope).

- Start narrow: one account, and policies that name the resources.
- AdministratorAccess is for a few platform admins, and better still just in time.
- Review and remove access that is no longer needed: IAM Access Analyzer helps.

**7. Managing it versus reading it.** Managing a bucket is a different job from reading the files in it. With SSE-KMS, reading also needs the key, so the key policy can keep admins out of the data.

> Think of it like this: The building manager can change the locks without being allowed to read the post. Unless the master key is hanging on the wall.

- Bucket admins manage settings and policies; readers need s3:GetObject.
- With SSE-KMS, GetObject also needs kms:Decrypt on the key.
- A key policy that names only the readers keeps everyone else out of the data, admins included.

**8. Kinds of storage.** Three kinds cover almost everything: S3 for files and archives, EFS or FSx for shared drives, and EBS volumes for servers.

> Think of it like this: A warehouse of labelled boxes (object), a shared filing cabinet (file share), and the drawer in your own desk (disk).

- S3 has storage classes from Standard to Glacier Deep Archive, or Intelligent-Tiering to pick for you.
- EFS shares mount over NFS; FSx for Windows File Server serves SMB.
- EBS volumes attach to EC2 instances in one Availability Zone.

**9. The five locks on storage.** Most cloud data leaks are a setting, not a hacker. Five locks for an S3 bucket: Block Public Access, policies instead of ACLs, a network condition, a key you control, and a way to undo mistakes.

> Think of it like this: Shutting the window, using badges instead of a key under the mat, a door only from inside, a safe, and photocopies.

- Turn each lock on in the widget and watch who can still reach the data.
- A presigned URL shares one file without opening the bucket.
- Versioning is your undo button.

**10. Signing in, and admin on demand.** People sign in to the AWS access portal through IAM Identity Center: a password, then MFA. Admin rights are assigned only when needed, through temporary elevated access.

> Think of it like this: A staff badge and a signing-out book: the badge gets you into the building; for the vault you sign the book, a supervisor nods, and the key comes back by five.

- MFA for every person, with passkeys or security keys for admins.
- Temporary elevated access adds an admin assignment for a few hours, then removes it.
- Role sessions last for the permission set's session duration: keep it short for admins.

**11. Guardrails.** Guardrails are rules no role can break: service control policies, Block Public Access and budgets. They catch the mistakes access control cannot.

> Think of it like this: The fire code: it applies to every tenant in the building, whatever their lease says.

- Keep work in the right country with a Region SCP.
- Block public buckets and IAM user keys across the organisation.
- Budgets alert you; by default they do not stop spending.

**12. The admin's week.** Day to day, the job is requests done safely and checks done on time. The Day to day tab has AWS runbooks for the common ones; this is the rhythm around them.

> Think of it like this: A pilot's checklist: not because they forget how to fly, but because the day they skip it is the day it matters.

- Daily: the queue and the alerts.
- Weekly: exposure, costs, old keys.
- Monthly and quarterly: restores, expiries and access reviews.

### Six guided lessons

In the lab each lesson opens the right tab with a lesson bar at the top: the step to do now, a tip, and a "Show me this step" button that fills it in for you.

#### Lesson 1: Create your first AWS account

_In the Build it tab._ In AWS the account is the boundary for billing, security and limits. Create the production account for Finance's archive, inside your organisation.

1. Account details: name it finance-archive-prod, owned by the team mailbox aws-finance-archive-prod@contoso.co.uk. _The email address controls root recovery: never use a person's own mailbox._
2. Organisation page: put it in the Prod OU, and add the three tags. _The OU decides which service control policies apply._
3. Guardrails page: the region SCP, and centralised root access.
4. Access and cost page: IAM Identity Center for people, account-wide Block Public Access, and a budget alert.
5. Open Review + create and press Create. _If Create is greyed out, a red problem is left: press Fix next to it._

> What you learnt: An account in the right OU, owned by a team, with guardrails and one front door for people.

#### Lesson 2: Create your first S3 bucket

_In the Storage tab._ S3 keeps files as objects in buckets. Build one for Finance's signed contracts, encrypted with a key the security team controls.

1. General configuration: name it contoso-fin-archive-111122223333-eu-west-2, in eu-west-2. _Bucket names are global: the account number and region keep yours unique._
2. Leave Object Ownership on Bucket owner enforced, and all four Block Public Access settings on. _AWS sets these by default now, so this step is ticked already. Leave them alone._
3. Versioning and tags page: turn versioning on, and add the three tags.
4. Default encryption page: SSE-KMS with the customer managed key, and an S3 Bucket Key.
5. Lifecycle page: move older contracts to Glacier Instant Retrieval.
6. Open Review + create and press Create.

> What you learnt: Private by default, every version kept, and a key whose policy decides who can read.

#### Lesson 3: Create your first VPC

_In the Network tab._ A VPC is your private network in one region. Build one where servers sit in private subnets and still reach updates and S3.

1. VPC settings: name it finance-prod, in eu-west-2, with 10.40.0.0/16. _The office uses 10.0.0.0/16. Overlapping ranges can never be joined by a VPN._
2. Subnets page: two Availability Zones, with public and private subnets.
3. Security group page: no inbound rules from the internet.
4. NAT and endpoints page: one NAT gateway, and an S3 gateway endpoint. _The gateway endpoint keeps S3 traffic off the NAT gateway, and off its bill._
5. Flow logs page: turn them on.
6. Open Review + create and press Create.

> What you learnt: Private subnets for servers, a NAT gateway for the way out and a free private path to S3.

#### Lesson 4: Launch your first EC2 instance

_In the Compute tab._ Build the Finance reporting server: no key pair, no open port, managed through Session Manager and backed up.

1. Name and AMI: fin-report-prod-01, with Windows Server 2025.
2. Instance type and key pair: m7i.xlarge, and no key pair. _Session Manager replaces the key pair._
3. Network settings: a private subnet, and no inbound rules.
4. Configure storage: encrypt the volume.
5. Advanced details: the Session Manager instance profile, IMDSv2 only, termination protection and the backup plan.
6. Open the Summary and press Create.

> What you learnt: No key to lose, no port to attack, an identity of its own and a backup plan from day one.

#### Lesson 5: Give access the right way

_In the Access tab._ In AWS, access is permission sets on accounts, with service control policies and bucket policies around them. Fix a messy estate one step at a time, and watch the grid change.

1. AWS-Developers are admins in production: remove their AdministratorAccess on finance-archive-prod. _They still need to build in web-dev: that is the next step._
2. In web-dev, swap AWS-Developers' AdministratorAccess for PowerUserAccess. _PowerUserAccess builds anything except users, groups and roles, so nobody can quietly give themselves more._
3. Partner-Auditors have ReadOnlyAccess on the whole account: remove it, and give them the custom read policy for contoso-fin-archive only. _Pick who, the permission set and the account in the form under the tree, then press Add._
4. Turn on the SCP that stops anyone creating IAM users, roles and access keys.
5. Add the bucket policy that lets only the platform admins delete the bucket.
6. Check that nothing red is left in the risk list.

> What you learnt: Least privilege in each account, guardrails above them, and a bucket policy that protects the data whoever asks.

#### Lesson 6: Your first commands

_In the CLI lab tab._ The AWS CLI does the same jobs as the console, faster and the same way every time. Two commands to start: sign in, then check who you are.

1. Task "Sign in through IAM Identity Center": type the command in the terminal and press Run. _Stuck? Press Hint, or Show the answer and type it in yourself._
2. Pick the task "Check who you are", and run it. _Run it before every change: most mistakes are the right command in the wrong account._

> What you learnt: aws sso login, then aws sts get-caller-identity: no access keys on your laptop, and always check where you are.

## 2. Basic

You can find your way round. Now do the everyday jobs on your own, with the checks to guide you.

**By the end of this stage you can** build each of those again without help, give people the right access, run your first AWS CLI commands and fix simple faults.

**Read** ([academy notes](academy.md)): The cloud model, regions and the hierarchy; Identity: people, groups and workload identities; Access control: role, scope and inheritance; Storage services, redundancy and cost; Day-to-day operations.

**Build** ([missions](missions.md)): A new AWS account in the right place; Production is not a sandbox; Know before the money runs out; Your first S3 bucket; Tag the bucket, cut the bill; Your first VPC; A security group that lets the world in; Only the load balancer gets in; Your first EC2 instance; No key pairs, no open ports; Right-size the instance; Wake the right person, not everyone; Patch on Wednesday night, not Monday morning; Your first secret in Secrets Manager; Developers out of production secrets; A safe first day; A role, not an access key; S3 full access for one upload; Developers are not admins in production; Every bucket, or just the archive?; No new IAM users, even for admins; Check first, then build; Sign in with SSO, then check who you are; First tickets of the shift.

**Fix** ([fault tickets](fault-tickets.md)): create-bucket fails with a location error; Cannot save a public bucket policy; A new starter sees no accounts in the portal; An analyst signed in with only a password.

**Troubleshoot** ([troubleshooting lab](troubleshooting.md)): Finance can list the reports but cannot open one; Session Manager will not connect to the new instance.

**Type** ([command line](cli.md)): Sign in through IAM Identity Center; Check who you are; Lock out public access; Keep every version; Encrypt every new EBS volume.

## 3. Intermediate

You can build. Now choose well, and run the day to day.

**By the end of this stage you can** choose storage classes, security groups and permission sets well, handle joiners and leavers in IAM Identity Center, keep secrets in Secrets Manager, and do routine jobs from the command line.

**Read** ([academy notes](academy.md)): Storage security: the five locks; Guardrails and cost control; AWS from the top: Organizations, OUs and accounts; VPC networking: subnets, security groups and endpoints; EC2, Systems Manager and Secrets Manager; Troubleshooting in AWS: evidence first.

**Build** ([missions](missions.md)): No more IAM users; Root recovery that outlives a leaver; A key security controls; "Just make it public for the supplier"; The KMS bill is bigger than the storage; Seven years, as cheaply as possible; Survive an Availability Zone outage; The NAT gateway bill; Prove what talked to what; Admin and updates without internet; IMDSv2 only; The wrong instance terminated; Backups that survive ransomware; The Finance key, and a policy on the secret; Principal star on a secret; A hostile leaver; Admin on production, only when needed; Who can assume it?; A cap that sticks; Look, but do not touch; Auditors see settings, not data; Power users in production; Harden EC2 from the command line.

**Fix** ([fault tickets](fault-tickets.md)): Full S3 access, still Access Denied; Disabled at 15:02, still in AWS at 17:30; The server never appears in Session Manager; The window closed at 04:00, he was working at 09:30.

**Troubleshoot** ([troubleshooting lab](troubleshooting.md)): Private instances cannot reach the internet after the rebuild; Developers cannot launch anything in the second Region.

**Type** ([command line](cli.md)): Create the bucket in the right region; Tag the bucket for Finance; Require IMDSv2 on a running instance; Store a secret with your own KMS key.

**Run the day to day** ([runbooks](runbooks.md)): A new starter needs read access to the Finance archive; A leaver: remove all their access today; Storage was made public: find it and fix it; Restore a deleted file; Share one file with an auditor for three days; Quarterly access review: who has admin?; Create a new environment for a project; A budget alert fired: what is costing money?; Elevate for a change: admin rights just in time; Who deleted it? Find it in the audit log.

## 4. Advanced

You design and defend.

**By the end of this stage you can** set service control policies, use roles and permissions boundaries, encrypt with your own keys, run temporary elevated access with TEAM, and handle incidents.

**Read** ([academy notes](academy.md)): Privileged access: temporary elevated access; IAM in AWS: roles, policies and boundaries.

**Build** ([missions](missions.md)): Keep everything in eu-west-2; A production account, end to end; A baseline no account can escape; Two years of evidence; Write once, read instantly, pay less; The archive bucket, end to end; Seven years, unalterable; A VPC the office can reach; Hardened from the first boot; Rotate, record and restrict; A key Finance controls; Every door, not just the front one; Elevation that ends when it says; The export job, done properly; Guardrails that beat administrators; Only the platform team deletes the archive; After the incident; Close the findings before the audit; Locked out by our own controls.

**Fix** ([fault tickets](fault-tickets.md)): A three-day link died after an hour; Allowed by the security group, still blocked; An access key still working after the leaver.

**Troubleshoot** ([troubleshooting lab](troubleshooting.md)): Reports fail since the bucket moved to our own KMS key.

**Type** ([command line](cli.md)): Encrypt with your own KMS key; Share one file for three days; Find who deleted a bucket.

## 5. Expert

You put it all together, and can prove it.

**By the end of this stage you can** deliver builds that span several screens, do the hardest jobs from the command line, design for an audit, and answer senior interview questions about AWS.

**Read** ([academy notes](academy.md)): Expert: build it as if the auditors are watching.

**Build** ([missions](missions.md)): An account, then the bucket; Guardrails that hold; Capstone: the Finance archive, end to end; A server with no door to the internet; A secret only the export job can read; No access keys anywhere; Elevation that leaves with the leaver; Leavers, standing access and incidents, from the command line.

**Fix** ([fault tickets](fault-tickets.md)): The leaver deny policy stopped nobody.

**Troubleshoot** ([troubleshooting lab](troubleshooting.md)): Nobody can change the backup bucket any more.

**Type** ([command line](cli.md)): List everything a leaver can still open; Remove the standing admin assignment.

**Prove it in an interview** ([questions](interview-questions.md)): How would you design an AWS organisation for twenty application teams? How do you roll out a service control policy without locking people out? How do you prove to an auditor who had admin access last quarter?

