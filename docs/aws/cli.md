# 8/24 Elite Cloud Admin Lab: AWS command line

Names follow the UK version of the lab (Europe (London), eu-west-2, contoso.co.uk). Switch the lab to the US for us-east-1 names.

14 tasks with aws, from your first command to expert. In the lab each one is checked like a reviewer would: right command, right flags, safe values. Try them there before reading the answers. [Back to the AWS track](README.md).

## Basic

### Sign in through IAM Identity Center

Your IAM Identity Center profile finance-prod is set up (with aws configure sso). Sign in with it.

```
aws sso login --profile finance-prod
```

> No access keys on your laptop: the CLI caches short-lived credentials that expire with the permission set's session.

### Check who you are

Before changing anything, confirm which account and role the finance-prod profile gives you.

```
aws sts get-caller-identity --profile finance-prod
```

> Make it a habit before every change. The ARN shows the permission set as an AWSReservedSSO_ role.

### Lock out public access

Make sure all four Block Public Access settings are on for contoso-fin-archive-111122223333-eu-west-2.

```
aws s3api put-public-access-block --bucket contoso-fin-archive-111122223333-eu-west-2 --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
```

> aws s3control put-public-access-block --account-id 111122223333 does the same for the whole account.

### Keep every version

Turn on versioning for contoso-fin-archive-111122223333-eu-west-2.

```
aws s3api put-bucket-versioning --bucket contoso-fin-archive-111122223333-eu-west-2 --versioning-configuration Status=Enabled
```

> Once enabled, versioning can only be suspended, never turned off. Add a lifecycle rule for noncurrent versions.

### Encrypt every new EBS volume

Turn on EBS encryption by default for this account in eu-west-2.

```
aws ec2 enable-ebs-encryption-by-default --region eu-west-2
```

> Check it with aws ec2 get-ebs-encryption-by-default --region eu-west-2. It is free, and existing volumes stay as they are.

## Intermediate

### Create the bucket in the right region

Create the bucket contoso-fin-archive-111122223333-eu-west-2 in eu-west-2.

```
aws s3api create-bucket --bucket contoso-fin-archive-111122223333-eu-west-2 --region eu-west-2 --create-bucket-configuration LocationConstraint=eu-west-2
```

> New buckets already have Block Public Access on and ACLs disabled, and encrypt every upload with SSE-S3.

### Tag the bucket for Finance

Tag the bucket env=prod, owner=finance and costcentre=FIN01.

```
aws s3api put-bucket-tagging --bucket contoso-fin-archive-111122223333-eu-west-2 --tagging 'TagSet=[{Key=env,Value=prod},{Key=owner,Value=finance},{Key=costcentre,Value=FIN01}]'
```

> Activate costcentre as a cost allocation tag in the Billing console, or it will not appear in Cost Explorer.

### Require IMDSv2 on a running instance

Instance i-0abc123def4567890 still accepts IMDSv1. Require IMDSv2 on it, without stopping it.

```
aws ec2 modify-instance-metadata-options --instance-id i-0abc123def4567890 --http-tokens required --http-endpoint enabled
```

> Set the account default too: aws ec2 modify-instance-metadata-defaults --http-tokens required --region eu-west-2. Check the MetadataNoToken metric first, so nothing still depends on IMDSv1.

### Store a secret with your own KMS key

Store the database credentials in db.json as the secret prod/finance/db, encrypted with the KMS key alias/finance-prod and tagged CostCentre=FIN01.

```
aws secretsmanager create-secret --name prod/finance/db --kms-key-id alias/finance-prod --secret-string file://db.json --tags Key=CostCentre,Value=FIN01
```

> Delete db.json afterwards. Apps read the secret at runtime with GetSecretValue, so rotation never needs a redeploy.

## Advanced

### Encrypt with your own KMS key

Make SSE-KMS with the customer managed key alias/finance-archive the default for the bucket, with S3 Bucket Keys on to cut KMS costs.

```
aws s3api put-bucket-encryption --bucket contoso-fin-archive-111122223333-eu-west-2 --server-side-encryption-configuration '{"Rules":[{"ApplyServerSideEncryptionByDefault":{"SSEAlgorithm":"aws:kms","KMSMasterKeyID":"alias/finance-archive"},"BucketKeyEnabled":true}]}'
```

> This sets the default for new uploads. Existing objects keep their old encryption until they are copied over themselves.

### Share one file for three days

An auditor needs contracts/contract-0142.pdf from the bucket for three days. Create a presigned URL.

```
aws s3 presign s3://contoso-fin-archive-111122223333-eu-west-2/contracts/contract-0142.pdf --expires-in 259200
```

> A presigned URL stops working when the credentials that signed it expire. Signed with your SSO session, it dies when the session does, whatever --expires-in says.

### Find who deleted a bucket

A bucket vanished from the account yesterday. Look up the DeleteBucket events in CloudTrail for eu-west-2.

```
aws cloudtrail lookup-events --lookup-attributes AttributeKey=EventName,AttributeValue=DeleteBucket --region eu-west-2
```

> DeleteBucket is a management event, always recorded. Deleting objects is a data event, only recorded if you turned data events on.

## Expert

### List everything a leaver can still open

From the management account, list every AWS account and permission set assigned to Sam Reid directly. The instance ARN is arn:aws:sso:::instance/ssoins-7223abcd12345678 and his user ID is 906734b20c-5f1e2d3c-4b5a-6789-0abc-def012345678.

```
aws sso-admin list-account-assignments-for-principal --instance-arn arn:aws:sso:::instance/ssoins-7223abcd12345678 --principal-id 906734b20c-5f1e2d3c-4b5a-6789-0abc-def012345678 --principal-type USER
```

> This shows what was assigned to him directly. Run it with --principal-type GROUP for each of his groups too, then take him out of them.

### Remove the standing admin assignment

TEAM works, so remove the permanent AdministratorAccess assignment of the AWS-Platform-Admins group (ID 9067abcd12-1a2b3c4d-5e6f-7a8b-9c0d-1e2f3a4b5c6d) on the account 111122223333. Instance: arn:aws:sso:::instance/ssoins-7223abcd12345678. Permission set: arn:aws:sso:::permissionSet/ssoins-7223abcd12345678/ps-1a2b3c4d5e6f7a8b.

```
aws sso-admin delete-account-assignment --instance-arn arn:aws:sso:::instance/ssoins-7223abcd12345678 --target-id 111122223333 --target-type AWS_ACCOUNT --permission-set-arn arn:aws:sso:::permissionSet/ssoins-7223abcd12345678/ps-1a2b3c4d5e6f7a8b --principal-type GROUP --principal-id 9067abcd12-1a2b3c4d-5e6f-7a8b-9c0d-1e2f3a4b5c6d
```

> It runs in the background: check it with describe-account-assignment-deletion-status and the RequestId it returns. Test a TEAM request first, so you are never left without a way in.

## Cheat sheet

**Set up Identity Center sign-in once**

```
aws configure sso
```

**Sign in**

```
aws sso login --profile <name>
```

**Who am I?**

```
aws sts get-caller-identity --profile <name>
```

**Help**

```
aws s3api create-bucket help
```

**Query and format**

```
aws s3api list-buckets --query "Buckets[].Name" --output table
```

**Who can reach what**

```
aws ec2 describe-security-groups --group-ids <sg>
```

**What does someone have?**

```
aws sso-admin list-account-assignments-for-principal --instance-arn <arn> --principal-id <id> --principal-type USER
```

## Before you run it for real

- Check where you are first: aws sts get-caller-identity.
- Sign in with aws sso login, and give automation an IAM role, never access keys.
- AWS CloudShell has the CLI installed and signed in as you.
