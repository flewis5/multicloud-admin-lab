# 8/24 Elite Cloud Admin Lab: Google Cloud command line

Names follow the UK version of the lab (London, europe-west2, contoso.co.uk). Switch the lab to the US for us-east1 names.

14 tasks with gcloud, from your first command to expert. In the lab each one is checked like a reviewer would: right command, right flags, safe values. Try them there before reading the answers. [Back to the Google Cloud track](README.md).

## Basic

### Point gcloud at the project

Set the default project to fin-archive-prod-uk, so the commands that follow run there.

```
gcloud config set project fin-archive-prod-uk
```

> gcloud config list shows where you are. Named configurations (gcloud config configurations create) keep prod and dev settings apart.

### Let Finance read the bucket

Give the group finance-analysts@contoso.co.uk read access to the objects in gs://contoso-fin-archive-prod-uk, and nothing more.

```
gcloud storage buckets add-iam-policy-binding gs://contoso-fin-archive-prod-uk --member=group:finance-analysts@contoso.co.uk --role=roles/storage.objectViewer
```

> Grant groups, not users. Granting on the bucket rather than the project keeps it to this one bucket.

### Remove a basic role

contractor@partner.example has Editor (roles/editor) on fin-archive-prod-uk. Their contract has ended: remove it.

```
gcloud projects remove-iam-policy-binding fin-archive-prod-uk --member=user:contractor@partner.example --role=roles/editor
```

> Check folders and the organisation too: gcloud asset search-all-iam-policies --scope=organizations/ID --query="policy:contractor@partner.example" finds every binding.

### Keep old versions

Turn on object versioning for gs://contoso-fin-archive-prod-uk, so an overwritten contract can be rolled back.

```
gcloud storage buckets update gs://contoso-fin-archive-prod-uk --versioning
```

> Noncurrent versions cost storage: add a lifecycle rule that deletes them after, say, a year.

## Intermediate

### Create the project in the Finance folder

Create project fin-archive-prod-uk named "Finance Archive Prod" in the Finance production folder (ID 123456789012), labelled env=prod, owner=finance and costcentre=fin01.

```
gcloud projects create fin-archive-prod-uk --name="Finance Archive Prod" --folder=123456789012 --labels=env=prod,owner=finance,costcentre=fin01
```

> Link billing next: gcloud billing projects link fin-archive-prod-uk --billing-account=XXXXXX-XXXXXX-XXXXXX.

### Create a private bucket

Create the bucket contoso-fin-archive-prod-uk in europe-west2, with uniform bucket-level access, public access prevention enforced and 14 days of soft delete.

```
gcloud storage buckets create gs://contoso-fin-archive-prod-uk --location=europe-west2 --uniform-bucket-level-access --public-access-prevention --soft-delete-duration=14d
```

> Without --location, buckets go to the US multi-region. Without the two access flags they depend on organisation policy to stay private.

### Protect the project from deletion

Place a lien on fin-archive-prod-uk that blocks project deletion, with the reason "Finance archive: production".

```
gcloud alpha resource-manager liens create --project=fin-archive-prod-uk --restrictions=resourcemanager.projects.delete --reason="Finance archive: production"
```

> gcloud alpha resource-manager liens list shows them. Removing one needs the Project Lien Modifier role, and is logged.

### Let IAP reach the VMs for SSH

In vpc-finance-prod, create the firewall rule allow-ssh-from-iap: ingress, allow tcp:22, only from the IAP range 35.235.240.0/20.

```
gcloud compute firewall-rules create allow-ssh-from-iap --network=vpc-finance-prod --direction=INGRESS --action=allow --rules=tcp:22 --source-ranges=35.235.240.0/20
```

> Then grant IAP-secured Tunnel User and connect with gcloud compute ssh VM --tunnel-through-iap. The VM needs no external IP.

### Keep a secret in one region

Create the secret fin-db-password with user-managed replication in europe-west2 only, labelled env=prod and owner=finance.

```
gcloud secrets create fin-db-password --replication-policy=user-managed --locations=europe-west2 --labels=env=prod,owner=finance
```

> Add the value next without leaving it in your shell history: gcloud secrets versions add fin-db-password --data-file=- then type it and press Ctrl+D.

## Advanced

### Share one file for three days

An auditor needs contracts/contract-0142.pdf from the bucket for three days. Create a signed URL by impersonating signer@fin-archive-prod-uk.iam.gserviceaccount.com, with no key file.

```
gcloud storage sign-url gs://contoso-fin-archive-prod-uk/contracts/contract-0142.pdf --duration=3d --impersonate-service-account=signer@fin-archive-prod-uk.iam.gserviceaccount.com
```

> You need the Service Account Token Creator role on the signer. Anyone with the URL can use it until it expires, so keep it short.

### Restore a deleted contract

gcloud storage ls gs://contoso-fin-archive-prod-uk/** --soft-deleted shows contracts/contract-0142.pdf#1733912345678901. Restore that version.

```
gcloud storage restore gs://contoso-fin-archive-prod-uk/contracts/contract-0142.pdf#1733912345678901
```

> Restoring needs storage.objects.restore, part of Storage Admin. Soft-deleted objects are billed until the retention period ends.

### Create a VM with no external IP

Create vm-finance-batch-01 in europe-west2-a: n2-standard-4, no external IP, Secure Boot on, OS Login on, running as sa-finance-batch@fin-archive-prod-uk.iam.gserviceaccount.com with the cloud-platform scope.

```
gcloud compute instances create vm-finance-batch-01 --zone=europe-west2-a --machine-type=n2-standard-4 --no-address --shielded-secure-boot --service-account=sa-finance-batch@fin-archive-prod-uk.iam.gserviceaccount.com --scopes=cloud-platform --metadata=enable-oslogin=TRUE
```

> With a dedicated service account, Google recommends the cloud-platform scope and controlling access with IAM roles.

## Expert

### Create the break-fix entitlement

Create the entitlement fin-prod-break-fix on the project fin-archive-prod-uk, in the global location, from the YAML file fin-prod-break-fix.yaml that the security lead reviewed.

```
gcloud pam entitlements create fin-prod-break-fix --project=fin-archive-prod-uk --location=global --entitlement-file=fin-prod-break-fix.yaml
```

> Keep the YAML in source control, so every change to who can elevate is reviewed like code. gcloud pam entitlements export writes an existing entitlement out to a file.

### Find every role a leaver still holds

Sam Reid has left. Search every IAM policy in the organisation (ID 123456789012) for bindings that name sam.reid@contoso.co.uk, so none is missed.

```
gcloud asset search-all-iam-policies --scope=organizations/123456789012 --query="policy:sam.reid@contoso.co.uk"
```

> Remove each binding it finds, then search again until nothing comes back. Policy Analyzer answers the wider question: what he can still reach, including through groups.

## Cheat sheet

**Sign in**

```
gcloud auth login
```

**Pick a project**

```
gcloud config set project <project-id>
gcloud config list
```

**Help**

```
gcloud storage buckets create --help
```

**Format output**

```
gcloud projects list --format="table(projectId,name)"
```

**Find any binding**

```
gcloud asset search-all-iam-policies --scope=organizations/<id> --query="policy:<email>"
```

**Firewall rules**

```
gcloud compute firewall-rules list --filter="network:<vpc>"
```

**Just-in-time entitlements**

```
gcloud pam entitlements list --project=<project-id> --location=global
```

## Before you run it for real

- Check where you are first: gcloud config list.
- Give automation a service account or Workload Identity Federation, never your own sign-in or a key file.
- Cloud Shell has gcloud installed and signed in as you.
