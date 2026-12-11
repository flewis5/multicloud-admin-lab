# 8/24 Elite Multi-Cloud Admin Lab: day-to-day runbooks

Set for United Kingdom (UK South, London, Europe (London)). Replace the example names with your own.

## 1. A new starter needs read access to the Finance archive

_Daily: the most common request._

### Microsoft Azure

1. Entra admin center > Groups > Finance-Cloud-Readers > Members > Add members: the new starter.
2. Check the group's roles: storage account > Access control (IAM) > Role assignments should show Reader and Storage Blob Data Reader.
3. Ask them to sign out and in again: new group memberships reach their token at the next sign-in.

```
az ad group member add --group Finance-Cloud-Readers --member-id <user-object-id>
az role assignment list --scope <storage-account-resource-id> -o table
```

### Google Cloud

1. Add them to finance-analysts in the Google Admin console, or let Entra provisioning do it through the matching Entra group.
2. Cloud Storage > the bucket > Permissions: confirm group:finance-analysts@contoso.co.uk has Storage Object Viewer.
3. Send them the bucket's direct console link: seeing the full list of buckets needs extra project-level rights.

```
gcloud identity groups memberships add --group-email=finance-analysts@contoso.co.uk --member-email=priya.shah@contoso.co.uk
gcloud storage buckets get-iam-policy gs://contoso-fin-archive-prod-uk
```

### Amazon Web Services

1. Entra: add them to AWS-Finance-Readers. SCIM brings them into IAM Identity Center on the next cycle; Provision on demand does it now.
2. IAM Identity Center > AWS accounts > finance-archive-prod: confirm AWS-Finance-Readers has its permission set.
3. They sign in at the AWS access portal, https://d-9067abcd12.awsapps.com/start.

```
aws identitystore get-user-id --identity-store-id d-9067abcd12 --alternate-identifier '{"UniqueAttribute":{"AttributePath":"userName","AttributeValue":"priya.shah@contoso.co.uk"}}'
```

## 2. A leaver: remove all cloud access today

_Whenever HR says so, the same day._

### Microsoft Azure

1. Entra admin center > Users > the leaver > Edit properties > Account enabled: off.
2. Same user > Revoke sessions.
3. Remove them from admin and cloud access groups, and remove any direct Azure role assignments (search their name in Access control (IAM)).
4. Rotate storage account keys or shared secrets they knew.

```
Update-MgUser -UserId sam.reid@contoso.co.uk -AccountEnabled:$false
Revoke-MgUserSignInSession -UserId sam.reid@contoso.co.uk
az role assignment list --assignee sam.reid@contoso.co.uk --all -o table
az storage account keys renew --account-name stfinarchprod01 --resource-group rg-finance-archive-prod-uksouth --key primary
```

### Google Cloud

1. With Entra provisioning, disabling them in Entra suspends them in Cloud Identity on the next cycle: check Google Admin console > Directory > Users.
2. Look for bindings granted to them directly at the organisation, folders and projects (IAM & Admin > IAM, filtered by their email).
3. Delete any service account keys they created.

```
gcloud asset search-all-iam-policies --scope=organizations/<org-id> --query="policy:sam.reid@contoso.co.uk"
gcloud iam service-accounts keys list --iam-account=<service-account-email>
```

### Amazon Web Services

1. IAM Identity Center > Users: confirm SCIM has disabled them.
2. Add their Identity Center user ID to the deny policy you prepared in advance (usually an SCP), so a role session they already hold stops working.
3. The user > Active sessions > delete the session.
4. Delete any IAM users or access keys they created (IAM > Users).

```
aws identitystore get-user-id --identity-store-id d-9067abcd12 --alternate-identifier '{"UniqueAttribute":{"AttributePath":"userName","AttributeValue":"sam.reid@contoso.co.uk"}}'
aws iam list-access-keys --user-name <iam-user>
```

## 3. Storage was made public: find it and fix it

_The moment an alert or scan flags it._

### Microsoft Azure

1. Defender for Cloud recommendations, or Policy > Compliance for "Storage account public access should be disallowed".
2. Storage account > Settings > Configuration > Allow Blob anonymous access: Disabled > Save.
3. Assign that policy with the Deny effect so it cannot come back.

```
az storage account list --query "[?allowBlobPublicAccess].name" -o tsv
az storage account update --name <account> --resource-group <rg> --allow-blob-public-access false
```

### Google Cloud

1. Cloud Storage > Buckets: the Public access column shows "Public to internet". Security Command Center lists them too.
2. The bucket > Permissions: remove allUsers and allAuthenticatedUsers, then enforce public access prevention.
3. Set the storage.publicAccessPrevention organisation policy for everything else.

```
gcloud storage buckets remove-iam-policy-binding gs://<bucket> --member=allUsers --role=roles/storage.objectViewer
gcloud storage buckets update gs://<bucket> --public-access-prevention
```

### Amazon Web Services

1. S3 > Buckets: the Access column flags public buckets. IAM Access Analyzer for S3 lists buckets shared publicly or with other accounts.
2. The bucket > Permissions: remove the public statement from the bucket policy and turn on all four Block Public Access settings.
3. Turn on Block Public Access for the whole account.

```
aws s3api get-bucket-policy-status --bucket <bucket>
aws s3api put-public-access-block --bucket <bucket> --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
```

## 4. Restore a deleted file

_Weekly, and always urgent._

### Microsoft Azure

1. Storage account > Containers > the container > turn on Show deleted blobs.
2. Select the file > Undelete. With versioning, pick an earlier version instead and make it current.

```
az storage blob list --account-name stfinarchprod01 --container-name contracts --include d --auth-mode login -o table
az storage blob undelete --account-name stfinarchprod01 --container-name contracts --name contract-0142.pdf --auth-mode login
```

### Google Cloud

1. Cloud Storage > the bucket > Objects: show soft-deleted objects.
2. Select the file > Restore. It must still be within the soft delete retention period.

```
gcloud storage ls gs://contoso-fin-archive-prod-uk/** --soft-deleted
gcloud storage restore gs://contoso-fin-archive-prod-uk/contracts/contract-0142.pdf#<generation>
```

### Amazon Web Services

1. S3 > the bucket > Objects > turn on Show versions.
2. A deleted file has a delete marker on top: select the delete marker and delete it, and the previous version becomes current again.

```
aws s3api list-object-versions --bucket <bucket> --prefix contracts/contract-0142.pdf
aws s3api delete-object --bucket <bucket> --key contracts/contract-0142.pdf --version-id <delete-marker-version-id>
```

## 5. Share one file with an auditor for three days

_Instead of ever making storage public._

### Microsoft Azure

1. Storage account > Containers > contracts > the file > Generate SAS.
2. Signing method: User delegation key. Permissions: Read. Expiry: three days. Allowed protocols: HTTPS only. Generate.
3. Send the link securely. A user delegation SAS lasts 7 days at most.

```
az storage blob generate-sas --account-name stfinarchprod01 --container-name contracts --name contract-0142.pdf --permissions r --expiry <date-3-days-ahead>T17:00Z --auth-mode login --as-user --https-only
```

### Google Cloud

1. There is no console button: open Cloud Shell and run the command.
2. Impersonate a signer service account rather than using a key file; you need Service Account Token Creator on it.

```
gcloud storage sign-url gs://contoso-fin-archive-prod-uk/contracts/contract-0142.pdf --duration=3d --impersonate-service-account=signer@fin-archive-prod-uk.iam.gserviceaccount.com
```

### Amazon Web Services

1. S3 > the object > Object actions > Share with a presigned URL: the console allows up to 12 hours.
2. For three days use the CLI, with credentials that last that long: a URL signed with an SSO session dies when the session does.

```
aws s3 presign s3://contoso-fin-archive-111122223333-eu-west-2/contracts/contract-0142.pdf --expires-in 259200
```

## 6. Quarterly access review: who has admin?

_Every quarter, and before any audit._

### Microsoft Azure

1. Each subscription > Access control (IAM) > Role assignments: filter by Owner and User Access Administrator.
2. Entra > Roles and administrators > Global Administrator: active members and eligible PIM assignments.
3. Remove what is not justified and record each decision. Access reviews in Entra ID Governance can run this for you.

```
az role assignment list --all --role Owner --query "[].{who:principalName, scope:scope}" -o table
```

### Google Cloud

1. IAM & Admin > IAM at the organisation, each folder and each project: look for Owner, Editor and Organization Administrator.
2. Policy Analyzer answers "who has this permission on this resource?"

```
gcloud asset search-all-iam-policies --scope=organizations/<org-id> --query="policy:roles/owner OR policy:roles/editor"
```

### Amazon Web Services

1. IAM Identity Center > AWS accounts > each account: who holds AdministratorAccess?
2. IAM Access Analyzer unused access findings show permissions nobody uses.
3. IAM > Credential report: every IAM user and the age of their keys.

```
aws sso-admin list-account-assignments --instance-arn <instance-arn> --account-id 111122223333 --permission-set-arn <admin-permission-set-arn>
aws iam generate-credential-report
```

## 7. Create a new environment for a project

_Each new project or team._

### Microsoft Azure

1. Resource groups > Create: the right subscription, a name such as rg-<app>-<env>-<region>, and the region.
2. Tags: env, owner, costcentre.
3. Access control (IAM): the team's group at the resource group scope.
4. Production: a delete lock and a budget.

```
az group create --name rg-payroll-dev-uksouth --location uksouth --tags env=dev owner=payroll costcentre=PAY01
az role assignment create --assignee-object-id <team-group-id> --assignee-principal-type Group --role Contributor --resource-group rg-payroll-dev-uksouth
```

### Google Cloud

1. IAM & Admin > Create project: a permanent ID, the team's folder and the billing account.
2. Labels, then IAM: predefined roles for the team's group.
3. Billing > Budgets & alerts.

```
gcloud projects create payroll-dev-uk --folder=<folder-id> --labels=env=dev,owner=payroll,costcentre=pay01
gcloud billing projects link payroll-dev-uk --billing-account=<billing-account-id>
```

### Amazon Web Services

1. Organizations > Add an AWS account (or Control Tower Account Factory): name, team mailbox, the right OU.
2. Tags, then IAM Identity Center: give the team's group a permission set on the new account.
3. Billing > Budgets.

```
aws organizations create-account --email aws-payroll-dev@contoso.co.uk --account-name payroll-dev --tags Key=costcentre,Value=PAY01
aws organizations move-account --account-id <new-account-id> --source-parent-id <root-id> --destination-parent-id <ou-id>
```

## 8. A budget alert fired: what is costing money?

_As soon as the alert lands._

### Microsoft Azure

1. Cost Management > Cost analysis: group by resource, then by the costcentre tag; switch to daily costs to find the jump.
2. Advisor > Cost: idle and oversized resources.
3. Ask the owner before stopping or resizing anything.

```
az monitor activity-log list --resource-group <rg> --offset 7d --query "[?contains(operationName.value, 'write')].{when:eventTimestamp, who:caller, what:operationName.value}" -o table
```

### Google Cloud

1. Billing > Reports: group by project, then by SKU; filter on the costcentre label.
2. Recommendations in the console flag idle servers and disks.

```
gcloud billing budgets list --billing-account=<billing-account-id>
```

### Amazon Web Services

1. Cost Explorer: daily, grouped by service, then usage type; filter on the costcentre tag.
2. Cost Anomaly Detection shows what changed and when.

```
aws ce get-cost-and-usage --time-period Start=2026-12-01,End=2026-12-11 --granularity DAILY --metrics UnblendedCost --group-by Type=DIMENSION,Key=SERVICE
```

## 9. A SAML certificate is about to expire: rotate it

_When the 60-day warning arrives, not the 7-day one._

### Microsoft Azure

1. Entra > Enterprise applications > the app > Single sign-on > SAML Certificates > Edit > New Certificate > Save.
2. Download the new certificate or metadata for the service provider before making it active.
3. At an agreed time: Make certificate active, update the other side, test with a normal user, remove the old certificate later.

```
Get-MgServicePrincipal -All -Property DisplayName,KeyCredentials | Where-Object { $_.KeyCredentials } | Select-Object DisplayName, @{n="Expires";e={($_.KeyCredentials | Sort-Object EndDateTime | Select-Object -Last 1).EndDateTime}}
```

### Google Cloud

1. Google Admin console > Security > Authentication > SSO with third-party IdP > the Entra ID profile: replace the verification certificate.
2. Do it in the same window as making the new certificate active in Entra, then test with a normal user.

```
# No gcloud command: SSO profiles live in the Google Admin console (or the Cloud Identity API).
```

### Amazon Web Services

1. IAM Identity Center > Settings > Identity source > Actions > Manage authentication: upload the new Federation Metadata XML.
2. Do it in the same window as activating the new certificate in Entra, then test the access portal.

```
aws sso-admin list-instances
```

## 10. Who deleted it? Find it in the audit log

_After any unexplained change or outage._

### Microsoft Azure

1. Monitor > Activity log (or the resource group's Activity log): filter on Delete operations and the time; "Event initiated by" shows who.
2. Blob deletes are data operations: they appear only in resource logs (StorageDelete) if diagnostic settings were set up beforehand.

```
az monitor activity-log list --resource-group rg-finance-archive-prod-uksouth --offset 7d --query "[?contains(operationName.value, 'delete')].{when:eventTimestamp, who:caller, what:operationName.value}" -o table
```

### Google Cloud

1. Logging > Logs Explorer: protoPayload.methodName="storage.buckets.delete". Admin Activity logs are always on.
2. Object deletes are Data Access logs, off by default for Cloud Storage: turn them on for buckets that matter.

```
gcloud logging read 'protoPayload.methodName="storage.buckets.delete"' --project=fin-archive-prod-uk --freshness=7d --format="table(timestamp,protoPayload.authenticationInfo.principalEmail)"
```

### Amazon Web Services

1. CloudTrail > Event history: event name DeleteBucket (the last 90 days of management events).
2. Object deletes are data events: they are recorded only if a trail logs S3 data events.

```
aws cloudtrail lookup-events --lookup-attributes AttributeKey=EventName,AttributeValue=DeleteBucket --region eu-west-2
```

## The admin rhythm

**Every day**

- Work the request queue with the runbooks.
- Check security alerts: Defender for Cloud, Security Command Center, GuardDuty or Security Hub.
- Glance at failed provisioning in Entra (AWS and Google Cloud apps).

**Every week**

- Public storage and open firewall rules: anything new?
- Cost reports by cost centre: any jumps?
- Unused or old access keys and service account keys.

**Every month**

- Patch and image updates for anything you run.
- Restore test: bring back one file from soft delete or backup.
- Certificates, SCIM tokens and secrets expiring in the next 90 days.

**Every quarter**

- Access review: admin roles, guests, external accounts.
- Break-glass account test and password check.
- Policy compliance: what is in audit mode that should now deny?
