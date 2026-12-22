# 8/24 Elite Cloud Admin Lab: AWS sources and accuracy

Facts in the AWS track were checked against the provider's documentation on 13 December 2026, and the handbook's limits, retirements and recent changes on 22 December 2026. Clouds change often: check the current page before you rely on a detail for a client.

| Fact | Source |
|---|---|
| Permission set session duration: 1 hour by default, 12 hours at most | [AWS docs: Set session duration](https://docs.aws.amazon.com/singlesignon/latest/userguide/howtosessionduration.html) |
| S3: Block Public Access on and ACLs off for new buckets since April 2023 | [AWS News Blog: Amazon S3 security changes](https://aws.amazon.com/blogs/aws/heads-up-amazon-s3-security-changes-are-coming-in-april-of-2023/) |
| Object Ownership: Bucket owner enforced is the default | [AWS docs: Setting Object Ownership](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-ownership-new-bucket.html) |
| Presigned URLs: up to 7 days, and they end with the credentials | [AWS docs: Presigned URLs](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html) |
| S3 bucket naming rules | [AWS docs: General purpose bucket naming rules](https://docs.aws.amazon.com/AmazonS3/latest/userguide/bucketnamingrules.html) |
| SCPs never grant permissions and do not affect the management account | [AWS docs: Service control policies](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html) |
| Resource control policies (RCPs) | [AWS docs: Resource control policies](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_rcps.html) |
| Centralised root access: no root credentials in member accounts | [AWS docs: Centralize root access for member accounts](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_root-enable-root-access.html) |
| AmazonS3ReadOnlyAccess allows s3:Get*, so it reads object data | [AWS managed policy reference: AmazonS3ReadOnlyAccess](https://docs.aws.amazon.com/aws-managed-policy/latest/reference/AmazonS3ReadOnlyAccess.html) |
| Session Manager: AmazonSSMManagedInstanceCore and HTTPS to the ssm, ssmmessages and ec2messages endpoints | [AWS docs: Session Manager prerequisites](https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager-prerequisites.html) |
| IMDSv2 can be required by default for each Region at account level | [AWS docs: Configure instance metadata options for new instances](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-IMDS-new-instances.html) |
| EBS encryption by default is a per-Region setting and only affects new volumes | [AWS docs: Enable Amazon EBS encryption by default](https://docs.aws.amazon.com/ebs/latest/userguide/encryption-by-default.html) |
| Secrets Manager recovery window: 7 to 30 days, 30 by default | [AWS API reference: DeleteSecret](https://docs.aws.amazon.com/secretsmanager/latest/apireference/API_DeleteSecret.html) |
| Gateway endpoints for S3 have no additional charge | [AWS docs: Gateway endpoints for Amazon S3](https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-s3.html) |
| S3 Bucket Keys cut SSE-KMS request costs by up to 99% | [AWS docs: Reducing the cost of SSE-KMS with S3 Bucket Keys](https://docs.aws.amazon.com/AmazonS3/latest/userguide/bucket-key.html) |
| Adding Identity Center users: an email invitation, valid for 7 days, or a one-time password | [AWS docs: Add users to your Identity Center directory](https://docs.aws.amazon.com/singlesignon/latest/userguide/addusers.html) |
| Identity Center MFA: every sign-in, context-aware or disabled, and what to do when a user has no device | [AWS docs: Prompt users for MFA](https://docs.aws.amazon.com/singlesignon/latest/userguide/mfa-getting-started.html) |
| IAM Identity Center has no built-in just-in-time access: it integrates with validated partner solutions | [AWS docs: Temporary elevated access for AWS accounts](https://docs.aws.amazon.com/singlesignon/latest/userguide/temporary-elevated-access.html) |
| TEAM eligibility and approver policies: groups, accounts, permission sets, 1 to 8,000 hours, approval | [TEAM documentation: Eligibility and approver policies](https://aws-samples.github.io/iam-identity-center-team/docs/overview/policies.html) |
| Ending active sessions and setting the access portal session duration in IAM Identity Center | [AWS Security Blog: Define a custom session duration and terminate active sessions](https://aws.amazon.com/blogs/security/define-a-custom-session-duration-and-terminate-active-sessions-in-iam-identity-center/) |
| list-account-assignments-for-principal runs from the management account | [AWS CLI reference: list-account-assignments-for-principal](https://docs.aws.amazon.com/cli/latest/reference/sso-admin/list-account-assignments-for-principal.html) |
| SCPs: 10 per root, OU or account, and 10,240 characters, since May 2026 | [AWS What's New: higher quotas for service control policies](https://aws.amazon.com/about-aws/whats-new/2026/05/aws-organizations-increased-scp-quotas/) |
| OUs nest five levels under the root | [AWS docs: Quotas for AWS Organizations](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_reference_limits.html) |
| S3: 10,000 general purpose buckets per account by default, up to 1 million | [AWS docs: General purpose bucket quotas](https://docs.aws.amazon.com/AmazonS3/latest/userguide/BucketRestrictions.html) |
| MFA enforced for root users of every account type since June 2025 | [AWS What's New: MFA for root users across all account types](https://aws.amazon.com/about-aws/whats-new/2025/06/aws-iam-mfa-root-users-across-all-account-types) |
| Security groups: 60 inbound and 60 outbound rules, 5 per network interface | [AWS docs: Amazon VPC quotas](https://docs.aws.amazon.com/vpc/latest/userguide/amazon-vpc-limits.html) |

The consoles, the access checker and the terminal in the lab are simulations built from these sources. They show real setting names and real command syntax, but they do not cover every option, and nothing in the lab connects to a cloud.

[Back to the AWS track](README.md).
