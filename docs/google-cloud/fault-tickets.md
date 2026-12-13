# 8/24 Elite Cloud Admin Lab: Google Cloud fault tickets, with answers

Names follow the UK version of the lab (London, europe-west2, contoso.co.uk). Switch the lab to the US for us-east1 names.

12 support cases based on common real-world faults. Try them in the lab first: this file gives the cause and the fix. [Back to the Google Cloud track](README.md).

## Basic

### Bucket creation refused

_Governance and cost, Basic._

> Creating a bucket for the analytics team fails. A blog post said asia-southeast1 was cheapest.

Evidence:

```
$ gcloud storage buckets create gs://contoso-analytics-raw --location=asia-southeast1
ERROR: ... Location ASIA-SOUTHEAST1 violates constraint constraints/gcp.resourceLocations on the resource projects/analytics-prod.
```

**Why did it fail?** The organisation only allows locations in the UK, through the resource locations policy.

The gcp.resourceLocations constraint refuses locations outside the allowed value group (in:europe-west2-locations), whatever role you have.

**Fix in the console:** Cloud Storage > Create > Location type: Region > europe-west2 (London).

**Fix on the command line:**

```
gcloud storage buckets create gs://contoso-analytics-raw --location=europe-west2 --uniform-bucket-level-access --public-access-prevention
```

### A project was deleted by mistake

_Governance and cost, Basic._

> Someone deleted the project analytics-dev-uk yesterday. Is it gone for good?

Evidence:

```
$ gcloud projects describe analytics-dev-uk
lifecycleState: DELETE_REQUESTED
name: Analytics Dev
```

**What can you do?** Restore it: a deleted project can be recovered for 30 days.

A deleted project is shut down and kept for 30 days, then deleted for good. Its ID can never be reused. After restoring, add a lien so it cannot happen again.

**Fix in the console:** IAM & Admin > Manage resources > Resources pending deletion > select the project > Restore.

**Fix on the command line:**

```
gcloud projects undelete analytics-dev-uk
gcloud alpha resource-manager liens create --project=analytics-dev-uk --restrictions=resourcemanager.projects.delete --reason="Protect from accidental deletion"
```

### The batch job cannot reach Cloud Storage

_Network, Basic._

> Security asked us to remove the external IP from the batch VM. Since then, the job times out reading from Cloud Storage.

Evidence:

```
$ gcloud storage ls gs://fin-batch-input
ERROR: ... Connection to storage.googleapis.com timed out.

VM vm-finance-batch-01: external IP none
Subnet subnet-finance (europe-west2): Private Google Access: Off
```

**What is the fix?** Turn on Private Google Access on the subnet.

A VM without an external IP reaches Google APIs only if its subnet has Private Google Access on, or through Cloud NAT. It is a per-subnet switch.

**Fix in the console:** VPC network > VPC networks > subnet-finance > Edit > Private Google Access: On > Save.

**Fix on the command line:**

```
gcloud compute networks subnets update subnet-finance --region=europe-west2 --enable-private-ip-google-access
```

### The Cloud Run service cannot read its secret

_Secrets, Basic._

> The new revision crashes on start because it cannot read fin-db-password. The secret exists and has a version.

Evidence:

```
Revision fin-app-00012 failed: Permission denied on secret projects/fin-archive-prod-uk/secrets/fin-db-password/versions/latest for the revision service account sa-finance-app@fin-archive-prod-uk.iam.gserviceaccount.com. The service account must be granted the Secret Manager Secret Accessor role.
```

**What does the service account need?** Secret Manager Secret Accessor on the secret.

Viewer sees metadata only; Secret Accessor reads the value. Grant it on the one secret, to the service account the revision runs as.

**Fix in the console:** Secret Manager > fin-db-password > Permissions > Grant access: sa-finance-app > Secret Manager Secret Accessor > Save.

**Fix on the command line:**

```
gcloud secrets add-iam-policy-binding fin-db-password --member=serviceAccount:sa-finance-app@fin-archive-prod-uk.iam.gserviceaccount.com --role=roles/secretmanager.secretAccessor
```

## Intermediate

### Cannot make a bucket public for a supplier

_Storage, Intermediate._

> A supplier needs one price list from our bucket. Granting allUsers read access fails.

Evidence:

```
$ gcloud storage buckets add-iam-policy-binding gs://contoso-supplier-docs --member=allUsers --role=roles/storage.objectViewer
ERROR: HTTPError 412: Request violates constraint 'constraints/storage.publicAccessPrevention'
```

**What should you do?** Nothing is broken: send the supplier a signed URL for that one file.

Public access prevention is enforced by organisation policy, on purpose. allAuthenticatedUsers is blocked too, and would mean any Google account anyway. A signed URL shares one object for a limited time.

**Fix in the console:** There is no console button for signed URLs: open Cloud Shell from the console and run the command below, impersonating a signer service account.

**Fix on the command line:**

```
gcloud storage sign-url gs://contoso-supplier-docs/price-list.pdf --duration=2d --impersonate-service-account=signer@<project>.iam.gserviceaccount.com
```

### A vendor tool wants a service account key

_Governance and cost, Intermediate._

> A vendor's backup tool needs a JSON key for a service account. Creating the key fails.

Evidence:

```
$ gcloud iam service-accounts keys create key.json --iam-account=backup@fin-archive-prod-uk.iam.gserviceaccount.com
ERROR: (gcloud.iam.service-accounts.keys.create) FAILED_PRECONDITION: Key creation is not allowed on this service account.
  type: constraints/iam.disableServiceAccountKeyCreation
```

**What is the best way forward?** Use workload identity federation, or run the tool on Google Cloud with an attached service account, so no key is needed.

Keys are long-lived secrets that leak. A tool outside Google Cloud can swap its own identity (from GitHub Actions, GitLab, or any OIDC or SAML identity provider) for short-lived tokens through workload identity federation. An exception is a last resort: one project, time-limited, approved.

**Fix in the console:** IAM & Admin > Workload Identity Federation > Create pool > add a provider for the vendor's identity > grant the pool permission to use the service account.

**Fix on the command line:**

```
gcloud iam workload-identity-pools create vendor-pool --location=global --display-name="Vendor backup"
```

### SSH through IAP fails for every VM

_Network, Intermediate._

> gcloud compute ssh --tunnel-through-iap fails for every VM in the new VPC, and I am a project Owner.

Evidence:

```
ERROR: (gcloud.compute.start-iap-tunnel) Error while connecting [4003: 'failed to connect to backend'].

Firewall rules on vpc-finance-prod:
  allow-internal   INGRESS  all   10.30.0.0/16
```

**What is missing?** A firewall rule allowing tcp:22 from 35.235.240.0/20.

IAP connects to the VMs from 35.235.240.0/20. With no ingress rule from that range on port 22, the tunnel reaches Google but not the VM: error 4003.

**Fix in the console:** VPC network > Firewall > Create firewall rule: ingress, targets the VMs, source 35.235.240.0/20, TCP 22 > Create.

**Fix on the command line:**

```
gcloud compute firewall-rules create allow-ssh-from-iap --network=vpc-finance-prod --direction=INGRESS --action=allow --rules=tcp:22 --source-ranges=35.235.240.0/20
```

### The grant request expired, and nobody saw it

_Privileged access, Intermediate._

> Raj requested the break-fix entitlement on Monday night for a disk problem. On Wednesday morning the request says Expired, and nobody ever saw it.

Evidence:

```
Privileged Access Manager > Grants: fin-prod-break-fix, requested Mon 23:10, state EXPIRED (Tue 23:10)
Entitlement approvers: gcp-platform-leads@contoso.co.uk
gcp-platform-leads@contoso.co.uk: 0 members (both leads moved team last month)
```

**What went wrong?** Nobody could approve it: the approvers group is empty, and a request nobody answers expires after 24 hours.

Approval only works when someone is there to approve. A request that is neither approved nor denied within 24 hours expires. Keep the approvers group in the joiner and leaver process, with at least two people, and add the security team as an extra email recipient.

**Fix in the console:** Google Admin console > Groups > gcp-platform-leads > add the current leads. Then IAM & Admin > Privileged Access Manager > Entitlements > fin-prod-break-fix: check the approvers and notifications, and ask Raj to request again.

**Fix on the command line:**

```
gcloud identity groups memberships list --group-email=gcp-platform-leads@contoso.co.uk
```

## Advanced

### A Viewer downloaded a contract

_Access, Advanced._

> Internal audit downloaded a contract from the Finance bucket using a marketing account that only has Viewer on the project.

Evidence:

```
$ gcloud storage buckets get-iam-policy gs://contoso-fin-archive-prod-uk
bindings:
- members: [projectEditor:fin-archive-prod-uk, projectOwner:fin-archive-prod-uk]
  role: roles/storage.legacyBucketOwner
- members: [projectViewer:fin-archive-prod-uk]
  role: roles/storage.legacyBucketReader
- members: [projectViewer:fin-archive-prod-uk]
  role: roles/storage.legacyObjectReader
- members: [group:finance-analysts@contoso.co.uk]
  role: roles/storage.objectViewer
```

**How did a project Viewer read the object?** The bucket's default convenience binding gives every project Viewer Storage Legacy Object Reader.

New buckets bind the projectViewer convenience value to legacy reader roles. Remove those bindings from sensitive buckets, and prefer predefined roles over basic ones.

**Fix in the console:** Cloud Storage > the bucket > Permissions > View by roles > Storage Legacy Object Reader and Storage Legacy Bucket Reader > remove projectViewer.

**Fix on the command line:**

```
gcloud storage buckets remove-iam-policy-binding gs://contoso-fin-archive-prod-uk --member=projectViewer:fin-archive-prod-uk --role=roles/storage.legacyObjectReader
gcloud storage buckets remove-iam-policy-binding gs://contoso-fin-archive-prod-uk --member=projectViewer:fin-archive-prod-uk --role=roles/storage.legacyBucketReader
```

### A web server could have deleted the database

_Compute, Advanced._

> A security review found that a compromised web server could have deleted our Cloud SQL instance. The server only serves a website.

Evidence:

```
Instance web-01: service account 123456789012-compute@developer.gserviceaccount.com
Access scopes: https://www.googleapis.com/auth/cloud-platform
IAM: 123456789012-compute@developer.gserviceaccount.com has roles/editor on the project (organisation created in 2021)
```

**What is the root cause?** The VM runs as the default compute service account, which has Editor, with full API scope.

In organisations created before May 2024 the Compute Engine default service account usually has Editor. With the cloud-platform scope, any code on the VM can use it. Give each VM its own service account with only its roles, and enforce iam.automaticIamGrantsForDefaultServiceAccounts.

**Fix in the console:** IAM & Admin > Service accounts > Create sa-web-01 with only the roles it needs. Compute Engine > web-01 > Stop > Edit > Service account: sa-web-01 > Save > Start.

**Fix on the command line:**

```
gcloud iam service-accounts create sa-web-01
gcloud compute instances stop web-01 --zone=europe-west2-a
gcloud compute instances set-service-account web-01 --zone=europe-west2-a --service-account=sa-web-01@fin-archive-prod-uk.iam.gserviceaccount.com --scopes=cloud-platform
gcloud compute instances start web-01 --zone=europe-west2-a
```

### A restored account came back as an admin

_Identity, Advanced._

> Sam left in November. Yesterday someone restored his account by mistake while tidying up, and today the audit log shows it with Owner on production.

Evidence:

```
Google Admin console > Users > sam.reid@contoso.co.uk: suspended 4 Nov, restored 9 Dec 16:20
IAM, fin-archive-prod-uk: user:sam.reid@contoso.co.uk roles/owner
Leaver ticket: "account suspended" (no other steps)
```

**Why did he come back with Owner?** Suspending kept his IAM bindings and group memberships, so restoring the account brought every one of them back.

A suspended account still sits in IAM policies and groups. The leaver process must remove the bindings and memberships too, found with Cloud Asset Inventory or Policy Analyzer, so a restore brings nothing back.

**Fix in the console:** Suspend the account again. IAM & Admin > IAM: remove his bindings, and take him out of his groups. Add both steps to the leaver runbook.

**Fix on the command line:**

```
gcloud asset search-all-iam-policies --scope=organizations/123456789012 --query="policy:sam.reid@contoso.co.uk"
```

## Expert

### Grant approved, SSH still refused

_Privileged access, Expert._

> Raj's break-fix grant was approved: Compute Instance Admin (v1) and Service Account User on the project. He still cannot SSH to vm-finance-batch-01 through IAP.

Evidence:

```
Grant: fin-prod-break-fix, ACTIVE: roles/compute.instanceAdmin.v1, roles/iam.serviceAccountUser
vm-finance-batch-01: no external IP; firewall allows tcp:22 from 35.235.240.0/20
$ gcloud compute ssh vm-finance-batch-01 --tunnel-through-iap
ERROR: (gcloud.compute.start-iap-tunnel) Error while connecting [4033: 'not authorized'].
```

**What is missing from the entitlement?** IAP-secured Tunnel User: Compute Instance Admin manages the VM, but does not let you through the IAP tunnel.

Error 4033 means IAP refused the tunnel. Going through IAP needs the IAP-secured Tunnel User role, which Compute Instance Admin does not include. Add it to the entitlement, on the project, rather than reaching for Owner.

**Fix in the console:** IAM & Admin > Privileged Access Manager > Entitlements > fin-prod-break-fix > Edit: add IAP-secured Tunnel User (roles/iap.tunnelResourceAccessor). Raj requests a new grant.

**Fix on the command line:**

```
gcloud pam entitlements export fin-prod-break-fix --project=fin-archive-prod-uk --location=global --destination=fin-prod-break-fix.yaml
```

