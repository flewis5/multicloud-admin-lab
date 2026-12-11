# 8/24 Elite Multi-Cloud Admin Lab: one idea, three names

The same jobs in Azure, Google Cloud and AWS. The ideas line up; the details do not always.

| The idea | Azure | Google Cloud | AWS | In plain words |
|---|---|---|---|---|
| **Top of the hierarchy** | Microsoft Entra tenant and root management group | Organisation | AWS Organizations (management account and root) | Where company-wide rules start |
| **Grouping for policy** | Management groups | Folders | Organisational units (OUs) | Floors of the building |
| **Billing and isolation boundary** | Subscription | Project | Account | An office with its own meter |
| **Grouping resources** | Resource group | The project (plus labels) | Tags and tag-based resource groups | A box for things that live and die together |
| **People directory** | Microsoft Entra ID | Cloud Identity or Google Workspace | IAM Identity Center (often federated) | Who your people are |
| **Identity for workloads** | Managed identity | Service account (attached) | IAM role (instance profile, execution role) | A badge for a robot, with no password |
| **Granting access** | Role assignment: principal, role, scope | Allow policy binding: member, role, resource | Identity and resource policies; permission sets | Who, what, where |
| **Full control** | Owner | Owner (basic role) | AdministratorAccess | The master key |
| **Read-only** | Reader | Viewer (basic role) | ReadOnlyAccess or ViewOnlyAccess | Look, do not touch |
| **Read files only** | Storage Blob Data Reader | Storage Object Viewer | A policy allowing s3:GetObject on the bucket | Open the filing cabinet, nothing else |
| **Guardrails** | Azure Policy | Organisation policies (constraints) | Service and resource control policies (SCPs, RCPs) | Rules no role can break |
| **Keep data in a country** | Allowed locations policy | gcp.resourceLocations | A region-deny SCP | Stay in the country |
| **Stop deletion** | Resource lock (CanNotDelete) | Lien | Deny statements, termination protection | A padlock on the bin |
| **Labels for cost** | Tags (not inherited) | Labels (lowercase) | Tags (case sensitive) | Name stickers for the bill |
| **Object storage** | Blob Storage (storage account and containers) | Cloud Storage (buckets) | Amazon S3 (buckets) | Files by the million |
| **File shares** | Azure Files | Filestore | Amazon EFS and FSx | A shared drive |
| **Server disks** | Managed disks | Persistent Disk and Hyperdisk | Amazon EBS | The hard drive in the server |
| **Cheaper storage for old data** | Cool, Cold and Archive tiers | Nearline, Coldline, Archive and Autoclass | Standard-IA and the Glacier classes | The basement archive |
| **Copies across datacentres** | ZRS (zones), GRS and GZRS (second region) | Regional, dual-region and multi-region buckets | Standard classes span at least three zones; replication to another region | Spare copies elsewhere |
| **Time-limited link** | Shared access signature (user delegation SAS) | Signed URL | Presigned URL | A visitor pass with an end time |
| **Block public data** | Allow Blob anonymous access: off | Public access prevention | S3 Block Public Access | No open windows |
| **Undo a delete or overwrite** | Soft delete and versioning | Soft delete and object versioning | Versioning (delete markers) | The recycle bin |
| **Records that cannot change** | Immutability policies | Bucket Lock and object retention | S3 Object Lock | Written in ink |
| **Your own encryption key** | Customer-managed keys in Key Vault | Customer-managed keys in Cloud KMS | SSE-KMS with a customer managed key | Your own lock on the safe |
| **Private network route to storage** | Private endpoint | Private Service Connect and VPC Service Controls | VPC endpoint for S3 | A door from inside the building |
| **Who did what** | Activity log | Cloud Audit Logs (Admin Activity) | AWS CloudTrail | The visitors' book |
| **Spending alerts** | Cost Management budgets | Cloud Billing budgets | AWS Budgets | A text when the meter runs high |
| **Command line** | az (Azure CLI) and Azure PowerShell | gcloud | aws (AWS CLI v2) | Typing instead of clicking |
| **Shell in the browser** | Azure Cloud Shell | Cloud Shell | AWS CloudShell | A ready-made terminal |
| **Infrastructure as code** | Bicep and ARM templates | Terraform and Infrastructure Manager | CloudFormation (and Terraform) | The building plans |
| **Security posture** | Microsoft Defender for Cloud | Security Command Center | AWS Security Hub and GuardDuty | The security patrol |
| **Sign-in from another cloud** | Enterprise applications (SAML, SCIM) | SSO profiles and provisioning | IAM Identity Center identity source | Trusting someone else's passport |
