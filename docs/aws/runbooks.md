# 8/24 Elite Cloud Admin Lab: AWS day-to-day runbooks

Set for the United Kingdom (Europe (London)). Replace the example names with your own.

## 1. A new starter needs read access to the Finance archive

_Daily: the most common request._

### In the AWS Management Console

1. IAM Identity Center > Groups > AWS-Finance-Readers > Add users: the new starter.
2. IAM Identity Center > AWS accounts > finance-archive-prod: confirm AWS-Finance-Readers has its permission set.
3. They sign in at the AWS access portal, https://d-9067abcd12.awsapps.com/start.

### On the command line

```
aws identitystore create-group-membership --identity-store-id d-9067abcd12 --group-id <group-id> --member-id UserId=<user-id>
```

## 2. A leaver: remove all their access today

_Whenever HR says so, the same day._

### In the AWS Management Console

1. IAM Identity Center > Users > the leaver > Disable user access.
2. Add their Identity Center user ID to the deny policy you prepared in advance (usually an SCP), so a role session they already hold stops working.
3. The user > Active sessions > delete the session.
4. Delete any IAM users or access keys they created (IAM > Users).

### On the command line

```
aws identitystore get-user-id --identity-store-id d-9067abcd12 --alternate-identifier '{"UniqueAttribute":{"AttributePath":"userName","AttributeValue":"sam.reid@contoso.co.uk"}}'
aws iam list-access-keys --user-name <iam-user>
```

## 3. Storage was made public: find it and fix it

_The moment an alert or scan flags it._

### In the AWS Management Console

1. S3 > Buckets: the Access column flags public buckets. IAM Access Analyzer for S3 lists buckets shared publicly or with other accounts.
2. The bucket > Permissions: remove the public statement from the bucket policy and turn on all four Block Public Access settings.
3. Turn on Block Public Access for the whole account.

### On the command line

```
aws s3api get-bucket-policy-status --bucket <bucket>
aws s3api put-public-access-block --bucket <bucket> --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
```

## 4. Restore a deleted file

_Weekly, and always urgent._

### In the AWS Management Console

1. S3 > the bucket > Objects > turn on Show versions.
2. A deleted file has a delete marker on top: select the delete marker and delete it, and the previous version becomes current again.

### On the command line

```
aws s3api list-object-versions --bucket <bucket> --prefix contracts/contract-0142.pdf
aws s3api delete-object --bucket <bucket> --key contracts/contract-0142.pdf --version-id <delete-marker-version-id>
```

## 5. Share one file with an auditor for three days

_Instead of ever making storage public._

### In the AWS Management Console

1. S3 > the object > Object actions > Share with a presigned URL: the console allows up to 12 hours.
2. For three days use the CLI, with credentials that last that long: a URL signed with an SSO session dies when the session does.

### On the command line

```
aws s3 presign s3://contoso-fin-archive-111122223333-eu-west-2/contracts/contract-0142.pdf --expires-in 259200
```

## 6. Quarterly access review: who has admin?

_Every quarter, and before any audit._

### In the AWS Management Console

1. IAM Identity Center > AWS accounts > each account: who holds AdministratorAccess?
2. IAM Access Analyzer unused access findings show permissions nobody uses.
3. IAM > Credential report: every IAM user and the age of their keys.

### On the command line

```
aws sso-admin list-account-assignments --instance-arn <instance-arn> --account-id 111122223333 --permission-set-arn <admin-permission-set-arn>
aws iam generate-credential-report
```

## 7. Create a new environment for a project

_Each new project or team._

### In the AWS Management Console

1. Organizations > Add an AWS account (or Control Tower Account Factory): name, team mailbox, the right OU.
2. Tags, then IAM Identity Center: give the team's group a permission set on the new account.
3. Billing > Budgets.

### On the command line

```
aws organizations create-account --email aws-payroll-dev@contoso.co.uk --account-name payroll-dev --tags Key=costcentre,Value=PAY01
aws organizations move-account --account-id <new-account-id> --source-parent-id <root-id> --destination-parent-id <ou-id>
```

## 8. A budget alert fired: what is costing money?

_As soon as the alert lands._

### In the AWS Management Console

1. Cost Explorer: daily, grouped by service, then usage type; filter on the costcentre tag.
2. Cost Anomaly Detection shows what changed and when.

### On the command line

```
aws ce get-cost-and-usage --time-period Start=2026-12-01,End=2026-12-11 --granularity DAILY --metrics UnblendedCost --group-by Type=DIMENSION,Key=SERVICE
```

## 9. Elevate for a change: admin rights just in time

_Before any change that needs admin rights, and no earlier than you need them._

### In the AWS Management Console

1. Open TEAM from the AWS access portal > Create request.
2. Pick the account and permission set, a start time and duration, the ticket number and your reason, then submit. The approvers get an email.
3. Once it is approved, open the account from the access portal as usual. TEAM removes the assignment when the window ends.

### On the command line

```
# TEAM requests are made in its web app. Once approved, sign in as usual and check the role:
aws sso login --profile finance-prod-ops
aws sts get-caller-identity --profile finance-prod-ops
```

## 10. Who deleted it? Find it in the audit log

_After any unexplained change or outage._

### In the AWS Management Console

1. CloudTrail > Event history: event name DeleteBucket (the last 90 days of management events).
2. Object deletes are data events: they are recorded only if a trail logs S3 data events.

### On the command line

```
aws cloudtrail lookup-events --lookup-attributes AttributeKey=EventName,AttributeValue=DeleteBucket --region eu-west-2
```

## The admin rhythm

**Every day**

- Work the request queue with the runbooks.
- Check GuardDuty findings and Security Hub.
- Look at yesterday's elevation requests: any you cannot explain?

**Every week**

- Public buckets and open security groups: anything new?
- Cost Explorer by cost centre tag, and Cost Anomaly Detection: any jumps?
- IAM users and access keys that should not exist.

**Every month**

- Patch Manager compliance, and AMIs for anything you build.
- A restore test: one object version from S3, one volume from AWS Backup.
- Secrets and certificates expiring in the next 90 days.

**Every quarter**

- Access review: AdministratorAccess assignments, TEAM eligibility and outside access from Access Analyzer.
- Break-glass and root access test.
- Service control policies: anything still allowed that should not be?

[Back to the AWS track](README.md).
