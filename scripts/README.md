# Scripts

Real commands for the jobs the lab teaches, in one folder per cloud. Each folder stands on its own: you never need another cloud's scripts. Read each script before you run it, run it in a test subscription, project or account first, and keep the output with your change record. The creation scripts ask before they change anything (set `YES=1` to skip the question); the audit and leaver-check scripts only read.

## Azure

| Script | What it does |
|---|---|
| [azure/new-secure-storage.sh](azure/new-secure-storage.sh) | Resource group with tags and a delete lock; a zone-redundant StorageV2 account with no anonymous access, no account keys, TLS 1.2, network rules, soft delete, versioning and a Cool tier rule; an optional Storage Blob Data Reader assignment for a group |
| [azure/audit-storage.sh](azure/audit-storage.sh) | Read-only: anonymous access, Shared Key, TLS, network and soft delete for every storage account, in one or every subscription |
| [azure/New-Starter.ps1](azure/New-Starter.ps1) | A new Microsoft Entra ID user with usage location, manager and groups, and a one-time Temporary Access Pass |
| [azure/Leaver.ps1](azure/Leaver.ps1) | Block sign-in, revoke sessions, disable devices, remove directory roles and groups, then list the Azure role assignments, PIM assignments and mail steps left |

Run them in Azure Cloud Shell, or install the Azure CLI, and PowerShell 7 with the Microsoft.Graph module for the two `.ps1` scripts. Check where you are first with `az account show`. **Run the PowerShell scripts with -WhatIf first:** they change real accounts.

## Google Cloud

| Script | What it does |
|---|---|
| [google-cloud/new-secure-bucket.sh](google-cloud/new-secure-bucket.sh) | A bucket with uniform bucket-level access, public access prevention, soft delete, versioning and labels; removes the project Viewer convenience binding; read access for one group |
| [google-cloud/audit-buckets.sh](google-cloud/audit-buckets.sh) | Read-only: public access prevention, uniform access and public IAM members for every bucket in a project |
| [google-cloud/leaver-check.sh](google-cloud/leaver-check.sh) | Read-only: every IAM allow policy in the organisation that still names a leaver, using Cloud Asset Inventory, then the checks left to do by hand |
| [google-cloud/resource-locations.yaml](google-cloud/resource-locations.yaml) | Organisation policy: keep resources in London (`in:europe-west2-locations`) |
| [google-cloud/disable-service-account-keys.yaml](google-cloud/disable-service-account-keys.yaml) | Organisation policy: no service account keys |

Run them in Cloud Shell, or install the Google Cloud CLI. Check where you are first with `gcloud config list`. Apply a policy file with `gcloud org-policies set-policy <file>.yaml` after changing its `name:` line to your project, folder or organisation ID.

## AWS

| Script | What it does |
|---|---|
| [aws/new-secure-bucket.sh](aws/new-secure-bucket.sh) | An S3 bucket with Block Public Access, ACLs disabled, versioning, optional SSE-KMS with an S3 Bucket Key, tags and a lifecycle rule |
| [aws/audit-buckets.sh](aws/audit-buckets.sh) | Read-only: account and bucket Block Public Access, public bucket policies and versioning |
| [aws/leaver-check.sh](aws/leaver-check.sh) | Read-only: a leaver's IAM Identity Center user ID, the accounts and permission sets assigned to them by name, and their groups |
| [aws/scp-allowed-regions.json](aws/scp-allowed-regions.json) | Service control policy: deny requests outside eu-west-2, except global services and a named break-glass role. Based on AWS's published example |
| [aws/scp-revoke-user-sessions.json](aws/scp-revoke-user-sessions.json) | Service control policy to prepare in advance: add a leaver's IAM Identity Center user ID to end what their open role sessions can do |

Run them in AWS CloudShell, or install AWS CLI v2 and sign in with `aws sso login`. Check where you are first with `aws sts get-caller-identity`. Attach SCPs in AWS Organizations > Policies > Service control policies, test on one OU first, and remember they never apply to the management account.

## US names

The examples use the UK version of the lab. For the US, use `eastus`, `us-east1` or `us-east-1`, and `in:us-locations` in the Google Cloud location policy.

The shell scripts pass ShellCheck and were run against stand-in commands to check their logic and the commands they build. They have not been run against a live subscription, organisation or account in this repository: test them in yours.
