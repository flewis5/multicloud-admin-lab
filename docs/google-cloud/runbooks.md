# 8/24 Elite Cloud Admin Lab: Google Cloud day-to-day runbooks

Set for the United Kingdom (London). Replace the example names with your own.

## 1. A new starter needs read access to the Finance archive

_Daily: the most common request._

### In the Google Cloud console

1. Google Admin console > Directory > Groups > finance-analysts > Add members: the new starter.
2. Cloud Storage > the bucket > Permissions: confirm group:finance-analysts@contoso.co.uk has Storage Object Viewer.
3. Send them the bucket's direct console link: seeing the full list of buckets needs extra project-level rights.

### On the command line

```
gcloud identity groups memberships add --group-email=finance-analysts@contoso.co.uk --member-email=priya.shah@contoso.co.uk
gcloud storage buckets get-iam-policy gs://contoso-fin-archive-prod-uk
```

## 2. A leaver: remove all their access today

_Whenever HR says so, the same day._

### In the Google Cloud console

1. Google Admin console > Directory > Users > the leaver > Suspend. That also signs them out of browsers and phones.
2. The same user > Security: reset the password, and revoke app passwords, security keys and OAuth tokens, including Google Cloud SDK.
3. Remove them from their groups, and look for roles granted to them directly at the organisation, folders and projects.
4. Delete any service account keys they created, and revoke any Privileged Access Manager grant still active.

### On the command line

```
gcloud asset search-all-iam-policies --scope=organizations/<org-id> --query="policy:sam.reid@contoso.co.uk"
gcloud iam service-accounts keys list --iam-account=<service-account-email>
```

## 3. Storage was made public: find it and fix it

_The moment an alert or scan flags it._

### In the Google Cloud console

1. Cloud Storage > Buckets: the Public access column shows "Public to internet". Security Command Center lists them too.
2. The bucket > Permissions: remove allUsers and allAuthenticatedUsers, then enforce public access prevention.
3. Set the storage.publicAccessPrevention organisation policy for everything else.

### On the command line

```
gcloud storage buckets remove-iam-policy-binding gs://<bucket> --member=allUsers --role=roles/storage.objectViewer
gcloud storage buckets update gs://<bucket> --public-access-prevention
```

## 4. Restore a deleted file

_Weekly, and always urgent._

### In the Google Cloud console

1. Cloud Storage > the bucket > Objects: show soft-deleted objects.
2. Select the file > Restore. It must still be within the soft delete retention period.

### On the command line

```
gcloud storage ls gs://contoso-fin-archive-prod-uk/** --soft-deleted
gcloud storage restore gs://contoso-fin-archive-prod-uk/contracts/contract-0142.pdf#<generation>
```

## 5. Share one file with an auditor for three days

_Instead of ever making storage public._

### In the Google Cloud console

1. There is no console button: open Cloud Shell and run the command.
2. Impersonate a signer service account rather than using a key file; you need Service Account Token Creator on it.

### On the command line

```
gcloud storage sign-url gs://contoso-fin-archive-prod-uk/contracts/contract-0142.pdf --duration=3d --impersonate-service-account=signer@fin-archive-prod-uk.iam.gserviceaccount.com
```

## 6. Quarterly access review: who has admin?

_Every quarter, and before any audit._

### In the Google Cloud console

1. IAM & Admin > IAM at the organisation, each folder and each project: look for Owner, Editor and Organization Administrator.
2. Policy Analyzer answers "who has this permission on this resource?"

### On the command line

```
gcloud asset search-all-iam-policies --scope=organizations/<org-id> --query="policy:roles/owner OR policy:roles/editor"
```

## 7. Create a new environment for a project

_Each new project or team._

### In the Google Cloud console

1. IAM & Admin > Create project: a permanent ID, the team's folder and the billing account.
2. Labels, then IAM: predefined roles for the team's group.
3. Billing > Budgets & alerts.

### On the command line

```
gcloud projects create payroll-dev-uk --folder=<folder-id> --labels=env=dev,owner=payroll,costcentre=pay01
gcloud billing projects link payroll-dev-uk --billing-account=<billing-account-id>
```

## 8. A budget alert fired: what is costing money?

_As soon as the alert lands._

### In the Google Cloud console

1. Billing > Reports: group by project, then by SKU; filter on the costcentre label.
2. Recommendations in the console flag idle servers and disks.

### On the command line

```
gcloud billing budgets list --billing-account=<billing-account-id>
```

## 9. Elevate for a change: admin rights just in time

_Before any change that needs admin rights, and no earlier than you need them._

### In the Google Cloud console

1. IAM & Admin > Privileged Access Manager > Entitlements > fin-prod-break-fix > Request grant.
2. Give the duration and your reason (the change number), then submit. The approvers get an email.
3. Once it is approved the roles are yours until the grant ends, and Privileged Access Manager removes them for you.

### On the command line

```
gcloud pam grants create --entitlement=fin-prod-break-fix --requested-duration=7200s --justification="CHG0042: patch vm-finance-batch-01" --location=global --project=fin-archive-prod-uk
```

## 10. Who deleted it? Find it in the audit log

_After any unexplained change or outage._

### In the Google Cloud console

1. Logging > Logs Explorer: protoPayload.methodName="storage.buckets.delete". Admin Activity logs are always on.
2. Object deletes are Data Access logs, off by default for Cloud Storage: turn them on for buckets that matter.

### On the command line

```
gcloud logging read 'protoPayload.methodName="storage.buckets.delete"' --project=fin-archive-prod-uk --freshness=7d --format="table(timestamp,protoPayload.authenticationInfo.principalEmail)"
```

## The admin rhythm

**Every day**

- Work the request queue with the runbooks.
- Check Security Command Center findings.
- Look at yesterday's Privileged Access Manager grants: any you cannot explain?

**Every week**

- Public buckets and open firewall rules: anything new?
- Billing reports by cost centre label: any jumps?
- Service account keys that should not exist.

**Every month**

- VM Manager patch jobs, and images for anything you build.
- A restore test: one object from soft delete, one disk from a snapshot.
- Secrets and certificates expiring in the next 90 days.

**Every quarter**

- Access review: basic roles, super admins, outside accounts and entitlement requesters.
- Super admin recovery test.
- Organisation policies: anything still allowed that should not be?

[Back to the Google Cloud track](README.md).
