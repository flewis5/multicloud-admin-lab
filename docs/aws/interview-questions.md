# 8/24 Elite Cloud Admin Lab: AWS interview questions

Names follow the UK version of the lab (Europe (London), eu-west-2, contoso.co.uk). Switch the lab to the US for us-east-1 names.

Model answers to adapt with your own examples. Say what you did, why, and how you checked it. [Back to the AWS track](README.md).

## Foundations

**Explain how an AWS organisation is structured.**

AWS Organizations has a management account that owns the organisation, a root, and organisational units that group member accounts and can nest. The account is the main boundary for billing, security and limits, so production gets its own accounts. Service control policies attach to the root, OUs or accounts and cap what anyone in them can do, but never apply to the management account, which should run no workloads.

**What is the shared responsibility model?**

The provider secures the cloud itself: buildings, hardware, the hypervisor and the inside of its managed services. You secure what you put in it: identities, access, data, configuration, network rules and, for servers, the operating system. The more managed the service, the more the provider does, but identity and data are always yours.

**Regions and availability zones: when do you need each?**

Availability Zones are separate datacentres in one Region: spread servers across two or more, and S3 Standard already spreads data across at least three. Another Region protects against a regional disaster, but replication is asynchronous, failover takes planning, and data residency rules may limit where copies can go.

## Identity

**How would you set up a new starter so they have the right access on day one?**

Add the user in IAM Identity Center with their work email as the username, and let the invitation email set their password. Put them in the groups for their role: the groups already have permission sets on the right accounts. Check that MFA is required at sign-in and that a user with no device must register one, and give no admin groups.

**An administrator leaves on bad terms. What do you do?**

Within the hour: disable the user in IAM Identity Center and delete their active sessions. Add their user ID to the deny policy you prepared in advance, because role sessions already issued keep working for the permission set's session duration. Remove them from every group and direct assignment, revoke any temporary elevated access, delete IAM users or access keys they made, rotate secrets they knew, and record every step.

**What is an IAM role, and why use one for a workload?**

An identity with policies but no long-term credentials. Whoever its trust policy allows, such as EC2 through an instance profile, Lambda, or a pipeline through OIDC, assumes it and gets temporary credentials that expire. Nothing to leak and nothing to rotate. Give each workload its own role with only the actions it uses, capped by a permissions boundary if others can attach policies.

**What are break-glass accounts, and how do you look after them?**

A way in that still works when IAM Identity Center or your approval process does not. With centralised root access, member accounts can have no root credentials at all; protect the management account's root user with MFA, and keep a break-glass role or user with MFA, its credentials in a safe. Alert on every use, and test the process twice a year.

**IAM users or roles for workloads?**

Roles. An instance profile, a Lambda execution role or EKS Pod Identity gives temporary credentials that rotate automatically, while IAM users with access keys are long-lived secrets that leak. For workloads outside AWS, IAM Roles Anywhere or OIDC federation.

**What is a permissions boundary?**

A managed policy set as the maximum permissions for a user or role. Effective permissions are the overlap of the boundary and the identity policies, so even if someone attaches AdministratorAccess later, the role can only do what the boundary allows.

## Access

**What is least privilege, and how do you apply it day to day?**

Give each identity only what it needs, in the right account, for as long as it needs it. Day to day: assign narrow permission sets to groups account by account, scope policies to the resources they need, give admin access through temporary elevated access, and use IAM Access Analyzer to find unused permissions and resources shared outside the account.

**How does AWS decide whether a request is allowed?**

It starts from deny. An explicit deny anywhere, in an identity policy, a resource policy, an SCP, an RCP, a permissions boundary or a session policy, ends it. Otherwise the limits that apply, such as SCPs, must allow it, and an identity-based or resource-based policy must allow it.

## Storage

**Design secure storage for confidential contracts in AWS.**

An S3 bucket in the required Region with Block Public Access on and Object Ownership set to bucket owner enforced. SSE-KMS with a customer managed key, so the key policy controls who can read. Versioning, and Object Lock if they are records. A bucket policy that allows only your VPC endpoint and roles, lifecycle rules to Glacier Instant Retrieval, and CloudTrail data events for reads.

**How do you share one file with an external auditor safely?**

Never make the bucket public. Create a presigned URL for that one object; it lasts no longer than the credentials that signed it, so a link signed with Identity Center credentials dies with the session. For access over several days, use CloudFront signed URLs, or a role the auditor's account can assume for that prefix only.

**Soft delete, versioning and immutability: what is the difference?**

S3 has no separate soft delete: versioning does the job, keeping every version and turning a delete into a delete marker you can remove. Object Lock, in governance or compliance mode, stops versions being deleted or overwritten until their retention date; in compliance mode not even the root user can. Use both for records, with lifecycle rules for old versions.

**How do you stop storage ever becoming public across the whole organisation?**

Turn on S3 Block Public Access at the account level in every account, with an SCP that stops anyone turning it off. IAM Access Analyzer for S3 lists buckets shared publicly or with other accounts, and AWS Config rules flag new ones.

## Privileged access

**How do you give engineers admin access in AWS only when they need it?**

IAM Identity Center has no built-in just-in-time switch, so use a temporary elevated access solution: a validated partner product, or TEAM, the open-source solution from AWS. Eligibility follows Identity Center groups, approvers are named per account, and the assignment is added for the window and then removed. Keep the permission set's session duration short, require a reason and a ticket, and remove the permanent assignment.

**An engineer needs admin rights at 02:00 for an outage. Walk me through it.**

They open TEAM from the AWS access portal and request the operator permission set on the production account for two hours, with the incident number and a reason. A lead approves; TEAM adds the assignment, and they open the account from the portal. When the window ends TEAM removes it, and the request and its CloudTrail activity are there for the auditors.

## Governance

**How do you keep data in AWS in one country?**

A service control policy that denies actions outside eu-west-2, with exceptions for global services such as IAM, attached to the workload OUs. Then check how each service handles data, keep backups and replication in the same country, and use AWS Config to find anything created before the policy.

**How do you keep cloud costs under control as an admin?**

Tag everything with an owner and cost centre, enforced by tag policies and SCPs. Set AWS Budgets on each account, review Cost Explorer weekly and let Cost Anomaly Detection flag spikes, act on Compute Optimizer and Trusted Advisor, use Intelligent-Tiering and lifecycle rules for S3, and switch off or schedule what is not production.

## Operations

**Someone deleted a production resource. How do you find out who, and recover?**

CloudTrail event history shows the Delete event, who made it and from where. Recover from versioning for S3 objects, snapshots or AWS Backup for volumes and databases, or from infrastructure as code. Then protect what matters: termination protection, a bucket policy that denies deletes, and a review of who holds the permission.

**How do you make sure you run a command in the right place?**

Check before acting: aws sts get-caller-identity. Use a named profile per account, put --profile in the command itself for production, and protect production with termination protection, bucket policies and SCPs in case you still get it wrong.

## Scenario

**You are moving from support into infrastructure. What would you do in your first 30 days on a new cloud estate?**

Learn the hierarchy, naming and tagging standards. Get read-only access everywhere and map what exists. Review privileged access, public storage, MFA coverage, budgets and the expiry dates of certificates and secrets. Read the runbooks and shadow changes. Then automate one small, repeated task and write down everything you find.

**A leaver was removed from IAM Identity Center, but CloudTrail shows their activity an hour later. Why, and what do you do?**

Removing or disabling the user stops new sign-ins, but a role session they already had lasts until it expires, up to the permission set's session duration. Add their Identity Center user ID to the prepared deny policy, delete their active sessions in Identity Center, and keep the deny for 12 hours.

## Expert

**How would you design an AWS organisation for twenty application teams?**

OUs for security, infrastructure, workloads (prod and non-prod) and sandboxes. SCPs at the top for Regions, root, Block Public Access and protecting the logs. Accounts vended by Control Tower Account Factory or your own pipeline, each with budgets, a VPC attached to a Transit Gateway, and Identity Center groups. An organisation trail to a log archive account, temporary elevated access for admin, everything as code.

**How do you roll out a service control policy without locking people out?**

Write it with exceptions for a break-glass role and the pipeline role, check CloudTrail for actions it would now deny, and attach it to a test OU first. Remember it never applies to the management account, and that a deny on the root reaches every account. Roll it out OU by OU, keep SCPs as code, and watch for AccessDenied errors that name a service control policy.

**How do you prove to an auditor who had admin access last quarter?**

Show the TEAM eligibility and approver policies, every request with its approver, reason, ticket and window, and the CloudTrail activity of each elevated session. Add the account assignments from IAM Identity Center showing no permanent admin, and keep CloudTrail in a log archive account the admins cannot change.

## Organisation

**How would you set up a multi-account AWS environment?**

AWS Organizations, ideally through Control Tower: OUs for Security, Infrastructure, Workloads (Prod and Non-prod) and Sandbox, SCPs for allowed Regions and to protect logging, centralised root access, IAM Identity Center for every person, CloudTrail to a log archive account and budgets per account.

## Networking

**Security groups versus network ACLs?**

Security groups are stateful, allow-only and attach to network interfaces: replies come back automatically. Network ACLs are stateless, ordered by rule number with allows and denies, and apply to whole subnets, so return traffic on ephemeral ports must be allowed too. Most designs rely on security groups and keep NACLs simple.

**How do you keep S3 traffic from private subnets off the internet and off the NAT bill?**

A gateway VPC endpoint for S3 on the private route tables. It has no charge, traffic stays on the AWS network, and an endpoint policy or a bucket policy with aws:SourceVpce can limit which buckets are reachable.

## Compute

**How do you get into an EC2 instance with no inbound ports?**

Session Manager. The instance needs the SSM Agent, an instance profile with AmazonSSMManagedInstanceCore and HTTPS to the ssm, ssmmessages and ec2messages endpoints, through a NAT gateway or interface endpoints. Access is controlled with IAM and every session is logged.

**Why require IMDSv2?**

IMDSv2 needs a session token from a PUT request, which most server-side request forgery cannot obtain, so the role's credentials stay put. Require it per instance and as the account default in each Region, use the MetadataNoToken metric to find IMDSv1 callers, then enforce it.

**How do you make sure every new EBS volume is encrypted?**

Turn on EBS encryption by default in each Region, with the aws/ebs key or a customer managed key. It is free and only affects new volumes, so encrypt existing ones by snapshot, encrypted copy and restore. An SCP or AWS Config rule catches exceptions.

## Secrets

**How do you rotate a database password with Secrets Manager?**

For RDS, Aurora or Redshift, managed rotation. Otherwise a Lambda rotation function that creates a new password, sets it on the database, tests it and marks the new version current. Apps read the secret at runtime, so nothing is redeployed.

## Troubleshooting

**Someone can list objects in a bucket but gets AccessDenied opening one. How do you work the ticket?**

I read the CloudTrail event or the error: it says which kind of policy decided. "No identity-based policy allows" usually means the permission set allows s3:GetObject on the bucket ARN instead of the object ARNs. I fix the resource to bucket/prefix/*, and I check the bucket policy and, with SSE-KMS, the key policy too.

**An instance in a private subnet cannot reach the internet. Walk me through it.**

I check the route table of the instance's subnet sends 0.0.0.0/0 to a NAT gateway, then that the NAT gateway sits in a public subnet whose route table goes to the internet gateway. Then security group outbound rules and network ACL return ports. Reachability Analyzer checks the whole path, and flow logs show whether traffic comes back.

**A call fails with an explicit deny you did not write. Where do you look?**

The message says which kind of policy: a service control policy, a resource control policy, a resource-based policy or a permissions boundary. SCPs live on the root or OUs in AWS Organizations and cap even administrators, so giving more permissions will not help. I read the guardrail, design within it, or take a business case to its owners.

