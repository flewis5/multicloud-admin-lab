# 8/24 Elite Cloud Admin Lab: AWS fault tickets, with answers

Names follow the UK version of the lab (Europe (London), eu-west-2, contoso.co.uk). Switch the lab to the US for us-east-1 names.

12 support cases based on common real-world faults. Try them in the lab first: this file gives the cause and the fix. [Back to the AWS track](README.md).

## Basic

### create-bucket fails with a location error

_Command line, Basic._

> Creating a bucket for the Dublin office fails with an error about a location constraint.

Evidence:

```
$ aws s3api create-bucket --bucket contoso-dublin-shared-111122223333 --region eu-west-1
An error occurred (IllegalLocationConstraintException) when calling the CreateBucket operation: The unspecified location constraint is incompatible for the region specific endpoint this request was sent to.
```

**What is missing?** Outside us-east-1, create-bucket needs --create-bucket-configuration LocationConstraint=eu-west-1.

us-east-1 is the only region where you leave the location constraint out. Everywhere else, state it, matching --region.

**Fix in the console:** S3 > Create bucket > AWS Region: Europe (Ireland) eu-west-1. The console sets the constraint for you.

**Fix on the command line:**

```
aws s3api create-bucket --bucket contoso-dublin-shared-111122223333 --region eu-west-1 --create-bucket-configuration LocationConstraint=eu-west-1
```

### Cannot save a public bucket policy

_Storage, Basic._

> Saving a bucket policy so the website images are public fails with Access Denied, even though I am an administrator.

Evidence:

```
PutBucketPolicy: Access Denied
Policy: { "Effect": "Allow", "Principal": "*", "Action": "s3:GetObject", "Resource": "arn:aws:s3:::contoso-web-images/*" }
Block Public Access (bucket): all four settings On
```

**Why does it fail?** Block Public Access rejects public bucket policies.

BlockPublicPolicy refuses any policy that would make the bucket public. For website images, serve them through CloudFront with origin access control and keep the bucket private.

**Fix in the console:** CloudFront > Create distribution > Origin: the bucket > Origin access: Origin access control settings (recommended) > copy the bucket policy CloudFront gives you into the bucket. Keep Block Public Access on.

**Fix on the command line:**

```
aws s3api get-public-access-block --bucket contoso-web-images
```

### A new starter sees no accounts in the portal

_Identity, Basic._

> Priya signed in to the AWS access portal for the first time. MFA worked, but the portal says she has no AWS accounts.

Evidence:

```
IAM Identity Center > Users > priya.shah@contoso.co.uk: groups: Finance-Readers
AWS accounts > finance-archive-prod > Users and groups: AWS-Platform-Admins (AdministratorAccess), Finance-Analysts-Old (ReadOnlyAccess)
Finance-Readers: not assigned to any AWS account
```

**Why does she see nothing?** Her group has no permission set assigned on any account, and the portal only shows account assignments.

Being in a group gives nothing by itself: the group needs a permission set assigned on each account. Assign Finance-Readers ReadOnlyAccess on finance-archive-prod, and retire the old group so there is one way in.

**Fix in the console:** IAM Identity Center > AWS accounts > finance-archive-prod > Assign users or groups > Finance-Readers > ReadOnlyAccess > Submit.

**Fix on the command line:**

```
aws sso-admin create-account-assignment --instance-arn arn:aws:sso:::instance/ssoins-7223abcd12345678 --target-id 111122223333 --target-type AWS_ACCOUNT --permission-set-arn <readonly-permission-set-arn> --principal-type GROUP --principal-id <finance-readers-group-id>
```

### An analyst signed in with only a password

_Identity, Basic._

> Security noticed an access portal sign-in from abroad with no MFA. The analyst says she has never been asked for MFA.

Evidence:

```
IAM Identity Center > Settings > Authentication > Multi-factor authentication:
  Prompt users for MFA: Never (disabled)
  If a user does not yet have a registered MFA device: Allow them to sign in
```

**What do you change?** Prompt for MFA every time they sign in, or when their sign-in context changes, and make users with no device register one at sign-in.

These settings apply to the whole Identity Center instance. With MFA disabled, a stolen password is enough. Turn it on, make new users register a device at their first sign-in, and prefer passkeys or security keys.

**Fix in the console:** IAM Identity Center > Settings > Authentication > Multi-factor authentication > Configure: Every time they sign in (always-on), and Require them to register an MFA device at sign in. Then reset the analyst's password and check her recent activity.

**Fix on the command line:**

```
aws cloudtrail lookup-events --lookup-attributes AttributeKey=EventName,AttributeValue=UserAuthentication --max-results 20
```

## Intermediate

### Full S3 access, still Access Denied

_Access, Intermediate._

> Our data engineer has AmazonS3FullAccess but gets Access Denied downloading any file from the archive bucket.

Evidence:

```
$ aws s3 cp s3://contoso-fin-archive-111122223333-eu-west-2/contracts/contract-0142.pdf .
An error occurred (AccessDenied) when calling the GetObject operation: User: arn:aws:sts::111122223333:assumed-role/AWSReservedSSO_DataEngineer_.../sam is not authorized to perform: kms:Decrypt on resource: arn:aws:kms:eu-west-2:111122223333:key/... because no identity-based policy allows the kms:Decrypt action

Bucket default encryption: SSE-KMS with alias/finance-archive
```

**Why is access denied?** The objects are encrypted with a KMS key, and reading them also needs kms:Decrypt on that key.

With SSE-KMS, reading needs permission on the key as well as the bucket. That is the point: the key is a second gate that security controls.

**Fix in the console:** IAM Identity Center > Permission sets > DataEngineer > add an inline policy allowing kms:Decrypt on the alias/finance-archive key ARN, if security approves. Check the key policy lets the account grant it.

**Fix on the command line:**

```
aws kms describe-key --key-id alias/finance-archive --query KeyMetadata.Arn --output text
```

### Disabled at 15:02, still in AWS at 17:30

_Identity, Intermediate._

> Sam was disabled in IAM Identity Center at 15:02. At 17:30 CloudTrail shows him deleting snapshots in production.

Evidence:

```
IAM Identity Center: sam.reid@contoso.co.uk disabled at 15:02
Permission set AdministratorAccess: session duration 12 hours
CloudTrail 17:30: DeleteSnapshot by assumed-role/AWSReservedSSO_AdministratorAccess_.../sam.reid@contoso.co.uk
```

**How was he still in?** His role session was issued before he was disabled and lasts the permission set's 12-hour session duration unless it is revoked.

Disabling someone stops new sign-ins, not role sessions already issued. AWS's method: a deny policy prepared in advance (usually an SCP) that you update with the leaver's Identity Center user ID, plus deleting their session in Identity Center. Shorter admin sessions shrink the window.

**Fix in the console:** IAM Identity Center > Users > sam.reid > copy the User ID > add it to the prepared deny SCP. Then the user's Active sessions tab > delete the session. Shorten the admin permission set's session duration to a few hours.

**Fix on the command line:**

```
aws identitystore get-user-id --identity-store-id d-9067abcd12 --alternate-identifier '{"UniqueAttribute":{"AttributePath":"userName","AttributeValue":"sam.reid@contoso.co.uk"}}'
```

### The server never appears in Session Manager

_Compute, Intermediate._

> I launched fin-report-prod-01 in a private subnet with no key pair, as the standard says. It never shows up in Session Manager, so nobody can get in.

Evidence:

```
Systems Manager > Fleet Manager: 0 managed nodes
Instance fin-report-prod-01: IAM role: (none)
Subnet: private, route table: local route only (no NAT gateway, no VPC endpoints)
```

**What is missing?** An instance profile with AmazonSSMManagedInstanceCore, and a network path to the ssm, ssmmessages and ec2messages endpoints.

The SSM Agent signs in with the instance profile and calls three endpoints over HTTPS. From a private subnet that means a NAT gateway or interface endpoints for ssm, ssmmessages and ec2messages.

**Fix in the console:** EC2 > the instance > Actions > Security > Modify IAM role: fin-report-ssm. VPC > Endpoints > Create endpoint: com.amazonaws.eu-west-2.ssm, then ssmmessages and ec2messages, in the private subnets with private DNS on.

**Fix on the command line:**

```
aws ec2 associate-iam-instance-profile --instance-id i-0abc123def4567890 --iam-instance-profile Name=fin-report-ssm
aws ec2 create-vpc-endpoint --vpc-id vpc-0fin --vpc-endpoint-type Interface --service-name com.amazonaws.eu-west-2.ssm --subnet-ids subnet-0priv1 --private-dns-enabled
# repeat for com.amazonaws.eu-west-2.ssmmessages and com.amazonaws.eu-west-2.ec2messages
```

### The window closed at 04:00, he was working at 09:30

_Privileged access, Intermediate._

> Raj's TEAM request ran from 02:00 to 04:00. CloudTrail shows him changing a security group at 09:30.

Evidence:

```
TEAM request: ProdOperator on finance-archive-prod, 02:00 to 04:00, status Ended
Permission set ProdOperator: session duration 12 hours
CloudTrail 09:30: AuthorizeSecurityGroupIngress by assumed-role/AWSReservedSSO_ProdOperator_.../raj.patel@contoso.co.uk
```

**How did he still have access?** The console session he opened at 02:10 got credentials for the permission set's 12-hour session duration, which outlive the window.

TEAM removed the assignment on time, so he could not start a new session. The credentials he already had last for the permission set's session duration. Set it to an hour for elevated permission sets, and use the prepared deny policy when someone must be cut off at once.

**Fix in the console:** IAM Identity Center > Permission sets > ProdOperator > Edit: session duration 1 hour, then reprovision it to the accounts it is assigned to.

**Fix on the command line:**

```
aws sso-admin update-permission-set --instance-arn arn:aws:sso:::instance/ssoins-7223abcd12345678 --permission-set-arn <prodoperator-permission-set-arn> --session-duration PT1H
```

## Advanced

### A three-day link died after an hour

_Storage, Advanced._

> I sent an auditor a presigned link valid for three days. They say it stopped working after an hour.

Evidence:

```
$ aws s3 presign s3://contoso-fin-archive-111122223333-eu-west-2/contracts/contract-0142.pdf --expires-in 259200 --profile finance-prod
(profile finance-prod: IAM Identity Center, permission set session duration 1 hour)

Auditor, 75 minutes later: <Error><Code>ExpiredToken</Code><Message>The provided token has expired.</Message></Error>
```

**Why did it stop early?** A presigned URL dies when the credentials that signed it expire, and the Identity Center session lasted one hour.

The URL lives only as long as the credentials that signed it: up to 7 days with an IAM user's keys, but only the session length with temporary credentials. For days-long sharing use a purpose-built route, such as CloudFront signed URLs, rather than a long-lived IAM user.

**Fix in the console:** Send a fresh link when it is needed, or set up CloudFront signed URLs for the auditor folder.

**Fix on the command line:**

```
aws s3 presign s3://contoso-fin-archive-111122223333-eu-west-2/contracts/contract-0142.pdf --expires-in 3600 --profile finance-prod
```

### Allowed by the security group, still blocked

_Network, Advanced._

> The app servers cannot reach the database on port 5432, although the database security group allows 5432 from the app security group.

Evidence:

```
Reachability Analyzer: Not reachable
Blocking component: network ACL acl-0db (subnet-db)
  Inbound:  100 ALLOW tcp 5432 from 10.40.1.0/24
  Outbound: 100 DENY all to 0.0.0.0/0
Security group sg-db: inbound tcp 5432 from sg-app
```

**Why is the traffic blocked?** The network ACL is stateless: return traffic to the app servers' ephemeral ports needs an outbound allow.

Security groups are stateful, so replies are allowed automatically. Network ACLs are stateless: the replies to the app servers' ephemeral ports (1024 to 65535) must be allowed outbound, with a lower rule number than the deny.

**Fix in the console:** VPC > Network ACLs > acl-0db > Outbound rules > Edit: rule 90, allow TCP 1024-65535 to 10.40.1.0/24 > Save.

**Fix on the command line:**

```
aws ec2 create-network-acl-entry --network-acl-id acl-0db --egress --rule-number 90 --protocol tcp --port-range From=1024,To=65535 --cidr-block 10.40.1.0/24 --rule-action allow
```

### An access key still working after the leaver

_Identity, Advanced._

> Sam left in October and was disabled the same day. CloudTrail shows his work this week.

Evidence:

```
IAM Identity Center: sam.reid@contoso.co.uk disabled 12 Oct
CloudTrail 9 Dec: ListBuckets and GetObject by IAM user sam-temp, access key AKIAIOSFODNN7EXAMPLE
IAM > Users > sam-temp: created 3 Mar by assumed-role/AWSReservedSSO_AdministratorAccess_.../sam.reid@contoso.co.uk; key last used today
```

**What happened, and what stops it next time?** He made an IAM user with an access key, which has nothing to do with his Identity Center user. Delete it, and use an SCP that stops anyone creating IAM users and keys.

An access key works from anywhere until it is deleted, whoever made it. The leaver checklist must look for IAM users and keys the person created, and an SCP that denies iam:CreateUser and iam:CreateAccessKey in workload accounts stops new ones. The credential report and IAM Access Analyzer find old ones.

**Fix in the console:** IAM > Users > sam-temp > Security credentials: deactivate, then delete the access key, and delete the user. Attach the SCP that denies creating IAM users and access keys to the workload OUs.

**Fix on the command line:**

```
aws iam update-access-key --user-name sam-temp --access-key-id AKIAIOSFODNN7EXAMPLE --status Inactive
aws iam delete-access-key --user-name sam-temp --access-key-id AKIAIOSFODNN7EXAMPLE
```

## Expert

### The leaver deny policy stopped nobody

_Privileged access, Expert._

> For a hostile leaver, the team updated the prepared deny SCP within minutes. CloudTrail shows him working for another two hours.

Evidence:

```
SCP DenyRevokedIdentityCenterUsers, attached to the Prod OU:
  "Condition": { "StringEquals": { "identitystore:userId": ["sam.reid@contoso.co.uk"] } }
IAM Identity Center > Users > sam.reid: User ID 906734b20c-5f1e2d3c-4b5a-6789-0abc-def012345678
```

**Why did the deny never match?** The condition compares his Identity Center user ID, and the policy lists his username instead.

identitystore:userId holds the user's ID, not their username. Put the ID in the list (aws identitystore get-user-id finds it), and test the prepared policy on a test user long before you need it. SCPs never apply to the management account, which is one more reason nobody works there.

**Fix in the console:** AWS Organizations > Policies > Service control policies > DenyRevokedIdentityCenterUsers > Edit: replace the username with the user ID. Then delete his active sessions in IAM Identity Center.

**Fix on the command line:**

```
aws identitystore get-user-id --identity-store-id d-9067abcd12 --alternate-identifier '{"UniqueAttribute":{"AttributePath":"userName","AttributeValue":"sam.reid@contoso.co.uk"}}'
```

