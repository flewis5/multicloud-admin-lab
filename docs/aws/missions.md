# 8/24 Elite Cloud Admin Lab: the AWS missions

Names follow the UK version of the lab (Europe (London), eu-west-2, contoso.co.uk). Switch the lab to the US for us-east-1 names.

74 client briefs for the AWS track. Start a mission in the Missions tab, work in the tab it names, and the checklist ticks itself. Hints and worked solutions are in the lab. [Back to the AWS track](README.md).

| Level | Missions |
|---|---|
| Basic | 24 |
| Intermediate | 23 |
| Advanced | 19 |
| Expert | 8 |

## Basic (24)

| # | Mission | Where | Client |
|---|---|---|---|
| 1 | A new AWS account in the right place | Build it | Charity, Manchester, 80 staff |
| 2 | Production is not a sandbox | Build it | Gym chain, London, 400 staff |
| 3 | Know before the money runs out | Build it | Housing charity, London |
| 4 | Your first S3 bucket | Storage | Translation agency, London, 25 staff |
| 5 | Tag the bucket, cut the bill | Storage | Publisher, London, 140 staff |
| 6 | Your first VPC | Network | Accountancy practice, London, 40 staff |
| 7 | A security group that lets the world in | Network | Online retailer, London, 200 staff |
| 8 | Only the load balancer gets in | Network | Online retailer, London |
| 9 | Your first EC2 instance | Compute | Charity, Manchester, 80 staff |
| 10 | No key pairs, no open ports | Compute | Construction firm, London, 250 staff |
| 11 | Right-size the instance | Compute | Architecture practice, Manchester, 45 staff |
| 12 | Wake the right person, not everyone | Compute | Accountancy practice, London |
| 13 | Patch on Wednesday night, not Monday morning | Compute | Accountancy practice, London |
| 14 | Your first secret in Secrets Manager | Secrets | Dental group, London, 60 staff |
| 15 | Developers out of production secrets | Secrets | Software house, Manchester, 110 staff |
| 16 | A safe first day | Identity & PIM | Finance team, London |
| 17 | A role, not an access key | Identity & PIM | Recruitment agency, London, 70 staff |
| 18 | S3 full access for one upload | Identity & PIM | Estate agents, Manchester, 90 staff |
| 19 | Developers are not admins in production | Access | Software company, Manchester |
| 20 | Every bucket, or just the archive? | Access | Charity, Manchester |
| 21 | No new IAM users, even for admins | Access | Retail chain, London |
| 22 | Check first, then build | CLI lab | Translation agency, London |
| 23 | Sign in with SSO, then check who you are | CLI lab | Accountancy practice, London |
| 24 | First tickets of the shift | Troubleshooting lab | Finance team, London |

### A new AWS account in the right place

_Basic, Build it. Charity, Manchester, 80 staff._

The charity is opening its first production AWS account. The trustees want it under the Prod OU's guardrails, owned by a team mailbox rather than one person, and tagged so the grant funders can see the cost.

The brief:

- In the Prod OU
- A team mailbox as the account email
- Tagged with the cost centre

> The account email can recover the root user: if it is one person's inbox, the account leaves with them.

### Production is not a sandbox

_Basic, Build it. Gym chain, London, 400 staff._

The new production account was placed in the Sandbox OU, where developers experiment freely, and nobody set a budget.

The brief:

- In the Prod OU
- A budget with alerts

> Moving an account to another OU changes which SCPs apply straight away. Check what the new OU denies before you move anything that is running.

### Know before the money runs out

_Basic, Build it. Housing charity, London._

A colleague set up a zero spend budget for production, it has emailed every day since, and everyone has filtered it out. Replace it with a budget for finance-archive-prod that people will read.

The brief:

- A cost budget, not zero spend
- Only finance-archive-prod
- Warnings at 80% actual and 100% forecasted
- Email and the platform-costs topic, which Budgets can publish to

> An alert nobody reads is no alert. Send fewer, earlier, better-aimed warnings.

### Your first S3 bucket

_Basic, Storage. Translation agency, London, 25 staff._

The agency needs somewhere for finished translations. The name keeps being rejected, and the owner wants every version of a file kept, because clients change their minds.

The brief:

- A valid bucket name
- In eu-west-2
- Versioning on

> Bucket names are global across AWS, so adding the account ID and region avoids clashes.

### Tag the bucket, cut the bill

_Basic, Storage. Publisher, London, 140 staff._

Finance cannot find the archive in Cost Explorer, and ten-year-old files still sit at S3 Standard prices.

The brief:

- env, owner and costcentre tags
- Older files move to a cheaper class

> Activate costcentre as a cost allocation tag in the Billing console, or Cost Explorer will not show it.

### Your first VPC

_Basic, Network. Accountancy practice, London, 40 staff._

The practice's first AWS workload needs a network: in Europe (London), on the range reserved for Finance, with private subnets for the servers and a name people will recognise.

The brief:

- In Europe (London)
- 10.40.0.0/16
- Public and private subnets
- A meaningful name

> A VPC lives in one Region and spans its Availability Zones. Its primary CIDR block cannot be changed later, so plan it first.

### A security group that lets the world in

_Basic, Network. Online retailer, London, 200 staff._

The new servers' security group allows SSH and RDP from 0.0.0.0/0, "until Session Manager is sorted".

The brief:

- No inbound rules from the internet
- No problems left

> Security groups are stateful and allow-only. With Session Manager, servers need no inbound rules for admin access at all.

### Only the load balancer gets in

_Basic, Network. Online retailer, London._

The last web instance was launched with the wizard's security group, SSH open to the world. Build sg-web properly, so the next ones can use it.

The brief:

- In vpc-prod
- HTTPS in from sg-alb only
- No SSH or HTTP from the internet
- Outbound HTTPS only

> Reference the load balancer's security group, not addresses: it keeps working when the load balancer changes.

### Your first EC2 instance

_Basic, Compute. Charity, Manchester, 80 staff._

Finance needs a Windows reporting server. The last one had no Name tag, an old AMI, a public IP and an unencrypted volume.

The brief:

- A Name tag
- Windows Server 2025
- Private subnet, no public IP
- Encrypted volume

> The Name tag is just a tag, but it is how everyone finds the instance in the console, in Cost Explorer and in AWS Backup.

### No key pairs, no open ports

_Basic, Compute. Construction firm, London, 250 staff._

Admins share one .pem file on a network drive, and RDP is open so they can use it. The IT manager wants both gone.

The brief:

- No key pair
- No RDP from the internet
- Admins connect with Session Manager

> Session Manager needs no inbound ports and no key pair, and every session can be logged to CloudWatch Logs or S3.

### Right-size the instance

_Basic, Compute. Architecture practice, Manchester, 45 staff._

The spec says 4 vCPUs and 16 GiB, but the instance is an r7i.8xlarge, and its volume is not encrypted.

The brief:

- Sized to the spec
- Encrypted volume

> AWS Compute Optimizer looks at recent CloudWatch metrics (14 days by default) and recommends a better instance type.

### Wake the right person, not everyone

_Basic, Compute. Accountancy practice, London._

Last month web-01 ran flat out for a whole evening and nobody knew until the morning. Set up an alarm that pages on-call for real problems, and says when it is over.

The brief:

- 15 minutes of sustained load
- On-call is paged
- The team hears when it recovers

> Datapoints to alarm turn a spike detector into a sustained-load detector.

### Patch on Wednesday night, not Monday morning

_Basic, Compute. Accountancy practice, London._

The patch compliance report has said "missing" for months, because nothing ever installs anything. Set up a policy that patches the Finance instances properly, and safely.

The brief:

- Scan daily, install every Wednesday at 02:00
- Reboot if needed
- Only instances tagged PatchGroup = finance-wed
- 10% at a time, stop at 2% failures

> Scan tells you; Scan and install fixes. Rate control keeps a bad patch small.

### Your first secret in Secrets Manager

_Basic, Secrets. Dental group, London, 60 staff._

The app's database password sits in a config file on the server. It is moving to Secrets Manager, with a name policies can match, regular rotation and Finance's tags.

The brief:

- A path-style name such as prod/finance/db
- Rotated every 30 days
- Tagged for Finance

> A path-style name lets one IAM statement match a whole set of secrets, such as arn:aws:secretsmanager:*:*:secret:prod/finance/*.

### Developers out of production secrets

_Basic, Secrets. Software house, Manchester, 110 staff._

Developers have SecretsManagerReadWrite in production, attached during a migration. Only the app's role should read this secret.

The brief:

- No developer access
- The app can still read it

> Grant secretsmanager:GetSecretValue on the secret's ARN to the role that needs it. SecretsManagerReadWrite covers every secret in the account.

### A safe first day

_Basic, Identity & PIM. Finance team, London._

Priya starts on Monday. The last starter was sent a one-time password by text, copied into the admin group, and never asked for MFA.

The brief:

- An invitation to her work email
- Finance-Readers only
- MFA, with a device registered at first sign-in

> New Identity Center instances ask for MFA by default; older ones may not. Check yours.

### A role, not an access key

_Basic, Identity & PIM. Recruitment agency, London, 70 staff._

The export server signs in to AWS with an IAM user's access key saved in a config file. Replace it with a role the server picks up automatically.

The brief:

- An IAM role, not a user
- Trusted by EC2
- Named for the workload

> An instance profile delivers the role's temporary credentials to the server, and AWS rotates them automatically.

### S3 full access for one upload

_Basic, Identity & PIM. Estate agents, Manchester, 90 staff._

The export job uploads one file a night to one bucket, and its role has AmazonS3FullAccess.

The brief:

- Only s3:PutObject on the export bucket

> IAM Access Analyzer can generate a policy from the role's CloudTrail activity, so you can start narrow and add only what is used.

### Developers are not admins in production

_Basic, Access. Software company, Manchester._

AWS-Developers have AdministratorAccess in both accounts. They should build freely in web-dev, but without managing IAM, and stay out of finance-archive-prod.

The brief:

- No changes in production
- Full building rights in web-dev
- No IAM management anywhere

> Permission sets are assigned per account. The same person can be powerful in dev and read-only, or absent, in prod.

### Every bucket, or just the archive?

_Basic, Access. Charity, Manchester._

AWS-Finance-Readers were given AmazonS3ReadOnlyAccess in production. They need the Finance archive, but it lets them read every bucket in the account, including HR's.

The brief:

- No read access to every bucket
- Finance can still read the archive

> AWS managed policies are written for every customer, so they are broad. A customer managed policy names your own bucket.

### No new IAM users, even for admins

_Basic, Access. Retail chain, London._

All sign-in now goes through IAM Identity Center, but an admin created an IAM user with an access key last week "for a script".

The brief:

- Nobody can create IAM users or access keys in member accounts
- Admins can still build

> SCPs never grant anything: they set the most that any principal in the account can do, administrators included.

### Check first, then build

_Basic, CLI lab. Translation agency, London._

Last month someone created a bucket in the wrong account. This time: confirm who you are, create the bucket in eu-west-2, and turn on versioning.

The brief:

- Identity confirmed
- Bucket created in eu-west-2
- Versioning on

### Sign in with SSO, then check who you are

_Basic, CLI lab. Accountancy practice, London._

The team still keeps long-lived access keys in ~/.aws/credentials. Move to IAM Identity Center sign-in, and confirm which account and role the session gives you before changing anything.

The brief:

- Signed in with SSO
- Account and role confirmed

> aws sso login caches short-lived credentials for the profile. When they expire, you sign in again: there is no key to leak.

### First tickets of the shift

_Basic, Troubleshooting lab. Finance team, London._

Two tickets from Finance: reports that list but will not open, and a new instance Session Manager cannot see. Close both, with evidence.

The brief:

- For each case: find the evidence
- Name the cause
- Fix it, and let the estate prove it

> AccessDenied messages say which kind of policy decided. Read that part first.

## Intermediate (23)

| # | Mission | Where | Client |
|---|---|---|---|
| 1 | No more IAM users | Build it | Insurance broker, London, 260 staff |
| 2 | Root recovery that outlives a leaver | Build it | Logistics firm, Manchester, 500 staff |
| 3 | A key security controls | Storage | Payroll bureau, Manchester, 150 staff |
| 4 | "Just make it public for the supplier" | Storage | Wholesaler, London, 320 staff |
| 5 | The KMS bill is bigger than the storage | Storage | Media agency, Manchester, 130 staff |
| 6 | Seven years, as cheaply as possible | Storage | Finance team, London |
| 7 | Survive an Availability Zone outage | Network | Travel company, Manchester, 350 staff |
| 8 | The NAT gateway bill | Network | Media agency, London, 130 staff |
| 9 | Prove what talked to what | Network | Healthcare provider, London, 2,000 staff |
| 10 | Admin and updates without internet | Network | Online retailer, London |
| 11 | IMDSv2 only | Compute | Fintech start-up, London, 120 staff |
| 12 | The wrong instance terminated | Compute | Hotel group, London, 900 staff |
| 13 | Backups that survive ransomware | Compute | Accountancy practice, Manchester |
| 14 | The Finance key, and a policy on the secret | Secrets | Wealth manager, London, 160 staff |
| 15 | Principal star on a secret | Secrets | Logistics firm, Manchester, 500 staff |
| 16 | A hostile leaver | Identity & PIM | Platform team |
| 17 | Admin on production, only when needed | Identity & PIM | Insurance broker, London |
| 18 | Who can assume it? | Identity & PIM | Media agency, London, 130 staff |
| 19 | A cap that sticks | Identity & PIM | Manufacturer, Manchester, 650 staff |
| 20 | Look, but do not touch | Identity & PIM | Law firm, London |
| 21 | Auditors see settings, not data | Access | Insurance broker, London |
| 22 | Power users in production | Access | Online retailer, London |
| 23 | Harden EC2 from the command line | CLI lab | Fintech start-up, London |

### No more IAM users

_Intermediate, Build it. Insurance broker, London, 260 staff._

The last audit found fourteen IAM users with access keys over a year old in the old account, and a root password in a shared spreadsheet. In the new account nobody gets an IAM user and there is no root password to lose.

The brief:

- People sign in through IAM Identity Center
- No root credentials in the account

> With centralised root access, member accounts have no root password or keys; privileged root tasks are run from the management account.

### Root recovery that outlives a leaver

_Intermediate, Build it. Logistics firm, Manchester, 500 staff._

Sam, who opened the production account, has handed in his notice. The root user's email is his own mailbox, and the root user still has a password. When his mailbox is deleted, so is the only way to recover the account.

The brief:

- A team mailbox owns the account
- No root password or keys in the member account

> Use a distribution list the platform team controls for every account's root email. With centralised root access, member accounts have no root credentials to recover at all.

### A key security controls

_Intermediate, Storage. Payroll bureau, Manchester, 150 staff._

Payslips are encrypted with S3's own keys, and the security team cannot say who decrypted what. They want their own KMS key, every use in CloudTrail, without the KMS bill exploding.

The brief:

- SSE-KMS with the customer managed key
- Bucket Key on

> With a customer managed key, the key policy is a second gate: someone with S3 access but no rights to the key cannot read the data.

### "Just make it public for the supplier"

_Intermediate, Storage. Wholesaler, London, 320 staff._

Someone switched off half of Block Public Access and turned ACLs back on so a supplier could download invoices. Put it back: the supplier will get presigned links instead.

The brief:

- All four Block Public Access settings on
- ACLs disabled again

> One file for one person is a presigned URL, not a public bucket.

### The KMS bill is bigger than the storage

_Intermediate, Storage. Media agency, Manchester, 130 staff._

Since the bucket moved to SSE-KMS, every upload and download calls KMS, and the KMS line on the bill has overtaken storage.

The brief:

- Fewer calls to KMS
- Still SSE-KMS with the Finance key

> An S3 Bucket Key cuts the request costs of SSE-KMS by up to 99%, by reducing the calls S3 makes to KMS.

### Seven years, as cheaply as possible

_Intermediate, Storage. Finance team, London._

The storage bill grows every month, and the auditors want proof that invoices are kept for seven years and then removed. Write the lifecycle rule, for invoices only.

The brief:

- Invoices only, not the contracts
- Standard-IA after a month, Glacier later
- Expired after seven years, not before
- Failed uploads cleaned up

> Incomplete multipart uploads cost money and never show up as objects: always add the clean-up action.

### Survive an Availability Zone outage

_Intermediate, Network. Travel company, Manchester, 350 staff._

Last year an Availability Zone outage took the booking app offline for four hours, because every subnet sat in one zone.

The brief:

- Subnets in two or more Availability Zones
- No problems left

> Each subnet lives in one Availability Zone. Spread servers across at least two, and consider a NAT gateway in each zone so outbound traffic does not depend on one.

### The NAT gateway bill

_Intermediate, Network. Media agency, London, 130 staff._

The month-end bill shows thousands of GB of NAT gateway data processing, almost all of it nightly backups going to S3.

The brief:

- S3 traffic skips the NAT gateway
- Servers can still reach updates

> Gateway endpoints for S3 and DynamoDB have no hourly or data charge. Traffic to S3 in the same Region then stays off the NAT gateway.

### Prove what talked to what

_Intermediate, Network. Healthcare provider, London, 2,000 staff._

After an incident, nobody could say which server had talked to an unknown IP address. The new VPC must log its traffic and keep the servers private.

The brief:

- Flow logs on
- Servers in private subnets

> VPC Flow Logs record accepted and rejected connections. Send them to CloudWatch Logs or S3, and query them with CloudWatch Logs Insights or Athena.

### Admin and updates without internet

_Intermediate, Network. Online retailer, London._

To save money, the NAT gateway in vpc-prod is being removed tonight. Make sure admins can still open sessions on the web instances, and that patching still works, before it goes.

The brief:

- ssm and ssmmessages endpoints with private DNS names
- The S3 gateway endpoint, routed
- A security group that lets the instances in
- Endpoints in every zone

> Session Manager needs no inbound port at all, only outbound HTTPS to its endpoints. Amazon Linux updates come from Amazon S3.

### IMDSv2 only

_Intermediate, Compute. Fintech start-up, London, 120 staff._

A web bug at another company let attackers fetch role credentials from 169.254.169.254. Your report server runs a similar app, and its role has AdministratorAccess "to make things easier".

The brief:

- IMDSv2 required
- A role with only what it needs

> IMDSv2 needs a session token from a PUT request, which most SSRF bugs cannot make. Set it as the account default in each Region too.

### The wrong instance terminated

_Intermediate, Compute. Hotel group, London, 900 staff._

Someone tidying up test servers terminated a production instance. The only backup was one manual snapshot from March.

The brief:

- Termination protection on
- Daily backups on a plan

> Termination protection blocks the terminate call until someone turns it off. AWS Backup plans pick resources by tag, so new servers are covered automatically.

### Backups that survive ransomware

_Intermediate, Compute. Accountancy practice, Manchester._

The cyber insurer's questionnaire asks: could an attacker with admin rights in the account delete your backups? For the Finance instances, make the honest answer no.

The brief:

- vault-fin locked in compliance mode, 35-day minimum
- 35 days of daily and a year of monthly backups
- A copy in Europe (Ireland)
- New Finance instances included by tag

> Compliance-mode Vault Lock is the one setting nobody can undo after its grace time, not even AWS. Make every rule fit inside it.

### The Finance key, and a policy on the secret

_Intermediate, Secrets. Wealth manager, London, 160 staff._

Security wants Finance secrets encrypted with the Finance KMS key, and a resource policy on the secret itself, so access does not rest on identity policies alone.

The brief:

- The Finance customer managed key
- A resource policy for the app role only

> With a customer managed key, the key policy is a second lock: a reader also needs kms:Decrypt. Only a customer managed key lets you share a secret with another account.

### Principal star on a secret

_Intermediate, Secrets. Logistics firm, Manchester, 500 staff._

To fix a cross-account error at 2am, someone added a resource policy allowing Principal "*" to read the secret.

The brief:

- Only the app role in the policy
- No problems left

> Use --block-public-policy when you put a resource policy: Secrets Manager then rejects any policy that gives broad access.

### A hostile leaver

_Intermediate, Identity & PIM. Platform team._

Sam had AdministratorAccess on the production accounts and left angry at 15:00, with his console open at home. HR wants confirmation by 16:00 that every way back in is closed.

The brief:

- He cannot sign in
- His open sessions stop working
- Access keys he made are deleted

> Disabling stops new sign-ins; it does not end role sessions already issued. The prepared deny policy does.

### Admin on production, only when needed

_Intermediate, Identity & PIM. Insurance broker, London._

The auditors found AdministratorAccess assigned permanently on production. TEAM is installed: use it so only the on-call team can ask, for a short window, with a reason and a ticket.

The brief:

- No permanent admin assignment
- Only the on-call group may ask
- Windows of eight hours or less
- A reason and a ticket number

> IAM Identity Center has no built-in just-in-time switch: TEAM, or a partner solution, adds and removes the assignment for you.

### Who can assume it?

_Intermediate, Identity & PIM. Media agency, London, 130 staff._

To get a cross-account test working, someone set the role's trust policy to "AWS": "*". The role is only for the export server.

The brief:

- Only EC2 can use the role
- No problems left

> A trust policy with "AWS": "*" lets any AWS principal try to assume the role. Trust the service, or name the account and add conditions such as an external ID.

### A cap that sticks

_Intermediate, Identity & PIM. Manufacturer, Manchester, 650 staff._

Teams can now create their own roles. Security wants every role capped, so nobody can quietly grow its permissions, and unused access reviewed every quarter.

The brief:

- A permissions boundary
- Unused access reviewed

> Effective permissions are where the identity policies and the boundary overlap. Attaching AdministratorAccess later changes nothing beyond the boundary.

### Look, but do not touch

_Intermediate, Identity & PIM. Law firm, London._

The Finance analysts keep asking the platform team for screenshots of how things are set up. Give them a way to look for themselves, without letting them open the invoices.

The brief:

- Settings visible, data not
- finance-archive-prod only
- Assigned to the FinanceAnalysts group
- Sessions of a working day at most

> ReadOnlyAccess reads data too. ViewOnlyAccess shows how things are set up without opening them.

### Auditors see settings, not data

_Intermediate, Access. Insurance broker, London._

External auditors need to review how production is configured. They were given ReadOnlyAccess, which the DPO has just realised lets them download customer files.

The brief:

- Auditors can review the account
- Auditors cannot read objects

> ReadOnlyAccess includes s3:Get*, which reads object data. ViewOnlyAccess shows resources and metadata only.

### Power users in production

_Intermediate, Access. Online retailer, London._

AWS-Developers have PowerUserAccess in production. They should build freely in the dev account and only look in production.

The brief:

- Developers cannot change production
- They can still see production
- They can build in dev

> ViewOnlyAccess shows configuration without object data. ReadOnlyAccess reads data too, including every S3 object.

### Harden EC2 from the command line

_Intermediate, CLI lab. Fintech start-up, London._

Security's findings list two items for the EC2 fleet: an instance that still accepts IMDSv1, and EBS encryption by default switched off in Europe (London).

The brief:

- IMDSv2 required on the instance
- EBS encryption by default on

> Both settings have account-level defaults per Region. Set them in every Region you use, and let AWS Config flag anything that drifts.

## Advanced (19)

| # | Mission | Where | Client |
|---|---|---|---|
| 1 | Keep everything in eu-west-2 | Build it | Healthcare provider, London, 1,400 staff |
| 2 | A production account, end to end | Build it | Insurance broker, London, 180 staff |
| 3 | A baseline no account can escape | Build it | Insurance group, Manchester |
| 4 | Two years of evidence | Build it | Building society, Manchester |
| 5 | Write once, read instantly, pay less | Storage | Investment manager, London, 260 staff |
| 6 | The archive bucket, end to end | Storage | Law firm, London, 220 staff |
| 7 | Seven years, unalterable | Storage | Investment firm, Manchester |
| 8 | A VPC the office can reach | Network | Engineering consultancy, London, 450 staff |
| 9 | Hardened from the first boot | Compute | Bank, London, 3,000 staff |
| 10 | Rotate, record and restrict | Secrets | Payroll bureau, London, 150 staff |
| 11 | A key Finance controls | Secrets | Insurance group, Manchester |
| 12 | Every door, not just the front one | Identity & PIM | Investment manager, London |
| 13 | Elevation that ends when it says | Identity & PIM | Healthcare provider, Manchester |
| 14 | The export job, done properly | Identity & PIM | Healthcare provider, London, 2,000 staff |
| 15 | Guardrails that beat administrators | Access | Healthcare provider, London |
| 16 | Only the platform team deletes the archive | Access | Bank, London |
| 17 | After the incident | CLI lab | Payroll bureau, Manchester |
| 18 | Close the findings before the audit | CLI lab | Payroll bureau, London |
| 19 | Locked out by our own controls | Troubleshooting lab | Platform team, Manchester |

### Keep everything in eu-west-2

_Advanced, Build it. Healthcare provider, London, 1,400 staff._

Under UK GDPR, the data protection officer has signed off on eu-west-2 only. The new account must make other regions impossible, never expose a bucket to the public, and warn before the budget is blown.

The brief:

- Other regions blocked whatever role someone has
- No public buckets, account-wide
- A spend alert

> An SCP never grants anything. It caps what every identity in member accounts can do, administrators included.

### A production account, end to end

_Advanced, Build it. Insurance broker, London, 180 staff._

The broker's first production account must pass the security review on the first attempt: federated sign-in, no root credentials, Region guardrails and every other control in the standard.

The brief:

- IAM Identity Center sign-in
- Centralised root access
- Region guardrail
- Every account check passes

> AWS Control Tower can create accounts like this from a template, with the guardrails already applied.

### A baseline no account can escape

_Advanced, Build it. Insurance group, Manchester._

The auditors found an account whose AWS Config recorder had been switched off for a week, so nobody can say what changed. Write the baseline SCP for every workload account, and make sure it does not stop normal work.

The brief:

- No leaving the organisation
- The Config recorder cannot be stopped
- Normal work still allowed
- On the Workloads OU

> SCPs only take away. Keep an Allow, FullAWSAccess, at every level, or nothing works.

### Two years of evidence

_Advanced, Build it. Building society, Manchester._

The auditors asked who deleted a security group last year, and the account's Event history only goes back 90 days. Set up one trail for the whole organisation that nobody can quietly edit.

The brief:

- Every account in the organisation
- The log archive account's bucket
- Log file validation
- Invoice reads recorded

> An organisation trail cannot be changed from a member account. Validation proves nobody edited the files.

### Write once, read instantly, pay less

_Advanced, Storage. Investment manager, London, 260 staff._

Compliance needs trade confirmations that cannot be deleted or overwritten during their retention period, readable the same day an auditor asks, at the lowest sensible price. Someone set them to Deep Archive.

The brief:

- Object Lock on (with versioning)
- Moved to a cheaper class that still opens instantly

> Object Lock in compliance mode cannot be shortened or removed, even by the root user, until the retention date.

### The archive bucket, end to end

_Advanced, Storage. Law firm, London, 220 staff._

The firm's case archive is moving to S3. It must be named correctly, keep every version, use a key security controls and pass every check first time.

The brief:

- A valid name
- Versioning on
- SSE-KMS with the Finance key
- Every bucket check passes

> S3 encrypts every new object by default with SSE-S3. Choose SSE-KMS when security needs to control, audit or revoke the key.

### Seven years, unalterable

_Advanced, Storage. Investment firm, Manchester._

The regulator's inspection is next month, and they will ask how you stop anyone, even the root user, deleting invoices. Show them a lock nobody can undo.

The brief:

- Object Lock on
- Default retention for every new invoice
- Compliance mode, seven years

> Compliance mode has no bypass, for anyone. Default retention means no upload can forget.

### A VPC the office can reach

_Advanced, Network. Engineering consultancy, London, 450 staff._

The site-to-site VPN goes in next week. The VPC was built from the wizard defaults: a range that clashes with the office, public subnets only and SSH and RDP open to the internet.

The brief:

- The Finance range, 10.40.0.0/16
- Servers in private subnets
- No inbound from the internet
- Every network check passes

> You can add secondary CIDR blocks to a VPC, but you cannot change the primary one. A clash means rebuilding, so check the office ranges first.

### Hardened from the first boot

_Advanced, Compute. Bank, London, 3,000 staff._

The bank's cloud standard has fifteen pages. The audit sample is this one instance, and every control must be in place from launch.

The brief:

- Private, with no key and no open ports
- IMDSv2 and an encrypted volume
- Backed up on a plan
- Every instance check passes

> Bake the standard into a launch template, so every instance starts compliant instead of being fixed afterwards.

### Rotate, record and restrict

_Advanced, Secrets. Payroll bureau, London, 150 staff._

The payroll database password was set in 2021 and is readable by developers and the ops team. Auditors want it rotated, restricted and every read on record for a year.

The brief:

- Rotated every 30 days
- Only the app reads it
- Reads kept in CloudTrail
- Every secret check passes

> Apps should read the secret at runtime with GetSecretValue (or the caching client), so rotation never needs a redeploy.

### A key Finance controls

_Advanced, Secrets. Insurance group, Manchester._

The auditors want proof that Finance controls the key protecting the invoice archive, that it rotates every year, and that the people who manage it cannot read the invoices.

The brief:

- PlatformAdmins manage, finance-app uses
- Admins cannot delete the key
- Yearly rotation
- The bucket's default encryption

> Separate managing a key from using it, and keep deletion behind break-glass.

### Every door, not just the front one

_Advanced, Identity & PIM. Investment manager, London._

A leaver was disabled within minutes, but a month later someone enabled the account by mistake and he was an admin again. The new process must leave nothing behind.

The brief:

- Out of every group
- No elevation left open
- Shared secrets rotated
- Each step on the record

> A disabled user still holds his groups. Remove them, so a mistake later brings nothing back.

### Elevation that ends when it says

_Advanced, Identity & PIM. Healthcare provider, Manchester._

Engineers ask for AdministratorAccess, approve each other, and keep working for hours after their window closes. Fix all three.

The brief:

- A narrow operator permission set
- Leads approve
- Credentials last two hours or less

> TEAM removes the assignment on time, but credentials already issued live for the permission set's session duration.

### The export job, done properly

_Advanced, Identity & PIM. Healthcare provider, London, 2,000 staff._

The export job was set up years ago with an IAM user, an access key and S3 full access. Rebuild its identity the way the standard says.

The brief:

- An EC2 role, not a user
- Only PutObject on the export bucket
- A permissions boundary
- Every role check passes

> Temporary credentials, least privilege and a boundary: three separate controls, so one mistake is not enough to cause a breach.

### Guardrails that beat administrators

_Advanced, Access. Healthcare provider, London._

After a near miss, the CISO wants three things no permission set can override: no IAM users or keys created in member accounts, the archive bucket deletable only by the platform team, and no way to make it public. Someone has already attached a public bucket policy.

The brief:

- Even administrators cannot create IAM users or keys
- Only the platform team can delete the bucket
- Nobody on the internet can read it

> Evaluation order: explicit deny wins, then SCPs must allow, then an identity or resource policy must allow.

### Only the platform team deletes the archive

_Advanced, Access. Bank, London._

Developers need PowerUserAccess in production for deployments, an exception the CISO has signed. But nobody except the platform team may ever delete the archive bucket.

The brief:

- Developers cannot delete the bucket
- They can still deploy
- The platform team can still delete it

> Resource policies travel with the resource: the deny holds whatever permission set someone signs in with, now and in future.

### After the incident

_Advanced, CLI lab. Payroll bureau, Manchester._

A bucket of exports vanished yesterday. Find who deleted it, make sure the archive is encrypted with security's own key, and send the auditor the one file they need without making anything public.

The brief:

- The DeleteBucket event found
- SSE-KMS default encryption
- A three-day presigned URL

### Close the findings before the audit

_Advanced, CLI lab. Payroll bureau, London._

Three findings are still open the night before the audit: public access settings on the archive bucket, its missing tags, and a database password sitting in a file.

The brief:

- Block Public Access fully on
- Bucket tagged
- Password moved to Secrets Manager with the Finance key

> Keep the commands you ran with the ticket. Auditors trust a change record that shows exactly what was done.

### Locked out by our own controls

_Advanced, Troubleshooting lab. Platform team, Manchester._

Two security controls have locked out the people who need the data: a new KMS key and a contractor's bucket policy. Restore access the controlled way.

The brief:

- The reporting job reads its data again
- The backup bucket can be changed again
- No standing root credentials

> Resource policies, key policies and bucket policies can deny even administrators. Know the recovery path before you need it.

## Expert (8)

| # | Mission | Where | Client |
|---|---|---|---|
| 1 | An account, then the bucket | Build it + Storage | Charity, Manchester |
| 2 | Guardrails that hold | Build it + Access | Healthcare provider, Manchester |
| 3 | Capstone: the Finance archive, end to end | Build it + Storage + Network + Compute | Finance director, London |
| 4 | A server with no door to the internet | Network + Compute | Accountancy practice, London |
| 5 | A secret only the export job can read | Secrets + Identity & PIM | Payroll bureau, London |
| 6 | No access keys anywhere | Identity & PIM + Build it | Insurance broker, Manchester |
| 7 | Elevation that leaves with the leaver | Identity & PIM | Investment manager, London |
| 8 | Leavers, standing access and incidents, from the command line | CLI lab | Platform team |

### An account, then the bucket

_Expert, Build it + Storage. Charity, Manchester._

Finance gets a new production account and the contracts bucket in it. The trustees want both to pass every check before anything is uploaded.

The brief:

- Every landing check passes
- Every bucket check passes

> Guardrails at the account and the organisation make each bucket safer before anyone configures it.

### Guardrails that hold

_Expert, Build it + Access. Healthcare provider, Manchester._

The production account goes live tomorrow. Every guardrail must be on, the access estate must hold nothing dangerous, and only the platform admins may delete the contracts bucket.

The brief:

- Every landing check passes
- Nothing red in the access estate
- The SCP against IAM users and keys
- The bucket policy against deletes

> An SCP limits what any principal in the account can do, and a bucket policy protects the data whoever asks.

### Capstone: the Finance archive, end to end

_Expert, Build it + Storage + Network + Compute. Finance director, London._

Everything you have learnt in one build: the account, the bucket for the contracts, the VPC and the reporting server. The auditors will read every check.

The brief:

- Every account check passes
- Every bucket check
- Every network check
- Every server check

> This is the job: four screens, dozens of decisions, and every one of them on the record.

### A server with no door to the internet

_Expert, Network + Compute. Accountancy practice, London._

A reporting server for Finance in a new VPC. The penetration testers start on Monday and expect to find nothing listening on the internet, yet the server must still reach its updates and S3.

The brief:

- Every server check passes
- Private subnets and no open security group
- A NAT gateway and an S3 gateway endpoint

> Private subnets, Session Manager instead of SSH or RDP, NAT for updates and a gateway endpoint for S3.

### A secret only the export job can read

_Expert, Secrets + Identity & PIM. Payroll bureau, London._

The export job's database password must live in Secrets Manager, encrypted with Finance's key, rotated every month, and readable by the job's own role and nobody else.

The brief:

- A secret that passes every check
- A role that passes every check

> A resource policy on the secret, a key policy on the KMS key and a narrow role: three locks that must all open.

### No access keys anywhere

_Expert, Identity & PIM + Build it. Insurance broker, Manchester._

An access key for the export job was found on a laptop. Rebuild the job on a role, capped by a boundary, and make sure people reach the account through Identity Center, with root locked away.

The brief:

- A role that passes every check
- People sign in through IAM Identity Center
- Root access centralised

> Roles give temporary credentials that rotate themselves. With Identity Center for people and roles for workloads, there are no long-lived keys left to leak.

### Elevation that leaves with the leaver

_Expert, Identity & PIM. Investment manager, London._

Raj could request admin on production through TEAM, and leaves today. Finish the move away from standing admin, then close every door Raj had, including any request still open.

The brief:

- No standing admin assignment
- Nothing red in TEAM
- Every leaver check passes, including his TEAM requests

> Removing the standing assignment is the step that makes just-in-time real. The leaver process then has one less thing to find.

### Leavers, standing access and incidents, from the command line

_Expert, CLI lab. Platform team._

The platform team is moving to scripts. Prove three hard ones: list everything a leaver can still open, remove a standing admin assignment, and find who deleted a bucket.

The brief:

- The leaver's assignments listed
- The standing assignment removed
- The DeleteBucket event found

> Identity Center assignments from the management account, and CloudTrail for what happened.

