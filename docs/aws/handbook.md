# 8/24 Elite Cloud Admin Lab: the AWS handbook

Checked against the AWS documentation on 22 December 2026. Set for the United Kingdom.

## Consoles and addresses

Where each job is done. Bookmark them in a folder for your admin account only.

| Console | Address | What you do there |
| --- | --- | --- |
| AWS access portal | https://your-alias.awsapps.com/start | Where people sign in with IAM Identity Center and pick an account and a permission set. |
| AWS Management Console | https://console.aws.amazon.com | Every service. Check the account and Region at the top right. |
| AWS CloudShell | In the console: the terminal icon in the top bar | A signed-in terminal with the AWS CLI, in the Region you are viewing. |
| TEAM | Opened from the AWS access portal | Temporary elevated access: request, approve and audit admin access for a set time. |
| Service Quotas | In the console: search for Service Quotas | See your limits per Region and request increases. |
| AWS Health Dashboard | https://health.aws.amazon.com/health/status | The public page for wide outages. Your own account's events are under AWS Health in the console. |
| AWS Pricing Calculator | https://calculator.aws | Estimate a monthly cost before you build. |
| Documentation | https://docs.aws.amazon.com | Official guides, quotas and the CLI reference. |

## Command line cheat sheet

AWS CLI commands for the jobs that come up every week. Add --output table to read the output easily.

| Job | Command |
| --- | --- |
| Set up sign-in through IAM Identity Center | aws configure sso |
| Sign in each day | aws sso login --profile finance-prod |
| Who am I, and in which account? | aws sts get-caller-identity |
| List the accounts in the organisation | aws organizations list-accounts --query "Accounts[].[Name,Id,Status]" --output table |
| Create a bucket | aws s3 mb s3://contoso-fin-archive --region eu-west-2 |
| Block public access on a bucket | aws s3api put-public-access-block --bucket contoso-fin-archive --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true |
| Turn on versioning | aws s3api put-bucket-versioning --bucket contoso-fin-archive --versioning-configuration Status=Enabled |
| List and copy files | aws s3 ls s3://contoso-fin-archive/ && aws s3 cp report.pdf s3://contoso-fin-archive/ |
| Create a VPC | aws ec2 create-vpc --cidr-block 10.10.0.0/16 --tag-specifications "ResourceType=vpc,Tags=[{Key=Name,Value=vpc-prod}]" |
| Allow HTTPS into a security group | aws ec2 authorize-security-group-ingress --group-id <sg-id> --protocol tcp --port 443 --cidr 0.0.0.0/0 |
| Launch an instance with no public IP and IMDSv2 | aws ec2 run-instances --image-id <ami-id> --instance-type t3.small --subnet-id <subnet-id> --security-group-ids <sg-id> --iam-instance-profile Name=ssm-instance --metadata-options HttpTokens=required --no-associate-public-ip-address |
| Connect without SSH or open ports | aws ssm start-session --target <instance-id> |
| List instances as a table | aws ec2 describe-instances --query "Reservations[].Instances[].[InstanceId,State.Name,PrivateIpAddress]" --output table |
| Who deleted a bucket? | aws cloudtrail lookup-events --lookup-attributes AttributeKey=EventName,AttributeValue=DeleteBucket --max-results 20 |
| Read an encoded access error | aws sts decode-authorization-message --encoded-message <message> |
| Check a policy before you use it | aws accessanalyzer validate-policy --policy-type IDENTITY_POLICY --policy-document file://policy.json |

## The hierarchy: where things live and where rules attach

Guardrails attach to the organisation tree; permissions attach in each account.

| Level | What it is | What attaches here |
| --- | --- | --- |
| Organisation (AWS Organizations) | All your accounts, under one management account. | Service control policies (SCPs), resource control policies (RCPs), tag and backup policies. |
| Management account | The account that owns the organisation and pays the bill. | Keep workloads out of it: SCPs never apply to it. |
| Root | The top of the OU tree. | SCPs that apply to every member account. |
| Organisational units (OUs) | Groups of accounts, up to five levels deep. | SCPs, inherited by every account inside. |
| Account | The real boundary: its own resources, quotas and bill. | IAM roles and policies, and permission sets assigned through IAM Identity Center. |
| Region | Where most resources live. | You choose the Region per resource. IAM and Organizations are global. |
| Resource | A bucket, an instance, a VPC. | Resource policies such as bucket policies, and tags. |

## Which access for which job

The smallest AWS managed policy or job function for each job, given through a permission set. Write custom policies for one resource.

| Job | Policy | Watch out for |
| --- | --- | --- |
| See everything, change nothing | ReadOnlyAccess, or ViewOnlyAccess | ViewOnlyAccess cannot read data such as S3 objects; ReadOnlyAccess can. |
| Build and change, but not IAM | PowerUserAccess | Still wide: cap it with SCPs and permissions boundaries. |
| Everything | AdministratorAccess | Give it through TEAM for a few hours, not as standing access. |
| Review security settings | SecurityAudit | Read-only on security configuration. |
| Network jobs | NetworkAdministrator (job function) | VPCs, subnets, routes and VPN, but not instances. |
| Run instances | AmazonEC2FullAccess | Wide: limit it with tags or a custom policy in production. |
| Read one bucket | A custom policy: s3:ListBucket on the bucket and s3:GetObject on its objects | AmazonS3ReadOnlyAccess reads every bucket in the account. |
| Let an instance use Session Manager | AmazonSSMManagedInstanceCore on the instance role | The instance also needs the SSM Agent and a route to the Systems Manager endpoints. |
| Raise support cases | AWSSupportAccess |  |
| See the bill | Billing (job function) | IAM access to billing must also be turned on in the account settings. |
| Give a service a role | iam:PassRole on that role only | Without it, launching an instance with a role fails. |

## Network numbers to know

The addresses, sizes and defaults that explain most network surprises.

| What | Value | Why it matters |
| --- | --- | --- |
| Addresses AWS keeps in every subnet | 5: the first four and the last | A /28, the smallest, leaves 11 usable addresses. |
| VPC and subnet sizes | /16 to /28 |  |
| Instance metadata | 169.254.169.254 | Require IMDSv2 session tokens on every instance. |
| Amazon DNS | The VPC base address plus two, or 169.254.169.253 | Instances use it unless you change the DHCP options. |
| Security groups | Stateful allow rules on each network interface | Return traffic is allowed automatically. |
| Network ACLs | Stateless allow and deny rules on a subnet, checked in number order | Remember the return ports, 1024 to 65535. |
| Security group rules | 60 inbound and 60 outbound by default | Up to 5 security groups per network interface by default. |
| Gateway endpoints | For S3 and DynamoDB, free, added to route tables | Keep bucket traffic off the internet. |
| Internet access | An internet gateway for public subnets; a NAT gateway for private ones | A NAT gateway is charged by the hour and by the gigabyte. |
| Common ports | SSH 22, RDP 3389, HTTPS 443 | Use Session Manager instead of opening 22 or 3389. |

## Storage options

What to pick when you create a bucket, and why.

| Option | Values | When to use |
| --- | --- | --- |
| Storage classes | S3 Standard, Intelligent-Tiering, Standard-IA, One Zone-IA, Glacier Instant Retrieval, Glacier Flexible Retrieval, Glacier Deep Archive | Minimum storage: 30 days for the IA classes, 90 for Glacier Instant and Flexible Retrieval, 180 for Deep Archive. |
| Names | 3 to 63 characters, lowercase, unique across AWS | Names are visible to others: never put secrets or customer names in them. |
| Block Public Access | On by default for new buckets since April 2023 | Set it at the account level too. |
| Object Ownership | Bucket owner enforced, with ACLs off, by default | Control access with policies, not ACLs. |
| Encryption | SSE-S3 for every new object by default; SSE-KMS for your own keys | With SSE-KMS, readers also need the key policy to allow them. |
| Versioning | Off until you turn it on; once on it can only be suspended | Pair it with lifecycle rules for old versions. |
| Object Lock | Write once, read many, in governance or compliance mode | Compliance mode cannot be shortened by anyone, root included. |
| Object size | Up to 5 TB; up to 5 GB in a single upload | Use multipart upload for large files. |
| Presigned URLs | Up to 7 days, and they end when the signing credentials end |  |
| Lifecycle rules | Move or expire objects by age | For example: Standard-IA after 30 days, expire after a year. |

## Where to look: logs and tools

Evidence before guesses. These answer most questions.

| Place | What it tells you | Good to know |
| --- | --- | --- |
| CloudTrail event history | Who changed what, for the last 90 days, per Region | Free. Create an organisation trail to keep events longer. |
| CloudTrail data events | Reads and writes of S3 objects and similar | Off by default and charged: turn on for sensitive buckets. |
| CloudWatch | Metrics, logs and alarms | Install the CloudWatch agent for memory and disk metrics. |
| VPC Flow Logs | Accepted and rejected traffic per network interface, subnet or VPC | Off by default. |
| Reachability Analyzer | Whether a path between two resources is open, and what blocks it | Does not send real traffic. |
| IAM Access Analyzer | Resources shared outside the account or organisation, and unused access | Also checks policies before you use them. |
| IAM policy simulator | Whether a principal is allowed an action |  |
| AWS Config | Every resource's settings over time, and rules that check them |  |
| Security Hub and GuardDuty | Findings against best practice, and threat detection |  |
| EC2 serial console and system log | What the instance shows when it will not boot |  |
| Systems Manager | Session Manager, Run Command, Patch Manager and Fleet Manager |  |
| AWS Health | Events affecting your resources, such as retirements and maintenance |  |
| Cost Explorer and AWS Budgets | Spend by service, account and tag | Budgets alert you before the bill does. |

## Error codes and messages

The ones that come up most. Search for a word from the message you were given.

| Code or message | What it means | First thing to try |
| --- | --- | --- |
| AccessDenied: no identity-based policy allows | Nothing in your permission set or role allows the action | Add the action to the policy, scoped to the resource. |
| AccessDenied: explicit deny in a service control policy | An SCP on the OU or the root blocks it | Ask the organisation admins: the SCP lives outside the account. |
| AccessDenied: explicit deny in a resource-based policy | A bucket or key policy denies you | Read the resource's own policy. |
| UnauthorizedOperation | EC2 refused, with an encoded reason | aws sts decode-authorization-message shows the reason. |
| ExpiredToken | Your session has ended | Run aws sso login again. |
| InvalidClientTokenId | The access key is wrong or deleted | Stop using access keys: sign in through IAM Identity Center. |
| AccessDeniedException (KMS) | The key policy or a grant does not allow you | The key policy must allow the account or the role. |
| BucketAlreadyExists | Someone else owns that name | Add a suffix. |
| BucketAlreadyOwnedByYou | You already created it | Usually nothing to fix. |
| InsufficientInstanceCapacity | No capacity for that type in that Availability Zone right now | Try another zone or instance type, or try later. |
| VcpuLimitExceeded | Your On-Demand vCPU quota is used up | Request more in Service Quotas. |
| TargetNotConnected | Session Manager cannot reach the instance | Check the SSM Agent, the instance role and the route to the Systems Manager endpoints. |
| InvalidAMIID.NotFound | The image is not in this Region or not shared with you | Image IDs differ by Region: find the right one, or copy the image. |
| MalformedPolicyDocument | The policy JSON or grammar is wrong | Run IAM Access Analyzer policy validation. |
| ThrottlingException or RequestLimitExceeded | Too many API calls | Slow down; the CLI already retries for you. |

## Limits worth knowing

The ones people hit. Most can be raised in Service Quotas.

| What | Limit | Note |
| --- | --- | --- |
| OU depth | Five levels under the root |  |
| SCPs | 10 per root, OU or account, and 10,240 characters each | Raised from 5 and 5,120 in May 2026. |
| Accounts in an organisation | 10 by default | Raise it in Service Quotas. |
| S3 general purpose buckets | 10,000 per account by default | Up to 1 million on request. |
| Security group rules | 60 inbound and 60 outbound | Rules times groups per interface cannot pass 1,000. |
| Security groups per network interface | 5 by default |  |
| VPCs | 5 per Region by default |  |
| Permission set sessions | 1 hour by default, 12 hours at most |  |
| Presigned URLs | 7 days at most |  |
| KMS key deletion | A waiting period of 7 to 30 days, 30 by default | Disable the key first to see what breaks. |
| Secrets Manager deletion | A recovery window of 7 to 30 days, 30 by default |  |
| CloudTrail event history | 90 days |  |
| MFA devices | 8 per root user or IAM user |  |

## Troubleshooting playbooks

A first pass for the commonest symptoms. Work down the list.

| Symptom | Check in this order |
| --- | --- |
| Cannot connect to an instance | 1. Is it listed in Fleet Manager? 2. An instance role with AmazonSSMManagedInstanceCore. 3. A route to the Systems Manager endpoints, through NAT or VPC endpoints. 4. Reachability Analyzer for the network path. 5. The EC2 serial console for boot problems. |
| AccessDenied from S3 | 1. Read the whole message: which kind of policy denied it? 2. The identity policy in the permission set. 3. The bucket policy and Block Public Access. 4. The KMS key policy if the bucket uses SSE-KMS. 5. SCPs on the OU. |
| An instance cannot reach the internet | 1. Public subnet: a route to an internet gateway, and a public IP. 2. Private subnet: a route to a NAT gateway in a public subnet. 3. Security group outbound rules. 4. Network ACL return ports. |
| Someone cannot see an account in the access portal | 1. Are they in the group in IAM Identity Center? 2. Is the group assigned to the account with a permission set? 3. Sign out and back in. |
| Nobody knows who made a change | 1. CloudTrail event history, filtered by resource or event name. 2. AWS Config for what the settings were before. 3. The role session name points to the person. |
| An SCP blocks a deployment | 1. The error says "explicit deny in a service control policy". 2. Find the SCPs on the account's OUs and the root. 3. Ask the organisation admins. Never move the account to get round it. |
| Unexpected cost | 1. Cost Explorer by service and Region for the last 7 days. 2. NAT gateway data, idle instances, unattached EBS volumes and unused Elastic IPs. 3. Tags to find the owner. 4. AWS Budgets alerts. |

## Naming and tagging standards

House rules that make an organisation readable. Agree yours and enforce what you can with tag policies.

| Thing | Pattern | Example |
| --- | --- | --- |
| Account | <workload>-<env> | finance-archive-prod |
| OU | By purpose: Security, Infrastructure, Workloads, Sandbox, Suspended | Workloads / Prod |
| VPC | vpc-<env>-<region> | vpc-prod-eu-west-2 |
| Subnet | snet-<public or private>-<zone> | snet-private-eu-west-2a |
| Security group | sg-<purpose> | sg-web |
| Instance | A Name tag: <workload>-<nn> | web-01 |
| Bucket | <org>-<workload>-<env> | contoso-fin-archive-prod |
| IAM role | <purpose>-role | ssm-instance-role |
| Group in IAM Identity Center | AWS-<team>-<access> | AWS-Finance-Readers |
| Tags | Name, env, owner, costcentre, dataclass | env=prod owner=finance costcentre=FIN01 |

## Changes to know

Recent changes that affect how you build. Checked on 22 December 2026.

| What | When | What to do |
| --- | --- | --- |
| More and bigger SCPs allowed | May 2026 | 10 SCPs per root, OU or account, and 10,240 characters each. |
| MFA enforced for root users of every account type | June 2025 | Or remove member account root credentials with centralised root access. |
| Centralised root access for member accounts | November 2024 | Remove root passwords from member accounts and do root-only tasks from the management account. |
| Default S3 bucket quota raised to 10,000 | November 2024 | Up to 1 million on request. |
| Every public IPv4 address is charged | February 2024 | Elastic IPs in use count too. Remove public IPs you do not need. |
| Block Public Access on and ACLs off for new buckets | April 2023 | Check older buckets: they keep their old settings. |

## Handy tricks

Small things that save time.

| Trick | How |
| --- | --- |
| Check the account and Region first | Top right of the console. Many "it has gone" moments are the wrong Region. |
| Name CLI profiles after accounts | aws configure sso, then --profile finance-prod on each command. |
| Pick fields from the output | --query "Reservations[].Instances[].InstanceId" --output text |
| Decode an EC2 access error | aws sts decode-authorization-message --encoded-message <message> |
| Test a policy before you deploy it | IAM Access Analyzer validation, then the IAM policy simulator. |
| Find resources by tag across services | Resource Groups and Tag Editor in the console. |
| Stop accidental deletion | Termination protection on instances, Object Lock or MFA Delete on buckets, deletion protection on load balancers. |
| Use CloudShell for one-off jobs | It is signed in as you, in the Region you are viewing. |

## Glossary

The words you will hear in your first month.

| Term | Meaning |
| --- | --- |
| Account | The main boundary in AWS: resources, quotas and billing. |
| AWS Organizations | Groups your accounts and puts SCPs over them. |
| OU | Organisational unit: a group of accounts in the organisation. |
| SCP | Service control policy: the most a member account can do. It never grants anything. |
| RCP | Resource control policy: a cap on what can be done to resources in member accounts. |
| IAM Identity Center | Single sign-on to your accounts, with permission sets. |
| Permission set | A bundle of policies that becomes a role in each account it is assigned to. |
| IAM role | An identity that people or services assume for temporary credentials. |
| Instance profile | How an instance gets its IAM role. |
| Bucket policy | A resource policy on an S3 bucket. |
| Security group | A stateful firewall on network interfaces. |
| Network ACL | A stateless filter on a subnet. |
| Availability Zone | One or more separate data centres within a Region. |
| IMDSv2 | The instance metadata service with session tokens, which blocks a class of attacks. |
| Session Manager | Shell access through Systems Manager, with no open ports or keys. |
| TEAM | Temporary elevated access management: admin access on request, for a set time, with approval. |
| Landing zone | Accounts, OUs and guardrails set up to a standard, often with AWS Control Tower. |

[Back to the AWS track](README.md).
