# 8/24 Elite Multi-Cloud Admin Lab: sources and accuracy

Facts in the lab were checked against Microsoft, Google Cloud and AWS documentation on 11 December 2026. Clouds change often: check the current page before you rely on a detail for a client.

| Fact | Source |
|---|---|
| Azure storage account settings by wizard tab, defaults (secure transfer, key access, TLS 1.2) | [Microsoft Learn: Create a storage account](https://learn.microsoft.com/azure/storage/common/storage-account-create) |
| Remediate anonymous read access to blob data | [Microsoft Learn: Prevent anonymous read access](https://learn.microsoft.com/azure/storage/blobs/anonymous-read-access-prevent) |
| Disallow Shared Key authorization, and the built-in policy that enforces it | [Microsoft Learn: Prevent Shared Key authorization](https://learn.microsoft.com/azure/storage/common/shared-key-authorization-prevent) |
| Roles that include listkeys (Contributor, Owner, Storage Account Contributor) reach data through the account key | [Microsoft Learn: Authorize access to blob data in the portal](https://learn.microsoft.com/azure/storage/blobs/authorize-data-operations-portal) |
| Blob soft delete: Microsoft recommends at least 7 days | [Microsoft Learn: Soft delete for blobs](https://learn.microsoft.com/azure/storage/blobs/soft-delete-blob-overview) |
| User delegation SAS: 7 days at most | [Microsoft Learn: SAS expiration policy](https://learn.microsoft.com/azure/storage/common/sas-expiration-policy) |
| Tags: 50 per resource, not inherited from the resource group | [Microsoft Learn: Use tags to organise Azure resources](https://learn.microsoft.com/azure/azure-resource-manager/management/tag-resources) |
| Resource locks, and why ReadOnly blocks listing keys | [Microsoft Learn: Lock your resources](https://learn.microsoft.com/azure/azure-resource-manager/management/lock-resources) |
| Built-in Azure Policy definitions for storage | [Microsoft Learn: Azure Policy built-ins for Azure Storage](https://learn.microsoft.com/azure/storage/common/policy-reference) |
| Mandatory MFA for Azure sign-ins, including the CLI and PowerShell from October 2025 | [Microsoft Learn: Mandatory multifactor authentication for Azure](https://learn.microsoft.com/entra/identity/authentication/concept-mandatory-multifactor-authentication) |
| Leavers: disable, revoke sessions (Revoke-MgUserSignInSession), disable devices | [Microsoft Learn: Revoke user access in Microsoft Entra ID](https://learn.microsoft.com/entra/identity/users/users-revoke-access) |
| SAML signing certificates last three years; reminders 60, 30 and 7 days before | [Microsoft Learn: Manage certificates for federated single sign-on](https://learn.microsoft.com/entra/identity/enterprise-apps/tutorial-manage-certificates-for-federated-single-sign-on) |
| Entra ID with IAM Identity Center: SAML, SCIM, nested groups, single-value attributes | [AWS docs: Microsoft Entra ID and IAM Identity Center](https://docs.aws.amazon.com/singlesignon/latest/userguide/idp-microsoft-entra.html) |
| SCIM access tokens: one year, reminders from 90 days, two at a time | [AWS docs: Provision users and groups with SCIM](https://docs.aws.amazon.com/singlesignon/latest/userguide/provision-automatically.html) |
| Permission set session duration: 1 hour by default, 12 hours at most | [AWS docs: Set session duration](https://docs.aws.amazon.com/singlesignon/latest/userguide/howtosessionduration.html) |
| Federating Google Cloud with Entra ID: provisioning user, SSO profile, super admins | [Google Cloud: Federate Google Cloud with Microsoft Entra ID](https://cloud.google.com/architecture/identity/federating-gcp-with-azure-ad-configuring-provisioning-and-single-sign-on) |
| Creating buckets: defaults (US multi-region, Standard, 7-day soft delete) and gcloud flags | [Google Cloud: Create a bucket](https://cloud.google.com/storage/docs/creating-buckets) |
| Bucket naming rules | [Google Cloud: Buckets](https://cloud.google.com/storage/docs/buckets) |
| Signed URLs: 7 days at most | [Google Cloud: Signed URLs](https://cloud.google.com/storage/docs/access-control/signed-urls) |
| Restoring soft-deleted objects | [Google Cloud: Use soft-deleted objects](https://cloud.google.com/storage/docs/use-soft-deleted-objects) |
| IAM for Cloud Storage, convenience values and basic roles | [Google Cloud: IAM for Cloud Storage](https://cloud.google.com/storage/docs/access-control/iam) |
| Project ID rules: 6 to 30 characters, permanent | [Google Cloud: Create and manage projects](https://cloud.google.com/resource-manager/docs/creating-managing-projects) |
| Labels: 64 per resource, lowercase keys | [Google Cloud: Labels overview](https://cloud.google.com/resource-manager/docs/labels-overview) |
| Project liens block deletion | [Google Cloud: Protect projects with liens](https://cloud.google.com/resource-manager/docs/project-liens) |
| Resource location constraint and value groups | [Google Cloud: Restrict resource locations](https://cloud.google.com/resource-manager/docs/organization-policy/defining-locations) |
| Secure-by-default organisation policies | [Google Cloud: Secure by default organisations](https://cloud.google.com/resource-manager/docs/secure-by-default-organizations) |
| S3: Block Public Access on and ACLs off for new buckets since April 2023 | [AWS News Blog: Amazon S3 security changes](https://aws.amazon.com/blogs/aws/heads-up-amazon-s3-security-changes-are-coming-in-april-of-2023/) |
| Object Ownership: Bucket owner enforced is the default | [AWS docs: Setting Object Ownership](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-ownership-new-bucket.html) |
| Presigned URLs: up to 7 days, and they end with the credentials | [AWS docs: Presigned URLs](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html) |
| S3 bucket naming rules | [AWS docs: General purpose bucket naming rules](https://docs.aws.amazon.com/AmazonS3/latest/userguide/bucketnamingrules.html) |
| SCPs never grant permissions and do not affect the management account | [AWS docs: Service control policies](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html) |
| Resource control policies (RCPs) | [AWS docs: Resource control policies](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_rcps.html) |
| Centralised root access: no root credentials in member accounts | [AWS docs: Centralize root access for member accounts](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_root-enable-root-access.html) |
| AmazonS3ReadOnlyAccess allows s3:Get*, so it reads object data | [AWS managed policy reference: AmazonS3ReadOnlyAccess](https://docs.aws.amazon.com/aws-managed-policy/latest/reference/AmazonS3ReadOnlyAccess.html) |

The consoles, the access checker and the terminal in the lab are simulations built from these sources. They show real setting names and real command syntax, but they do not cover every option, and nothing in the lab connects to a cloud or a tenant.
