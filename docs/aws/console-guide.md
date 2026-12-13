# 8/24 Elite Cloud Admin Lab: AWS console guide

Names follow the UK version of the lab (Europe (London), eu-west-2, contoso.co.uk). Switch the lab to the US for us-east-1 names.

Every screen in the AWS track, setting by setting: what the lab expects for the brief, and why. The lab starts each screen on values a busy admin might leave, some of them unsafe; this is the finished answer. [Back to the AWS track](README.md).

## Build it

Create the place everything else goes in: an account in the right organisational unit. Name it, tag it, guard it and decide who gets in.

### AWS account

_AWS Management Console: AWS Organizations > AWS accounts > Add an AWS account._

**The brief:** Create a new AWS account for the Finance archive in the Prod OU. Tag it for Finance, keep everything in eu-west-2, leave no root credentials behind, give people access through IAM Identity Center rather than IAM users, block public S3 access account-wide, and alert on spend over £500 a month.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Account details | AWS account name | finance-archive-prod |  |
| Account details | Email address of the account's owner | aws-finance-archive-prod@contoso.co.uk | Each account needs its own unique email. It can recover the root user, so use a group mailbox the platform team controls, never one person's inbox. |
| Organisation | Organisational unit | Root > Workloads > Prod | Service control policies attached to an OU apply to every account in it. An account left in the root misses the Prod guardrails. |
| Organisation | Tags | env = prod; owner = finance; costcentre = FIN01 | Tags on the account feed cost reports in the management account: up to 50 per resource, and case sensitive. |
| Guardrails | Region guardrail | Ticked: SCP on the Workloads OU: deny actions outside eu-west-2, with global services excepted | Service control policies never grant permissions. They set the most an account can do, and an explicit deny in an SCP beats any allow. |
| Guardrails | Root user | Centralised root access: no root credentials in member accounts | With centralised root access, new member accounts have no root password or keys, and privileged root tasks are done from the management account. |
| Access and cost | How people get in | IAM Identity Center: its own users and groups, with permission sets | IAM users need their own passwords and long-lived access keys, and leavers are easy to miss. Identity Center gives every person one sign-in, MFA, and short sessions in each account. |
| Access and cost | S3 Block Public Access | Ticked: Turn on Block Public Access for the whole account | New buckets have it on already. Account level also covers buckets someone changes later. |
| Access and cost | Budget | Ticked: AWS Budgets: £500 a month, alerts at 80% and 100% |  |

The tests after you create it: Someone launches a server in another region; An attacker tries a root password reset; A Finance analyst leaves; Month-end cost report.

Other ways to do it: **AWS CloudFormation**, AWS's own infrastructure as code, with StackSets to deploy to many accounts at once. **AWS Control Tower**, Sets up a landing zone, and an account factory that vends new accounts with guardrails already on. **AWS Organizations**, Organisational units, service control policies and delegated administrators, run from the management account. **AWS Config**, Records each resource's configuration over time and checks it against rules.

## Storage

Create an S3 bucket for Finance's signed contracts: private, recoverable and in the right Region.

### Amazon S3 bucket

_AWS Management Console: Amazon S3 > Buckets > Create bucket._

**The brief:** Create the S3 bucket for Finance's signed contracts in eu-west-2. It must never be public, use policies rather than ACLs, keep every version of a contract, encrypt with a key security controls (and see every use of in CloudTrail), keep costs down for files rarely read after three months while still opening them instantly, and be tagged for Finance.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| General configuration | Bucket name | contoso-fin-archive-111122223333-eu-west-2 | Globally unique across AWS, 3 to 63 lowercase letters, numbers, dots and hyphens. Many teams add the account ID and region to avoid clashes. |
| General configuration | AWS Region | Europe (London) eu-west-2 |  |
| Object Ownership | Object Ownership | ACLs disabled (recommended): Bucket owner enforced | The default for new buckets since April 2023. With ACLs disabled, only policies decide access and the bucket owner owns every object. |
| Block Public Access | Block Public Access settings for this bucket | Block public access granted through new access control lists (ACLs); Block public access granted through any access control lists (ACLs); Block public access granted through new public bucket or access point policies; Block public and cross-account access through any public bucket or access point policies | All four are on by default for new buckets. Keep them on unless the bucket really is a public website. |
| Versioning and tags | Bucket Versioning | Enable | Keeps every version of an object, so overwrites and deletes can be undone. Once enabled it can be suspended but never fully turned off. |
| Versioning and tags | Tags | env = prod; owner = finance; costcentre = FIN01 |  |
| Default encryption | Encryption type | Server-side encryption with AWS KMS keys (SSE-KMS) | Every upload is encrypted either way. SSE-KMS adds a key with its own policy, and CloudTrail records each use of it. |
| Default encryption | AWS KMS key | Customer managed key: alias/finance-archive | You cannot edit the policy of an AWS managed key. A customer managed key lets security decide who may use it. |
| Default encryption | Bucket Key | Ticked: Enable | Cuts calls to KMS, and so KMS costs, for SSE-KMS buckets. |
| Default encryption | Object Lock | Not ticked: Enable Object Lock (write once, read many) | Stops versions being deleted or overwritten for a retention period. Needs versioning. |
| Lifecycle | Lifecycle rule | Move to S3 Glacier Instant Retrieval after 90 days | Glacier Instant Retrieval keeps millisecond reads at a much lower storage price. Deep Archive is cheapest, but a standard restore takes up to 12 hours. |

The tests after you create it: Someone adds a bucket policy with Principal "*"; A user overwrites a signed contract; An auditor needs a 2019 contract today; Security asks who decrypted files last month.

Other ways to do it: **aws s3 and aws s3api**, Uploads, copies and setting changes from the command line. **S3 Storage Lens**, An organisation-wide view of storage use and activity, with recommendations. **IAM Access Analyzer for S3**, Lists buckets that are shared outside your account or organisation. **Amazon Macie**, Finds sensitive data, such as personal data, in your buckets.

## Network

Build the VPC the servers live in. Pick ranges that will not clash, keep servers off the internet, give admins a safe way in and the servers a controlled way out, and log the traffic.

### Amazon VPC

_AWS Management Console: VPC > Your VPCs > Create VPC (VPC and more)._

**The brief:** Build the VPC for Finance's servers in eu-west-2. The office already uses 10.0.0.0/16, so pick a range that will not clash. Spread across two Availability Zones, keep the servers in private subnets, allow no SSH or RDP from the internet (admins use Session Manager), send S3 traffic through a gateway endpoint, give the servers a NAT gateway for updates, and turn on flow logs.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| VPC settings | Name tag auto-generation | finance-prod | The wizard uses this to name everything it creates: finance-prod-vpc, finance-prod-subnet-private1 and so on. |
| VPC settings | Region | Europe (London) eu-west-2 |  |
| VPC settings | IPv4 CIDR block | 10.40.0.0/16 (reserved for Finance in the IP plan) | You cannot change a VPC's primary range later. 172.31.0.0/16 is the range of every default VPC, so peering with one would fail. |
| Subnets | Number of Availability Zones | 2 | Each Availability Zone is one or more separate datacentres. Two zones survive the loss of one. |
| Subnets | Subnets | Public and private subnets: servers in the private ones | A public subnet has a route to the internet gateway. Servers belong in private subnets; only load balancers and NAT gateways sit in public ones. |
| Security group | Security group for the servers | Inbound: none. Outbound: HTTPS (443) | Security groups are stateful and allow-only: replies to allowed traffic come back automatically. Session Manager needs no inbound rule at all. |
| NAT and endpoints | NAT gateways | In 1 AZ | Servers in private subnets need a NAT gateway to reach the internet. One per Availability Zone survives a zone failure but costs more: each is charged by the hour and per GB. |
| NAT and endpoints | VPC endpoints | Ticked: S3 Gateway | A gateway endpoint for S3 has no charge, keeps the traffic on the AWS network and avoids NAT gateway data charges. |
| Flow logs | Flow logs | Ticked: VPC flow logs for all traffic to CloudWatch Logs | Flow logs record accepted and rejected connections for every network interface in the VPC. |

The tests after you create it: An internet scan looks for open SSH and RDP; An Availability Zone has an outage; The office VPN connects; Month-end data transfer bill.

Other ways to do it: **Reachability Analyzer**, Checks whether one resource can reach another, and which rule blocks it. **VPC Flow Logs**, Record accepted and rejected connections for a VPC, subnet or network interface. **Network Access Analyzer**, Finds network paths you did not intend, such as servers reachable from the internet.

## Compute

Create an EC2 instance. Right-size it, keep it off the internet, give it an IAM role, encrypt it, patch it and back it up.

### EC2 instance

_AWS Management Console: EC2 > Instances > Launch an instance._

**The brief:** Launch Finance's report server in eu-west-2 on Windows Server 2025, sized for four people: 4 vCPUs and 16 GiB. It goes in a private subnet with no public IP, no key pair and no inbound ports, because admins use Session Manager through an instance profile with AmazonSSMManagedInstanceCore. Require IMDSv2, encrypt the EBS volume, turn on termination protection, and back it up nightly for 30 days with AWS Backup.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Name and AMI | Name | fin-report-prod-01 |  |
| Name and AMI | Amazon Machine Image | Microsoft Windows Server 2025 Base | Windows Server 2016 leaves extended support on 12 January 2027. |
| Instance type and key pair | Instance type | m7i.xlarge: 4 vCPU, 16 GiB | Pick what the workload needs, then let AWS Compute Optimizer tell you whether to go up or down. |
| Instance type and key pair | Key pair (login) | Proceed without a key pair | For Windows, the key pair decrypts the Administrator password. With Session Manager you need neither, and there is no private key file to guard. |
| Network settings | Subnet and public IP | Private subnet, Auto-assign public IP: Disable |  |
| Network settings | Firewall (security groups) | Select existing: finance-prod-servers (no inbound rules) |  |
| Configure storage | Root volume encryption | Ticked: Encrypted, with the KMS key aws/ebs | EBS encryption by default is a per-Region account setting, off until you turn it on. Encryption has no extra charge. |
| Advanced details | IAM instance profile | fin-report-ssm: AmazonSSMManagedInstanceCore | Session Manager needs the SSM Agent, an instance profile with AmazonSSMManagedInstanceCore, and HTTPS out to the ssm, ssmmessages and ec2messages endpoints. |
| Advanced details | Metadata version | V2 only (token required) | IMDSv2 needs a session token, which stops most server-side request forgery from reading the role's credentials. Set it as the account default in each Region too. |
| Advanced details | Termination protection | Ticked: Enable |  |
| Advanced details | Backup | AWS Backup plan: daily, keep 30 days (tag backup = daily) |  |

The tests after you create it: An internet scan looks for open RDP; An admin starts a Session Manager session; A web bug fetches http://169.254.169.254; Someone terminates the wrong instance; The C: drive is corrupted.

Other ways to do it: **AWS Systems Manager**, Session Manager, Patch Manager, Run Command and Inventory in one place. **AWS Backup**, Backs up instances on a schedule and keeps copies for a set time. **Amazon Inspector**, Scans EC2 instances for software vulnerabilities. **EC2 Image Builder**, Builds and patches server images on a schedule.

## Secrets

Store an app's database password in Secrets Manager. Decide who can read it, how it is rotated, how deletes are recovered and how reads are logged.

### Secrets Manager secret

_AWS Management Console: Secrets Manager > Secrets > Store a new secret._

**The brief:** Store the Finance app's database credentials in eu-west-2, encrypted with the Finance customer managed KMS key. Only the app's IAM role may read the value, and a resource policy on the secret makes that explicit. Rotate the password automatically every 30 days, tag the secret for Finance, and keep a CloudTrail trail so every read stays on record beyond 90 days.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Configure secret | Secret name | prod/finance/db | A path-style name lets one IAM statement match prod/finance/*. |
| Secret type | Encryption key | alias/finance-prod (customer managed key) | The AWS managed key cannot be used from another account, and its key policy cannot be changed. A customer managed key lets the key policy decide who can decrypt. |
| Resource permissions | Who can read the value (identity policies) | role/fin-app: secretsmanager:GetSecretValue on this secret |  |
| Resource permissions | Resource permissions | Allow only role/fin-app to read; deny everyone else | A resource policy travels with the secret, and an explicit deny in it blocks access even where an identity policy allows it. |
| Configure rotation | Automatic rotation | Every 30 days, rotation function fin-db-rotator | For Amazon RDS, Aurora and Redshift, managed rotation can do it for you. Other secrets rotate with a Lambda function that changes the password and stores the new one. |
| Configure rotation | Audit | Ticked: CloudTrail trail for management events, delivered to S3 | GetSecretValue calls are management events. Event history keeps 90 days; a trail keeps them as long as you need. |
| Configure secret | Tags | env = prod; owner = finance; costcentre = FIN01 |  |

The tests after you create it: The app starts and reads its credentials; A developer tries to read the production password; The password appears in a support ticket; Auditors ask who read it in the last six months.

Other ways to do it: **IAM roles**, Give workloads temporary credentials, with no access keys. **Secrets Manager rotation**, A Lambda function changes the password and stores the new version on a schedule. **Amazon RDS and Secrets Manager**, RDS can keep its master password in Secrets Manager and rotate it for you. **Parameter Store**, Systems Manager Parameter Store holds settings and SecureString values, with no rotation of its own.

## Identity & PIM

IAM Identity Center is the front door to AWS. Create a new starter in its directory, close every door when someone leaves, give workloads IAM roles, and make admin access something people request for a few hours.

### New starter

_AWS Management Console: IAM Identity Center > Users > Add user  |  Settings > Authentication._

**The brief:** Priya Shah joins Finance on Monday as a Finance Analyst. Your company uses IAM Identity Center with its own Identity Center directory. Create her user so she can read the finance-archive-prod account and nothing else, has no admin rights, and must use MFA from her first sign-in.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Specify user details | Username | priya.shah@contoso.co.uk | The name she signs in with. Her email address keeps it unique and obvious. |
| Specify user details | Email address | priya.shah@contoso.co.uk |  |
| Specify user details | Password | Send an email to this user with password setup instructions | The email invitation lets her set her own password, and runs out after seven days. A one-time password means you must get it to her safely. |
| Add user to groups | Groups (copied from the last analyst) | Finance-Readers | Copying another user copies their mistakes. Give the groups for the role. |
| AWS account access | Finance-Readers assignment | ReadOnlyAccess on finance-archive-prod only | Permission sets are assigned account by account. Give the group the account it needs, not every account. |
| MFA settings | Prompt users for MFA | Every time they sign in (always-on) | One setting for the whole Identity Center instance. Always-on asks for MFA at every sign-in to the access portal. |
| MFA settings | If a user does not yet have a registered MFA device | Require them to register an MFA device at sign in | A new starter has no device yet. Make her register one at her first sign-in, so there is never a day on a password alone. |

The tests after you create it: Priya opens the AWS access portal on Monday; A phishing email steals her password in week 2; She clicks around the console.

### Leaver

_AWS Management Console: IAM Identity Center > Users > sam.reid._

**The brief:** Sam Reid, a cloud engineer with AdministratorAccess on the production accounts, leaves today on bad terms. Close every way back in within the hour, including sessions he already has open, and record what you did.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| User | User status | Disable user access | Disabling stops new sign-ins to the access portal. It does not end sessions that are already open. |
| User | MFA devices | Ticked: Remove his registered MFA devices |  |
| Sessions | Access portal sessions | Ticked: Delete his active sessions (Users > sam.reid > Active sessions) | Ends his signed-in access portal sessions, so he cannot pick an account or fetch new credentials. |
| Sessions | Role sessions already issued | Ticked: Add his Identity Center user ID to the prepared deny policy, so the credentials he already holds stop working | Credentials issued before he was disabled keep working for the permission set's session duration, up to 12 hours. AWS's answer is a deny policy you prepare in advance and update with the leaver's user ID. |
| Groups and assignments | Groups and assignments | Remove him from every group, and remove any account assignment made to him directly |  |
| Groups and assignments | Temporary elevated access | Ticked: Revoke any TEAM request of his that is still active, and remove him from the approver groups |  |
| Keys and secrets | IAM users and access keys | Ticked: Look for IAM users or access keys he created, and delete them | An access key works from anywhere until it is deleted. It has nothing to do with his Identity Center user. |
| Keys and secrets | Shared secrets | Ticked: Rotate the secrets he knew: Secrets Manager values, break-glass passwords and any root credentials he held |  |
| Keys and secrets | Record | Ticked: Record each step, with times, in the leaver ticket |  |

The tests after you create it: An hour later Sam opens the access portal; Sam's console tab is still open at home; Sam tries the access key he made last year; Next month someone enables him by mistake.

### Temporary elevated access

_TEAM, opened from the AWS access portal: TEAM > Administration > Eligibility policy  |  Approver policy  |  Settings._

**The brief:** AWS-Platform-Admins hold AdministratorAccess on finance-archive-prod permanently. IAM Identity Center has no built-in just-in-time switch, so the team has deployed TEAM, the open-source temporary elevated access solution from AWS, in its own organisation. Set it up so on-call engineers request a narrow operator permission set for a few hours, with a reason and a ticket, a lead approves, the assignment is removed when time is up, and auditors can see what was done.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Eligibility policy | Standing assignment today | Remove it once a test request works | TEAM adds an assignment for a while, then removes it. It changes nothing while the permanent one is still there. |
| Eligibility policy | Who is eligible | The AWS-Platform-Oncall group | TEAM uses Identity Center group membership to decide who may ask, for which accounts and permission sets. |
| Eligibility policy | Permission set they can request | ProdOperator: EC2, Systems Manager and CloudWatch only | Elevation is still least privilege: most fixes need an operator, not full admin. |
| Eligibility policy | Maximum duration (hours) | 4 | The longest window a request can ask for. TEAM removes the assignment when the window ends. |
| Eligibility policy | Approval required | Yes |  |
| Approver policy | Approver groups for finance-archive-prod | AWS-Platform-Leads: two leads and the on-call manager |  |
| Settings | Mandatory request fields | Justification; Ticket number |  |
| Settings | ProdOperator session duration (hours) | 1 | TEAM removes the assignment when the window ends, but credentials already issued last for the permission set's session duration. Keep it short, so nothing outlives the window by hours. |
| Settings | Notifications | Ticked: Email the approvers and security-team@contoso.co.uk about every request, approval and revocation |  |
| Settings | Auditors | Ticked: An auditors group that can see every request and the CloudTrail activity of each elevated session | TEAM has an auditor role: read-only access to the details and session activity of current and past requests. |

The tests after you create it: At 02:00 an EC2 instance needs a fix; Raj's access portal session is phished; The window ends while Raj is still working; The auditor asks what Raj did on Tuesday night.

### IAM role for a workload

_AWS Management Console: IAM > Roles > Create role._

**The brief:** The Finance export job runs on an EC2 instance and must write files to the bucket fin-exports in eu-west-2. Give it a role, not an IAM user with access keys: trusted only by EC2, allowed only to put objects in that bucket, capped by the FinanceBoundary permissions boundary, named, described and tagged with its owner. Turn on IAM Access Analyzer so unused access shows up.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Select trusted entity | Identity type | IAM role: AWS service, EC2 | A role gives the instance temporary credentials that rotate automatically. An access key works until someone deletes it, from anywhere it was copied to. |
| Select trusted entity | Trust policy | Service: ec2.amazonaws.com | The trust policy says who may assume the role. For a server, that is the EC2 service and nothing else. |
| Add permissions | Permissions policies | Inline policy: s3:PutObject on arn:aws:s3:::fin-exports/* | Start from the actions the job really calls. IAM Access Analyzer can even generate a policy from CloudTrail activity. |
| Add permissions | Permissions boundary | Ticked: Use FinanceBoundary to control the maximum permissions | A boundary is a ceiling: if someone later attaches AdministratorAccess, the role still gets only what the boundary allows. |
| Name, review and create | Role name | fin-export-ec2 |  |
| Name, review and create | Description and tags | Ticked: Description, plus Owner and CostCentre tags |  |
| Name, review and create | Review | Ticked: IAM Access Analyzer: unused access analyzer for the account | It lists roles, access keys and permissions nobody has used, so you can remove them. |

The tests after you create it: The export job runs; The server is compromised; Someone attaches AdministratorAccess to it; The quarterly access review.

Other ways to do it: **aws identitystore and aws sso-admin**, Create users and groups, and assign permission sets, from scripts. **IAM Access Analyzer**, Finds unused roles, keys and permissions, and access shared outside the organisation. **AWS CloudTrail**, Records every API call, including sign-ins and permission changes. **TEAM**, An open-source solution from AWS for requesting, approving and auditing time-boxed admin access.

