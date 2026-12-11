# Scripts

Real commands for the jobs the lab teaches. Read each script before you run it, run it in a test subscription, project, account or tenant first, and keep the output with your change record. The creation scripts ask before they change anything (set `YES=1` to skip the question); the audit scripts only read.

| Script | Cloud | What it does |
|---|---|---|
| [azure/new-secure-storage.sh](azure/new-secure-storage.sh) | Azure | Resource group with tags and a delete lock; a zone-redundant StorageV2 account with no anonymous access, no account keys, TLS 1.2, network rules, soft delete, versioning and a Cool tier rule; an optional Storage Blob Data Reader assignment for a group |
| [azure/audit-storage.sh](azure/audit-storage.sh) | Azure | Read-only: anonymous access, Shared Key, TLS, network and soft delete for every storage account, in one or every subscription |
| [google-cloud/new-secure-bucket.sh](google-cloud/new-secure-bucket.sh) | Google Cloud | A bucket with uniform bucket-level access, public access prevention, soft delete, versioning and labels; removes the project Viewer convenience binding; read access for one group |
| [google-cloud/audit-buckets.sh](google-cloud/audit-buckets.sh) | Google Cloud | Read-only: public access prevention, uniform access and public IAM members for every bucket in a project |
| [google-cloud/resource-locations.yaml](google-cloud/resource-locations.yaml) | Google Cloud | Organisation policy: keep resources in London (`in:europe-west2-locations`) |
| [google-cloud/disable-service-account-keys.yaml](google-cloud/disable-service-account-keys.yaml) | Google Cloud | Organisation policy: no service account keys |
| [aws/new-secure-bucket.sh](aws/new-secure-bucket.sh) | AWS | An S3 bucket with Block Public Access, ACLs disabled, versioning, optional SSE-KMS with an S3 Bucket Key, tags and a lifecycle rule |
| [aws/audit-buckets.sh](aws/audit-buckets.sh) | AWS | Read-only: account and bucket Block Public Access, public bucket policies and versioning |
| [aws/scp-allowed-regions.json](aws/scp-allowed-regions.json) | AWS | Service control policy: deny requests outside eu-west-2, except global services and a named break-glass role. Based on AWS's published example |
| [aws/scp-revoke-user-sessions.json](aws/scp-revoke-user-sessions.json) | AWS | Service control policy to prepare in advance: add a leaver's IAM Identity Center user ID to end their open role sessions |
| [entra/New-Starter.ps1](entra/New-Starter.ps1) | Entra ID | A new user with usage location, manager and groups, and a one-time Temporary Access Pass |
| [entra/Leaver.ps1](entra/Leaver.ps1) | Entra ID | Block sign-in, revoke sessions, disable devices, remove roles and groups, then list the AWS, Google Cloud and mail steps left |

## Before you run them

- **Where:** Azure Cloud Shell, Google Cloud Shell and AWS CloudShell already have the CLIs and sign you in. Elsewhere you need Azure CLI, the Google Cloud CLI or AWS CLI v2, and PowerShell 7 with the Microsoft.Graph module for the Entra scripts.
- **Check where you are first:** `az account show`, `gcloud config list`, `aws sts get-caller-identity`. Most mistakes are the right command in the wrong subscription, project or account.
- **US names:** the examples use the UK version of the lab. For the US, use `eastus`, `us-east1` or `us-east-1`, and `in:us-locations` in the location policy.
- **Applying the policies:** `gcloud org-policies set-policy <file>.yaml` after changing the `name:` line to your project, folder or organisation ID. Attach SCPs in AWS Organizations > Policies > Service control policies, test on one OU first, and remember they never apply to the management account.
- **Run the Entra scripts with -WhatIf first.** They change real accounts.

The shell scripts pass ShellCheck and were run against stand-in commands to check their logic and the commands they build. They have not been run against a live tenant in this repository: test them in yours.
