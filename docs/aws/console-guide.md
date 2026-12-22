# 8/24 Elite Cloud Admin Lab: AWS console guide

Names follow the UK version of the lab (Europe (London), eu-west-2, contoso.co.uk). Switch the lab to the US for us-east-1 names.

Every screen in the AWS track, setting by setting: what the lab expects for the brief, and why. The lab starts each screen on values a busy admin might leave, some of them unsafe; this is the finished answer. [Back to the AWS track](README.md).

## Build it

Create the places everything else goes in, the guardrails above them and the budgets that watch them: an account in the right organisational unit, service control policies every account inherits, warnings before the money runs out, and audit logs kept where nobody can tamper with them.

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

### SCP: the workload baseline

_AWS Management Console: AWS Organizations > Policies > Service control policies > Create policy._

**The brief:** Write the baseline guardrail for every workload account: no account may leave the organisation, nobody may switch off AWS Config's recording of changes, and nothing may run outside Europe (London) except global services. Keep a way out for the break-glass role. Attach it to the Workloads OU, so new accounts get it too.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Policy details | Policy name | workloads-baseline |  |
| Statements | Deny leaving the organisation | Ticked: Deny organizations:LeaveOrganization | An account that leaves the organisation leaves every guardrail behind with it. |
| Statements | Protect AWS Config | Ticked: Deny config:StopConfigurationRecorder and config:DeleteConfigurationRecorder | The recorder in each account keeps the history of every change. The organisation trail is already safe: member accounts cannot change it. The recorder is not, unless an SCP says so. |
| Statements | Deny outside Europe (London) | Ticked: Deny actions where aws:RequestedRegion is not eu-west-2, except global services such as IAM, Organizations, CloudFront, Route 53 and Support | Global services are served from us-east-1 behind the scenes, so they must be excepted or they break. |
| Statements | Break-glass exception | Ticked: Exempt the role break-glass-admin from the Region rule | In a regional outage you may need to act in another Region. A named, monitored role keeps that possible. |
| Targets | FullAWSAccess | Ticked: Keep FullAWSAccess attached to the target | SCPs never grant anything, and an account needs an Allow in an SCP at every level. Detach FullAWSAccess and every action is denied. |
| Targets | Attach to | OU: Workloads | An SCP on an OU applies to every account in it, now and later. It never applies to the management account. |

The tests after you create it: An admin in web-dev tries to leave the organisation; An attacker with admin in finance-archive-prod stops the AWS Config recorder; A developer launches instances in Europe (Ireland); A developer deploys the web app in Europe (London).

### Budget for finance-archive-prod

_AWS Management Console: Billing and Cost Management > Budgets > Create budget._

**The brief:** In the management account, set up a budget for the finance-archive-prod account. Finance has approved £2,000 a month; AWS Budgets always works in US dollars, whatever currency you pay in, so the amount is 2,500. Warn the platform team at 80% of actual spend and when the month is forecast to go over, by email to the team mailbox and through the platform-costs SNS topic.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Budget setup | Budget setup | Customize (advanced): Cost budget | A zero spend budget alerts the moment anything costs a cent: right for a free tier or sandbox account, not for production. |
| Budget setup | Budget name | finance-archive-prod-monthly |  |
| Set budget amount | Period | Monthly |  |
| Set budget amount | Budgeting method | Fixed | Auto-adjusting follows your recent spend, so costs that creep up raise the budget with them. |
| Set budget amount | Enter your budgeted amount ($) | 2500 | Always in US dollars, whatever currency the account pays in. |
| Set budget amount | Budget scope | Filter specific AWS cost dimensions: Linked account = finance-archive-prod | In the management account, all services means every account in the organisation. |
| Configure alerts | Alert threshold: % of budgeted amount, Actual | 80 |  |
| Configure alerts | Second alert | Ticked: Add an alert threshold: 100% of budgeted amount, Forecasted |  |
| Configure alerts | Email recipients | platform-team@contoso.co.uk | Up to 10 addresses per alert. Use a team mailbox. |
| Configure alerts | Amazon SNS alerts | Ticked: Also send each alert to the SNS topic platform-costs | One SNS topic per alert. Chat tools and pagers can subscribe to it. |
| Configure alerts | Topic access policy | Ticked: The topic's access policy lets budgets.amazonaws.com publish to it | AWS Budgets publishes as the service budgets.amazonaws.com. Without a statement allowing it in the topic's access policy, nothing reaches the topic. |

The tests after you create it: Day 8: the forecast says the month will end at 140%; Day 12: a forgotten load test pushes actual spend to 85%; The data team's account runs up a big bill; On-call subscribes the team chat to platform-costs.

### Organisation trail

_AWS Management Console: CloudTrail > Trails > Create trail (in the management account)._

**The brief:** Security wants one trail for the whole organisation: management events from every account and Region, written to the log archive account's bucket, encrypted with a KMS key, with log file validation so tampering shows. Also record object-level reads and writes on contoso-fin-archive, and send events to CloudWatch Logs so a root sign-in raises an alarm. Event history on its own keeps management events for 90 days.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| General details | Trail name | org-trail |  |
| General details | Organisation trail | Ticked: Enable for all accounts in my organisation | An organisation trail records every member account, and member accounts cannot change or delete it. |
| General details | Storage location | Use existing S3 bucket: log-archive-222233334444, in the log archive account | Keep logs away from the accounts they record. A dedicated log archive account has few admins, and its bucket policy lets only CloudTrail write. |
| General details | Log file SSE-KMS encryption | Ticked: Encrypt log files with the KMS key alias/org-trail | Readers then need kms:Decrypt on the key as well as access to the bucket: a second lock on the logs. |
| General details | Log file validation | Ticked: Enable log file validation | CloudTrail writes signed digest files every hour, so you can prove whether a log file was changed or deleted. |
| General details | CloudWatch Logs | Ticked: Send events to the CloudWatch Logs log group aws-cloudtrail-org | Metric filters and alarms on the log group can page security when, for example, the root user signs in. |
| Choose log events | Management events: API activity | Read and Write | Read events show who looked at things, such as who listed the secrets. |
| Choose log events | Data events | Ticked: Log S3 data events for contoso-fin-archive (object reads and writes) | Data events are charged per event, so choose the buckets that matter. |

The tests after you create it: Security asks who deleted a security group in web-dev last week; Someone with access to the bucket edits a log file to hide their tracks; Audit asks who downloaded invoice INV-2291 last month; Someone signs in as the root user of web-dev at 03:00.

Other ways to do it: **AWS CloudFormation**, AWS's own infrastructure as code, with StackSets to deploy to many accounts at once. **AWS Control Tower**, Sets up a landing zone, and an account factory that vends new accounts with guardrails already on. **AWS Organizations**, Organisational units, service control policies and delegated administrators, run from the management account. **AWS Config**, Records each resource's configuration over time and checks it against rules.

## Storage

Keep Finance's data in S3 buckets that are private, recoverable and in the right Region, that cost less as the data ages, and that lock legal records for as long as the law says.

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

### Lifecycle rule for invoices

_AWS Management Console: Amazon S3 > Buckets > contoso-fin-archive > Management > Create lifecycle rule._

**The brief:** Finance's scanned invoices live under the invoices/ prefix in contoso-fin-archive. They are read often for a month and rarely after that, and must be kept for seven years, then deleted. Versioning is on, so old versions should not pile up, and failed uploads should not linger. Nothing else in the bucket should be touched.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Lifecycle rule configuration | Lifecycle rule name | invoices-tiering |  |
| Lifecycle rule configuration | Choose a rule scope | Limit the scope of this rule using one or more filters | A rule for all objects would also move and delete the contracts. |
| Lifecycle rule configuration | Prefix | invoices/ |  |
| Lifecycle rule actions | Transition current versions of objects between storage classes: Standard-IA | Ticked: Move to Standard-IA ... days after creation | Standard-IA is cheaper to store and charges per read, with a 30-day minimum. S3 only moves objects to it once they are at least 30 days old. |
| Lifecycle rule actions | Days after object creation: Standard-IA | 30 |  |
| Lifecycle rule actions | Transition current versions: Glacier Flexible Retrieval | Ticked: Move to Glacier Flexible Retrieval ... days after creation | Much cheaper to store, with a 90-day minimum storage duration. Reading an object means restoring it first, which takes minutes to hours. |
| Lifecycle rule actions | Days after object creation: Glacier Flexible Retrieval | 180 |  |
| Lifecycle rule actions | Expire current versions of objects | Ticked: Expire ... days after creation |  |
| Lifecycle rule actions | Days after object creation: expire | 2557 | Seven years is about 2,557 days, counting leap years. With versioning on, expiring makes the object noncurrent; the next action removes it. |
| Versions and uploads | Permanently delete noncurrent versions of objects | Ticked: Delete noncurrent versions ... days after they become noncurrent |  |
| Versions and uploads | Days after objects become noncurrent | 90 |  |
| Versions and uploads | Delete incomplete multipart uploads | Ticked: Delete incomplete multipart uploads after 7 days | Parts of uploads that never finished are stored and billed, but never shown as objects. |

The tests after you create it: The finance director asks why storage costs keep rising; A tax inspector asks for an invoice from six years ago; Legal opens a signed contract from 2019; A sync tool overwrites 10,000 invoices by mistake.

### S3 Object Lock for legal records

_AWS Management Console: Amazon S3 > Buckets > contoso-fin-records > Properties > Object Lock > Edit._

**The brief:** The regulator requires Finance's invoices in contoso-fin-records to be kept unaltered for seven years: nobody may overwrite or delete them before then, the root user included. Turn on Object Lock with a default retention of 7 years, in the mode nobody can bypass. Litigation holds on single invoices are handled with legal holds.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Object Lock | Object Lock | Ticked: Enable Object Lock on contoso-fin-records | Object Lock needs versioning. Once on, neither Object Lock nor versioning can be turned off for the bucket. You can enable it on existing buckets. |
| Default retention | Default retention | Ticked: Turn on default retention for new objects |  |
| Default retention | Default retention mode | Compliance | In governance mode, users with s3:BypassGovernanceRetention can delete early. In compliance mode nobody can, the root user included, until the retention ends. |
| Default retention | Default retention period (years) | 7 |  |

The tests after you create it: Someone with the root user's credentials tries to permanently delete last year's invoice; An admin with s3:BypassGovernanceRetention tries to delete invoices early; A new upload tool forgets to set any retention; The regulator asks for a 2019 invoice, seven years later.

Other ways to do it: **aws s3 and aws s3api**, Uploads, copies and setting changes from the command line. **S3 Storage Lens**, An organisation-wide view of storage use and activity, with recommendations. **IAM Access Analyzer for S3**, Lists buckets that are shared outside your account or organisation. **Amazon Macie**, Finds sensitive data, such as personal data, in your buckets.

## Network

Build the VPC the servers live in, then open only what each tier needs: ranges that will not clash, servers off the internet, a safe way in for admins, security groups that let in exactly the right traffic, and endpoints that replace the NAT gateway.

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

### Security group for the web tier

_AWS Management Console: EC2 > Security groups > Create security group._

**The brief:** The last web instance was launched with the wizard's group, launch-wizard-3, and a colleague started this form by copying its rules. The instances sit behind an Application Load Balancer whose security group is sg-alb. Create sg-web in vpc-prod: only the load balancer in, on HTTPS, and no SSH: admins use Session Manager. Outbound, the instances only need HTTPS.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Basic details | Security group name | sg-web | The launch wizard makes a group called launch-wizard-N for every instance. Name this one for what it protects, so the next instances can reuse it. The name cannot be changed later. |
| Basic details | Description | Web tier: HTTPS from sg-alb only |  |
| Basic details | VPC | vpc-prod |  |
| Inbound rules | Rule: SSH | Not ticked: SSH, TCP 22, from 0.0.0.0/0 (Anywhere-IPv4) | Copied from launch-wizard-3: the launch wizard adds SSH from anywhere by default. Bots scan for open SSH all day. Session Manager needs no inbound port at all. |
| Inbound rules | Rule: HTTPS | Ticked: HTTPS, TCP 443 |  |
| Inbound rules | Source for HTTPS | Custom: security group sg-alb | A security group can be the source: only network interfaces in sg-alb, the load balancer, match. It keeps working when the load balancer's addresses change. |
| Inbound rules | Rule: HTTP | Not ticked: HTTP, TCP 80, from 0.0.0.0/0 |  |
| Outbound rules | Rule: all traffic | Not ticked: All traffic to 0.0.0.0/0 (the default outbound rule) | Every new security group starts with this rule. Malware on the instance could send data anywhere. Limit it to what the app needs. |
| Outbound rules | Rule: HTTPS out | Ticked: HTTPS, TCP 443, to 0.0.0.0/0 |  |
| Tags | Tags | Name = sg-web; env = prod; owner = web |  |

The tests after you create it: Bots scan the internet for open SSH; The load balancer's health check runs; Malware on an instance tries to send data out on port 4444; dnf update runs at 02:00.

### VPC endpoints for Session Manager

_AWS Management Console: VPC > Endpoints > Create endpoint._

**The brief:** The web instances in vpc-prod's private subnets have no NAT gateway and no internet access. Admins must still reach them with Session Manager, and dnf must still install updates from the Amazon Linux repositories. The instances already have an instance profile with AmazonSSMManagedInstanceCore and run a current SSM Agent.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Services | Services | com.amazonaws.eu-west-2.ssm (Interface); com.amazonaws.eu-west-2.ssmmessages (Interface); com.amazonaws.eu-west-2.s3 (Gateway) | Session Manager needs ssm and ssmmessages; current agents no longer need ec2messages. The Amazon Linux repositories are in Amazon S3, so dnf needs the S3 gateway endpoint, which is free. |
| Network settings | VPC | vpc-prod |  |
| Network settings | DNS name | Ticked: Enable private DNS names for the interface endpoints | With private DNS names, ssm.eu-west-2.amazonaws.com resolves to the endpoint inside the VPC, so the agent needs no changes. The VPC must have DNS hostnames and DNS resolution on. |
| Network settings | Subnets | A private subnet in each Availability Zone the instances use | Each interface endpoint gets a network interface in each subnet you pick. In one zone only, losing that zone cuts admins off from every instance. |
| Network settings | Route tables | Ticked: Associate the S3 gateway endpoint with the private subnets' route tables | A gateway endpoint works by adding a route to Amazon S3 in each route table you choose. |
| Security groups | Security group for the interface endpoints | sg-endpoints: HTTPS (443) in from 10.20.0.0/16 | The endpoints receive HTTPS from the instances. The default group only lets in traffic from members of itself. |

The tests after you create it: An admin starts a Session Manager session to web-01; dnf update runs on web-01 at 02:00; Availability Zone eu-west-2a has an outage; Finance asks what this costs compared with a NAT gateway.

Other ways to do it: **Reachability Analyzer**, Checks whether one resource can reach another, and which rule blocks it. **VPC Flow Logs**, Record accepted and rejected connections for a VPC, subnet or network interface. **Network Access Analyzer**, Finds network paths you did not intend, such as servers reachable from the internet.

## Compute

Create EC2 instances that are right-sized, off the internet and encrypted, with an IAM role, and patched on a schedule. Back them up where no attacker can delete the backups, and make sure the right person hears when one struggles.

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

### CloudWatch alarm: EC2 CPU

_AWS Management Console: CloudWatch > Alarms > Create alarm._

**The brief:** Page the on-call engineer when web-01 runs hot: CPU above 85% on average for 15 minutes, and email the platform team too. Short spikes from the nightly backup must not page anyone. Tell the team when it recovers.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Specify metric and conditions | Statistic | Average |  |
| Specify metric and conditions | Period | 5 minutes | With 5-minute periods, 3 out of 3 datapoints means 15 minutes of sustained load. |
| Specify metric and conditions | Whenever CPUUtilization is... | Greater |  |
| Specify metric and conditions | than... (%) | 85 |  |
| Specify metric and conditions | Datapoints to alarm | 3 out of 3 | How many periods in a row must breach. 3 out of 3 with 5-minute periods is 15 minutes. |
| Configure actions | Send a notification to the following SNS topic | platform-oncall (pager and email) | An alarm with no action changes colour in the console, where nobody is looking at 2am. |
| Configure actions | OK notification | Ticked: Also notify platform-email when the alarm returns to OK |  |
| Add name and description | Alarm name | web-01-cpu-above-85 |  |
| Add name and description | Alarm description | Runbook rb-cpu-web: check the load balancer request count first. |  |

The tests after you create it: Month end: CPU sits at 92% for 40 minutes; The nightly backup pushes CPU to 99% for 3 minutes; At 02:00 a runaway process holds CPU at 100% for an hour; The load passes and CPU drops to 30%.

### Backup plan and Vault Lock

_AWS Management Console: AWS Backup > Backup vaults > vault-fin, then Backup plans > Create backup plan._

**The brief:** Protect the Finance instances tagged backup = daily: a daily backup kept 35 days, a monthly one kept a year, and a copy of each in Europe (Ireland). Backups must survive an attacker who gets admin in the account, so lock vault-fin in compliance mode with a minimum retention of 35 days.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Vault Lock | Vault lock mode for vault-fin | Compliance mode | A governance-mode lock can be removed by anyone with the right IAM permission. A compliance-mode lock cannot be changed or deleted by anyone, AWS included, once its grace time ends. |
| Vault Lock | Minimum retention period (days) | 35 | Backup and copy jobs with a shorter retention fail. Recovery points already in the vault are not affected. |
| Vault Lock | Grace time (days) | 3 | During grace time you can still change or remove the lock. It must be at least 3 days; after it ends, the lock is permanent. |
| Backup rules | Daily rule: total retention period (days) | 35 |  |
| Backup rules | Monthly rule | Ticked: Add a monthly rule on the first of each month |  |
| Backup rules | Monthly rule: total retention period (days) | 365 |  |
| Backup rules | Copy to destination | Ticked: Copy each backup to vault-fin-dr in Europe (Ireland) | Copy jobs follow the destination vault's rules too, so lock that vault as well. |
| Resource assignment | Resource selection | Tags: backup = daily | Tag-based assignment picks up new instances the moment they are tagged. |

The tests after you create it: An attacker with admin in the account tries to delete the recovery points and the vault; Tonight's backup job runs; Europe (London) has a regional outage; A new Finance instance is launched with the tag backup = daily.

### Patch policy for Finance instances

_AWS Management Console: Systems Manager > Quick Setup > Patch Manager > Create patch policy._

**The brief:** Patch the Finance instances tagged PatchGroup = finance-wed every Wednesday at 02:00, scanning every day so compliance stays current, and restarting if an update needs it. Patch 10% of instances at a time and stop if more than 2% fail. The instances are already managed nodes, with an instance profile that includes AmazonSSMManagedInstanceCore.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Scanning and installation | Patch operation | Scan and install | Scan only reports missing patches. Scan and install also installs them on the installation schedule. |
| Scanning and installation | Scanning schedule | Daily, 01:00 |  |
| Scanning and installation | Installation schedule | Custom CRON: cron(0 2 ? * WED *) | Every Wednesday at 02:00. Scanning and installing can run on different schedules. |
| Scanning and installation | Rebooting | Reboot if needed |  |
| Patch baseline | Patch baseline | Use recommended defaults | Recommended defaults use the AWS predefined baseline for each operating system, which focuses on security updates. |
| Targets | Target nodes | Specify node tags: PatchGroup = finance-wed |  |
| Rate control | Concurrency | 10% |  |
| Rate control | Error threshold | 2% | When more than this share of instances fail, the operation stops before it reaches the rest. |

The tests after you create it: A critical OpenSSL fix is released on Tuesday; An update breaks the app on the first instances patched; The web instances, with no PatchGroup tag, are busy at 02:00 on Wednesday; Security asks which instances are missing patches today.

Other ways to do it: **AWS Systems Manager**, Session Manager, Patch Manager, Run Command and Inventory in one place. **AWS Backup**, Backs up instances on a schedule and keeps copies for a set time. **Amazon Inspector**, Scans EC2 instances for software vulnerabilities. **EC2 Image Builder**, Builds and patches server images on a schedule.

## Secrets

Keep passwords and keys out of code. Store an app's database password in Secrets Manager, decide who can read it and how it rotates, and encrypt data with a KMS key Finance controls.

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

### Customer managed key for S3

_AWS Management Console: Key Management Service > Customer managed keys > Create key._

**The brief:** Audit wants contoso-fin-archive encrypted with a key Finance controls and rotated at least every year. PlatformAdmins manage the key but must not read the invoices; only the finance-app role uses it. A compromised admin account must not be able to delete the key.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Configure key | Key type | Symmetric |  |
| Configure key | Regionality | Single-Region key | A multi-Region key can be copied to other Regions with the same key material. This bucket stays in Europe (London). |
| Add labels | Alias | fin-archive | A friendly name for the key. Names that start with aws/ are reserved for AWS managed keys. |
| Key administrators | Key administrators | PlatformAdmins (role) | Key administrators can change the key policy, so they could give themselves the use of the key. |
| Key administrators | Key deletion | Not ticked: Allow key administrators to delete this key | Ticked by default. Untick it, and only a separate break-glass role named in the key policy can schedule deletion. |
| Key usage permissions | Key users | finance-app (role) | Key users can encrypt and decrypt. Managing a key and using it are separate rights: keep them apart. |
| Rotation and bucket | Key rotation | Ticked: Automatically rotate this KMS key |  |
| Rotation and bucket | Rotation period (days) | 365 | Between 90 and 2,560 days; 365 is the default. Old key material is kept, so older objects still decrypt. |
| Rotation and bucket | Default encryption on contoso-fin-archive | Ticked: Use this key for SSE-KMS default encryption, with an S3 Bucket Key | An S3 Bucket Key cuts the number of requests S3 makes to KMS, and with it the cost. |

The tests after you create it: finance-app reads an invoice; A PlatformAdmins member tries to download the invoices; A compromised admin account schedules the key for deletion; A year passes.

Other ways to do it: **IAM roles**, Give workloads temporary credentials, with no access keys. **Secrets Manager rotation**, A Lambda function changes the password and stores the new version on a schedule. **Amazon RDS and Secrets Manager**, RDS can keep its master password in Secrets Manager and rotate it for you. **Parameter Store**, Systems Manager Parameter Store holds settings and SecureString values, with no rotation of its own.

## Identity & PIM

IAM Identity Center is the front door to AWS. Create a new starter in its directory, close every door when someone leaves, give workloads IAM roles, make admin access something people request for a few hours, and give each team a permission set with just the access it needs.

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

### Permission set for Finance analysts

_AWS Management Console: IAM Identity Center > Permission sets > Create permission set, then AWS accounts > Assign users or groups._

**The brief:** The Finance analysts need to see what runs in finance-archive-prod and how it is set up, but must not open the invoices or any other data. Give the FinanceAnalysts group access to that account only, with sessions that last a working day at most. Access must follow the group, so joiners and leavers are handled in the directory.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Select permission set type | Policy for predefined permission set | ViewOnlyAccess | ViewOnlyAccess shows resources and their settings. ReadOnlyAccess also reads data, such as every object in every S3 bucket. |
| Specify permission set details | Permission set name | FinanceViewOnly | The console fills in the policy's name. Name it for who it is for. |
| Specify permission set details | Session duration | 8 hours | How long a session lasts before they sign in again: 1 hour by default, 12 at most. |
| Assign users and groups | Users and groups | Group: FinanceAnalysts | Assign groups, not people. Joiners, movers and leavers are then handled in the directory, in one place. |
| Assign users and groups | AWS accounts | finance-archive-prod |  |

The tests after you create it: An analyst opens the EC2 and S3 consoles in finance-archive-prod; An analyst tries to download an invoice from contoso-fin-reports; Raj moves to Marketing and leaves the FinanceAnalysts group; An analyst looks for the HR account on the AWS access portal.

Other ways to do it: **aws identitystore and aws sso-admin**, Create users and groups, and assign permission sets, from scripts. **IAM Access Analyzer**, Finds unused roles, keys and permissions, and access shared outside the organisation. **AWS CloudTrail**, Records every API call, including sign-ins and permission changes. **TEAM**, An open-source solution from AWS for requesting, approving and auditing time-boxed admin access.

