// ---- data.js ----
// Countries, clouds, naming rules and sources. Facts checked against Microsoft, Google Cloud and AWS documentation in December 2026.
const META = { checked: '12 December 2026' };
const COUNTRIES = {
  uk: { key: 'uk', label: 'United Kingdom', short: 'uk', cur: 'GBP', sym: '£', where: 'London', city2: 'Manchester', dom: 'contoso.co.uk', usage: 'GB', usageName: 'United Kingdom',
    azr: 'uksouth', azrN: 'UK South', azr2: 'ukwest', azr2N: 'UK West', gcr: 'europe-west2', gcrN: 'London', gcz: 'europe-west2-a', awr: 'eu-west-2', awrN: 'Europe (London)',
    gcpvg: 'in:europe-west2-locations', home: 'the UK', law: 'UK GDPR', ip: '203.0.113.0/24', pre: 'LDN', cc: 'FIN01' },
  us: { key: 'us', label: 'United States', short: 'us', cur: 'USD', sym: '$', where: 'New York', city2: 'Chicago', dom: 'contoso.com', usage: 'US', usageName: 'United States',
    azr: 'eastus', azrN: 'East US', azr2: 'westus', azr2N: 'West US', gcr: 'us-east1', gcrN: 'South Carolina', gcz: 'us-east1-b', awr: 'us-east-1', awrN: 'US East (N. Virginia)',
    gcpvg: 'in:us-locations', home: 'the US', law: 'state privacy laws', ip: '198.51.100.0/24', pre: 'NYC', cc: 'FIN01' }
};
const CLOUDS = {
  az: { k: 'az', name: 'Azure', long: 'Microsoft Azure', cli: 'az', portal: 'Azure portal' },
  gcp: { k: 'gcp', name: 'Google Cloud', long: 'Google Cloud', cli: 'gcloud', portal: 'Google Cloud console' },
  aws: { k: 'aws', name: 'AWS', long: 'Amazon Web Services', cli: 'aws', portal: 'AWS Management Console' },
  entra: { k: 'entra', name: 'Entra ID', long: 'Microsoft Entra ID', cli: 'Microsoft Graph PowerShell', portal: 'Microsoft Entra admin center' }
};
const CLOUD_ORDER = ['az', 'gcp', 'aws'];
const cloudChip = (k, txt) => `<span class="cchip ${k}">${txt || CLOUDS[k].name}</span>`;

// ---------- Naming rules: [ok, reason] ----------
const isIp = n => /^\d{1,3}(\.\d{1,3}){3}$/.test(n);
const NAME_RULES = {
  azStorage: n => !n ? [false, 'A name is required'] : !/^[a-z0-9]+$/.test(n) ? [false, 'Only lowercase letters and numbers: no hyphens, dots or capitals'] : n.length < 3 || n.length > 24 ? [false, '3 to 24 characters (this one has ' + n.length + ')'] : [true, 'Valid. It must also be unique across all of Azure'],
  azRg: n => !n ? [false, 'A name is required'] : n.length > 90 ? [false, 'Up to 90 characters'] : !/^[\w.()-]+$/.test(n) ? [false, 'Letters, numbers, underscores, hyphens, periods and brackets only'] : /\.$/.test(n) ? [false, 'Cannot end with a period'] : [true, 'Valid. Unique within the subscription'],
  gcpProject: n => !n ? [false, 'A project ID is required'] : n.length < 6 || n.length > 30 ? [false, '6 to 30 characters (this one has ' + n.length + ')'] : !/^[a-z]/.test(n) ? [false, 'Must start with a lowercase letter'] : !/^[a-z0-9-]+$/.test(n) ? [false, 'Lowercase letters, numbers and hyphens only'] : /-$/.test(n) ? [false, 'Cannot end with a hyphen'] : /google|ssl|null|undefined/.test(n) ? [false, 'Contains a restricted word such as google or ssl'] : [true, 'Valid. Permanent once created, and never reusable, even after deletion'],
  gcsBucket: n => !n ? [false, 'A name is required'] : n.length < 3 || n.length > 63 ? [false, '3 to 63 characters (this one has ' + n.length + ')'] : !/^[a-z0-9._-]+$/.test(n) ? [false, 'Lowercase letters, numbers, hyphens, underscores and dots only'] : !/^[a-z0-9].*[a-z0-9]$/.test(n) ? [false, 'Must start and end with a letter or number'] : /google|g00gle/.test(n) || /^goog/.test(n) ? [false, 'Cannot contain google or start with goog'] : isIp(n) ? [false, 'Cannot look like an IP address'] : [true, 'Valid. Globally unique and public, so keep secrets out of it'],
  s3Bucket: n => !n ? [false, 'A name is required'] : n.length < 3 || n.length > 63 ? [false, '3 to 63 characters (this one has ' + n.length + ')'] : !/^[a-z0-9.-]+$/.test(n) ? [false, 'Lowercase letters, numbers, dots and hyphens only: no underscores or capitals'] : !/^[a-z0-9].*[a-z0-9]$/.test(n) ? [false, 'Must start and end with a letter or number'] : /\.\./.test(n) ? [false, 'No two dots next to each other'] : isIp(n) ? [false, 'Cannot look like an IP address'] : /^(xn--|sthree-|amzn-s3-demo-)/.test(n) ? [false, 'Cannot start with xn--, sthree- or amzn-s3-demo-: AWS reserves them'] : /(-s3alias|--ol-s3|\.mrap|--x-s3|--table-s3)$/.test(n) ? [false, 'Cannot end with -s3alias, --ol-s3, .mrap, --x-s3 or --table-s3: AWS reserves them for access points, directory buckets and S3 Tables'] : /-an$/.test(n) ? [false, 'A name ending in -an is only for the account regional namespace (name-accountid-region-an), created with a special header'] : [true, 'Valid. Globally unique across AWS, so many teams add the account ID'],
  label: n => !n ? [false, 'A key is required'] : !/^[a-z]/.test(n) ? [false, 'Keys start with a lowercase letter'] : !/^[a-z0-9_-]+$/.test(n) ? [false, 'Lowercase letters, numbers, underscores and hyphens only'] : n.length > 63 ? [false, 'Up to 63 characters'] : [true, 'Valid label key']
};

// ---------- Sources ----------
const SOURCES = [
  ['Azure storage account settings by wizard tab, defaults (secure transfer, key access, TLS 1.2)', 'Microsoft Learn: Create a storage account', 'https://learn.microsoft.com/azure/storage/common/storage-account-create'],
  ['Remediate anonymous read access to blob data', 'Microsoft Learn: Prevent anonymous read access', 'https://learn.microsoft.com/azure/storage/blobs/anonymous-read-access-prevent'],
  ['Disallow Shared Key authorization, and the built-in policy that enforces it', 'Microsoft Learn: Prevent Shared Key authorization', 'https://learn.microsoft.com/azure/storage/common/shared-key-authorization-prevent'],
  ['Roles that include listkeys (Contributor, Owner, Storage Account Contributor) reach data through the account key', 'Microsoft Learn: Authorize access to blob data in the portal', 'https://learn.microsoft.com/azure/storage/blobs/authorize-data-operations-portal'],
  ['Blob soft delete: Microsoft recommends at least 7 days', 'Microsoft Learn: Soft delete for blobs', 'https://learn.microsoft.com/azure/storage/blobs/soft-delete-blob-overview'],
  ['User delegation SAS: 7 days at most', 'Microsoft Learn: SAS expiration policy', 'https://learn.microsoft.com/azure/storage/common/sas-expiration-policy'],
  ['Tags: 50 per resource, not inherited from the resource group', 'Microsoft Learn: Use tags to organise Azure resources', 'https://learn.microsoft.com/azure/azure-resource-manager/management/tag-resources'],
  ['Resource locks, and why ReadOnly blocks listing keys', 'Microsoft Learn: Lock your resources', 'https://learn.microsoft.com/azure/azure-resource-manager/management/lock-resources'],
  ['Built-in Azure Policy definitions for storage', 'Microsoft Learn: Azure Policy built-ins for Azure Storage', 'https://learn.microsoft.com/azure/storage/common/policy-reference'],
  ['Mandatory MFA for Azure sign-ins, including the CLI and PowerShell from October 2025', 'Microsoft Learn: Mandatory multifactor authentication for Azure', 'https://learn.microsoft.com/entra/identity/authentication/concept-mandatory-multifactor-authentication'],
  ['Leavers: disable, revoke sessions (Revoke-MgUserSignInSession), disable devices', 'Microsoft Learn: Revoke user access in Microsoft Entra ID', 'https://learn.microsoft.com/entra/identity/users/users-revoke-access'],
  ['SAML signing certificates last three years; reminders 60, 30 and 7 days before', 'Microsoft Learn: Manage certificates for federated single sign-on', 'https://learn.microsoft.com/entra/identity/enterprise-apps/tutorial-manage-certificates-for-federated-single-sign-on'],
  ['Entra ID with IAM Identity Center: SAML, SCIM, nested groups, single-value attributes', 'AWS docs: Microsoft Entra ID and IAM Identity Center', 'https://docs.aws.amazon.com/singlesignon/latest/userguide/idp-microsoft-entra.html'],
  ['SCIM access tokens: one year, reminders from 90 days, two at a time', 'AWS docs: Provision users and groups with SCIM', 'https://docs.aws.amazon.com/singlesignon/latest/userguide/provision-automatically.html'],
  ['Permission set session duration: 1 hour by default, 12 hours at most', 'AWS docs: Set session duration', 'https://docs.aws.amazon.com/singlesignon/latest/userguide/howtosessionduration.html'],
  ['Federating Google Cloud with Entra ID: provisioning user, SSO profile, super admins', 'Google Cloud: Federate Google Cloud with Microsoft Entra ID', 'https://cloud.google.com/architecture/identity/federating-gcp-with-azure-ad-configuring-provisioning-and-single-sign-on'],
  ['Creating buckets: defaults (US multi-region, Standard, 7-day soft delete) and gcloud flags', 'Google Cloud: Create a bucket', 'https://cloud.google.com/storage/docs/creating-buckets'],
  ['Bucket naming rules', 'Google Cloud: Buckets', 'https://cloud.google.com/storage/docs/buckets'],
  ['Signed URLs: 7 days at most', 'Google Cloud: Signed URLs', 'https://cloud.google.com/storage/docs/access-control/signed-urls'],
  ['Restoring soft-deleted objects', 'Google Cloud: Use soft-deleted objects', 'https://cloud.google.com/storage/docs/use-soft-deleted-objects'],
  ['IAM for Cloud Storage, convenience values and basic roles', 'Google Cloud: IAM for Cloud Storage', 'https://cloud.google.com/storage/docs/access-control/iam'],
  ['Project ID rules: 6 to 30 characters, permanent', 'Google Cloud: Create and manage projects', 'https://cloud.google.com/resource-manager/docs/creating-managing-projects'],
  ['Labels: 64 per resource, lowercase keys', 'Google Cloud: Labels overview', 'https://cloud.google.com/resource-manager/docs/labels-overview'],
  ['Project liens block deletion', 'Google Cloud: Protect projects with liens', 'https://cloud.google.com/resource-manager/docs/project-liens'],
  ['Resource location constraint and value groups', 'Google Cloud: Restrict resource locations', 'https://cloud.google.com/resource-manager/docs/organization-policy/defining-locations'],
  ['Secure-by-default organisation policies', 'Google Cloud: Secure by default organisations', 'https://cloud.google.com/resource-manager/docs/secure-by-default-organizations'],
  ['S3: Block Public Access on and ACLs off for new buckets since April 2023', 'AWS News Blog: Amazon S3 security changes', 'https://aws.amazon.com/blogs/aws/heads-up-amazon-s3-security-changes-are-coming-in-april-of-2023/'],
  ['Object Ownership: Bucket owner enforced is the default', 'AWS docs: Setting Object Ownership', 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-ownership-new-bucket.html'],
  ['Presigned URLs: up to 7 days, and they end with the credentials', 'AWS docs: Presigned URLs', 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html'],
  ['S3 bucket naming rules', 'AWS docs: General purpose bucket naming rules', 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/bucketnamingrules.html'],
  ['SCPs never grant permissions and do not affect the management account', 'AWS docs: Service control policies', 'https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html'],
  ['Resource control policies (RCPs)', 'AWS docs: Resource control policies', 'https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_rcps.html'],
  ['Centralised root access: no root credentials in member accounts', 'AWS docs: Centralize root access for member accounts', 'https://docs.aws.amazon.com/IAM/latest/UserGuide/id_root-enable-root-access.html'],
  ['AmazonS3ReadOnlyAccess allows s3:Get*, so it reads object data', 'AWS managed policy reference: AmazonS3ReadOnlyAccess', 'https://docs.aws.amazon.com/aws-managed-policy/latest/reference/AmazonS3ReadOnlyAccess.html'],
  ['Key Vault: Azure RBAC is the default for new vaults from API version 2026-02-01', 'Microsoft Learn: Prepare for Key Vault API version 2026-02-01', 'https://learn.microsoft.com/azure/key-vault/general/access-control-default'],
  ['Key Vault soft delete: 7 to 90 days, set at creation; purge protection off by default and permanent once on', 'Microsoft Learn: Azure Key Vault soft-delete overview', 'https://learn.microsoft.com/azure/key-vault/key-vault-ovw-soft-delete'],
  ['New virtual networks get private subnets by default (API versions released after 31 March 2026)', 'Microsoft Learn: Default outbound access in Azure', 'https://learn.microsoft.com/azure/virtual-network/ip-services/default-outbound-access'],
  ['AzureBastionSubnet: that exact name, /26 or larger', 'Microsoft Learn: About Bastion configuration settings', 'https://learn.microsoft.com/azure/bastion/configuration-settings'],
  ['Trusted launch VMs and the Enhanced backup policy (Standard only through recent CLI, PowerShell and REST versions)', 'Microsoft Learn: Back up an Azure VM using Enhanced policy', 'https://learn.microsoft.com/azure/backup/backup-azure-vms-enhanced-policy'],
  ['Single-VM SLA of 99.9%: Premium SSD OS disk; Premium SSD, Premium SSD v2 or Ultra Disk data disks', 'Microsoft Learn: High availability with Azure VMs and managed disks', 'https://learn.microsoft.com/azure/virtual-machines/disks-high-availability'],
  ['IAP TCP forwarding: allow 35.235.240.0/20 and grant IAP-secured Tunnel User', 'Google Cloud: Use IAP for TCP forwarding', 'https://cloud.google.com/iap/docs/using-tcp-forwarding'],
  ['Shielded VM: vTPM and integrity monitoring on by default, Secure Boot off', 'Google Cloud: Modify Shielded VM options', 'https://cloud.google.com/compute/docs/instances/modifying-shielded-vm'],
  ['Secret Manager roles: Secret Accessor reads values; Owner can too, Editor and Viewer cannot', 'Google Cloud: Secret Manager access control with IAM', 'https://cloud.google.com/secret-manager/docs/access-control'],
  ['Secret Manager rotation schedules only send SECRET_ROTATE to Pub/Sub', 'Google Cloud: Create rotation schedules in Secret Manager', 'https://cloud.google.com/secret-manager/docs/secret-rotation'],
  ['Data Access audit logs are off by default, except for BigQuery', 'Google Cloud: Enable Data Access audit logs', 'https://cloud.google.com/logging/docs/audit/configure-data-access'],
  ['Session Manager: AmazonSSMManagedInstanceCore and HTTPS to the ssm, ssmmessages and ec2messages endpoints', 'AWS docs: Session Manager prerequisites', 'https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager-prerequisites.html'],
  ['IMDSv2 can be required by default for each Region at account level', 'AWS docs: Configure instance metadata options for new instances', 'https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-IMDS-new-instances.html'],
  ['EBS encryption by default is a per-Region setting and only affects new volumes', 'AWS docs: Enable Amazon EBS encryption by default', 'https://docs.aws.amazon.com/ebs/latest/userguide/encryption-by-default.html'],
  ['Secrets Manager recovery window: 7 to 30 days, 30 by default', 'AWS API reference: DeleteSecret', 'https://docs.aws.amazon.com/secretsmanager/latest/apireference/API_DeleteSecret.html'],
  ['Gateway endpoints for S3 have no additional charge', 'AWS docs: Gateway endpoints for Amazon S3', 'https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-s3.html'],
  ['S3 Bucket Keys cut SSE-KMS request costs by up to 99%', 'AWS docs: Reducing the cost of SSE-KMS with S3 Bucket Keys', 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/bucket-key.html']
];
