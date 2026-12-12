# 8/24 Elite Multi-Cloud Admin Lab: fault tickets, with answers

Names follow the UK version of the lab (UK South, London and eu-west-2, contoso.co.uk). Switch the lab to the US for East US, us-east1 and us-east-1 names.

Thirty support cases based on common real-world faults, ten for each cloud track. Try them in the lab first: this file gives the cause and the fix.

## Azure

### 1. She can see the storage account but not the files

_Access, Basic._

> Priya can see stfinarchprod01 in the Azure portal, but opening the contracts container says she does not have permission.

Evidence:

```
$ az role assignment list --assignee priya.shah@contoso.co.uk --all --include-groups -o table
Role     Scope
Reader   /subscriptions/.../resourceGroups/rg-finance-archive-prod-uksouth

Portal: "You do not have permissions to list the data using your user account with Microsoft Entra ID."
Storage account: Allow storage account key access = Disabled
```

**Why can she not open the files?** Reader lets her see the account, but reading blobs needs a data role such as Storage Blob Data Reader.

Management roles act on the resource; data roles act on the files. With key access disabled, the portal must use her own identity, so she needs a data role. Owner would be far too much.

**Fix in the console:** Storage account > Access control (IAM) > Add > Add role assignment > Storage Blob Data Reader > assign it to the Finance-Analysts group, at the storage account (or just the container).

**Fix on the command line:**

```
az role assignment create --assignee-object-id <finance-analysts-group-id> --assignee-principal-type Group --role "Storage Blob Data Reader" --scope <storage-account-resource-id>
```

### 2. The overnight export broke after a security change

_Storage, Intermediate._

> Since security changed a storage setting yesterday, the overnight export job fails every time.

Evidence:

```
Job log 02:00
Status: 403 (Key based authentication is not permitted on this storage account.)
ErrorCode: KeyBasedAuthenticationNotPermitted

Activity log, yesterday 09:14: Microsoft.Storage/storageAccounts/write by security@contoso.co.uk: allowSharedKeyAccess = false
Job config: DefaultEndpointsProtocol=https;AccountName=stfinarchprod01;AccountKey=****
```

**What is the right fix?** Give the job a managed identity with a data role, and drop the connection string.

The job signs in with the account key, which is now refused. Turning keys back on reopens the risk. A managed identity with Storage Blob Data Contributor has no secret to leak.

**Fix in the console:** On the job's host (VM, App Service or Function) > Identity > System assigned: On. Storage account > Access control (IAM) > Add role assignment > Storage Blob Data Contributor > Managed identity > the job. Then point the job at the account URL with DefaultAzureCredential instead of a connection string.

**Fix on the command line:**

```
az role assignment create --assignee-object-id <job-identity-principal-id> --assignee-principal-type ServicePrincipal --role "Storage Blob Data Contributor" --scope <storage-account-resource-id>
```

### 3. Owner cannot delete a resource group

_Governance and cost, Basic._

> I need to delete rg-old-migration and Azure will not let me, even though I am Owner.

Evidence:

```
$ az group delete --name rg-old-migration
(ScopeLocked) The scope '/subscriptions/.../resourceGroups/rg-old-migration' cannot perform delete operation because following scope(s) are locked: '/subscriptions/.../resourceGroups/rg-old-migration'. Please remove the lock and try again.
```

**What is stopping the delete?** A delete lock on the group, which applies even to Owners.

Locks override role permissions. Find out why it was locked, get approval, remove the lock, delete, and record it.

**Fix in the console:** Resource group > Settings > Locks > delete the lock (after approval) > Overview > Delete resource group.

**Fix on the command line:**

```
az lock list --resource-group rg-old-migration -o table
az lock delete --name <lock-name> --resource-group rg-old-migration
az group delete --name rg-old-migration
```

### 4. A deployment fails before it starts

_Governance and cost, Intermediate._

> My Bicep deployment fails as soon as it starts. The same template worked in the sandbox last week.

Evidence:

```
Status: Failed
Code: RequestDisallowedByPolicy
Message: Resource 'stmktgassets01' was disallowed by policy. Policy identifiers: '[{"policyAssignment":{"name":"Allowed locations", ...}}]'
Template parameter: location = 'westeurope'
```

**What should happen next?** Deploy to an allowed region such as UK South, or request a documented, time-limited exemption.

An Azure Policy deny applies whatever your role, Owner included. Fix the template, or ask the policy owner for an exemption with a reason and an expiry date.

**Fix in the console:** Policy > Assignments > Allowed locations: check the allowed list. For a genuine need: Policy > Exemptions > Create exemption, with an expiry date.

**Fix on the command line:**

```
az deployment group create --resource-group rg-marketing-prod-uksouth --template-file main.bicep --parameters location=uksouth
```

### 5. Half the archive cost has no cost centre

_Governance and cost, Basic._

> Finance says most of the archive cost shows as untagged in Cost Management, even though we tagged the resource group.

Evidence:

```
rg-finance-archive-prod-uksouth tags: costcentre=FIN01, env=prod
stfinarchprod01 tags: (none)
Cost analysis, grouped by tag costcentre: FIN01 £120, untagged £410
```

**Why is the storage account untagged?** Tags on a resource group are not inherited by the resources inside it.

Tags never flow down by themselves. Assign the built-in policy "Inherit a tag from the resource group if missing" and run a remediation task for existing resources. For cost reports alone, Cost Management also has a tag inheritance setting (Enterprise Agreement and Microsoft Customer Agreement accounts) that copies resource group and subscription tags onto usage records.

**Fix in the console:** Policy > Definitions > "Inherit a tag from the resource group if missing" > Assign > scope: the subscription > tag name: costcentre > Remediation: create a remediation task.

**Fix on the command line:**

```
az resource tag --ids <storage-account-resource-id> --tags costcentre=FIN01 env=prod owner=finance --is-incremental
```

### 6. A new starter has no mailbox

_Identity, Basic._

> Priya started today. Outlook says she has no mailbox, and Teams will not open.

Evidence:

```
Priya: member of Licence-M365-E3 (group-based licensing)
Licence-M365-E3 > Licenses: 1 user with licence errors
Priya, licence state: Error, "Not enough licenses"
Tenant: Microsoft 365 E3, 120 purchased, 120 assigned
```

**What is the cause?** Every licence is in use, so the group could not give her one.

Group-based licensing assigns in the background; when the tenant runs out, members are left in an error state. Free a licence from a leaver or buy one; the group then reprocesses her.

**Fix in the console:** Microsoft 365 admin center > Billing > Licenses: buy one, or remove a licence from a leaver's account. Then check the group's licence errors have cleared.

**Fix on the command line:**

```
# Microsoft Graph PowerShell: how many licences are free?
Get-MgSubscribedSku | Select-Object SkuPartNumber, ConsumedUnits, @{n="Purchased";e={$_.PrepaidUnits.Enabled}}
```

### 7. Bastion will not deploy

_Network, Basic._

> I tried to add Azure Bastion to vnet-finance-prod and the portal will not let me create it.

Evidence:

```
Bastion > Create
Virtual network: vnet-finance-prod (10.20.0.0/16)
Subnets: snet-servers 10.20.1.0/24, bastion 10.20.3.0/27
Validation: the virtual network needs a subnet named AzureBastionSubnet, /26 or larger.
```

**What needs to change?** A subnet named exactly AzureBastionSubnet, /26 or larger.

Bastion deploys into its own dedicated subnet. The name must be exactly AzureBastionSubnet and the prefix /26 or larger: a subnet called "bastion", or a /27, will not do.

**Fix in the console:** Virtual network > Subnets > + Subnet: name AzureBastionSubnet, range 10.20.3.0/26 > Save. Then Bastion > Create.

**Fix on the command line:**

```
az network vnet subnet create --resource-group rg-finance-net-prod --vnet-name vnet-finance-prod --name AzureBastionSubnet --address-prefixes 10.20.3.0/26
```

### 8. The new server cannot reach Windows Update

_Network, Intermediate._

> A server we built this week in the new virtual network cannot download updates or reach any website. Servers in the old network are fine.

Evidence:

```
PS> Test-NetConnection download.windowsupdate.com -Port 443
WARNING: TCP connect to download.windowsupdate.com:443 failed

Subnet snet-servers (created May 2026): Default outbound access: Disabled (private subnet)
NAT gateway: none   Public IP: none   Load balancer: none
NSG outbound: default rules (AllowInternetOutBound at 65001)
```

**Why can the new server not get out?** The subnet is private by default and has no explicit outbound method.

Virtual networks created after 31 March 2026 have private subnets by default: no implicit internet access. Add an explicit way out, such as a NAT gateway on the subnet. The old network still uses default outbound access, which Azure is retiring.

**Fix in the console:** NAT gateways > Create: add a static public IP, then Subnets > snet-servers > Create. Updates work within a minute.

**Fix on the command line:**

```
az network public-ip create --resource-group rg-finance-net-prod --name pip-ng-finance --sku Standard
az network nat gateway create --resource-group rg-finance-net-prod --name ng-finance-prod --public-ip-addresses pip-ng-finance
az network vnet subnet update --resource-group rg-finance-net-prod --vnet-name vnet-finance-prod --name snet-servers --nat-gateway ng-finance-prod
```

### 9. The app is forbidden after the vault was rebuilt

_Secrets, Intermediate._

> We rebuilt the key vault from our template last night with the new API version. The template still gives the app's managed identity an access policy, but every read now fails.

Evidence:

```
Status: 403 Forbidden
Message: Caller is not authorized to perform action on resource.
Action: Microsoft.KeyVault/vaults/secrets/getSecret/action

kv-finance-prod: enableRbacAuthorization = true (created with API version 2026-02-01)
Access policies in the template: app-finance (Get, List)
```

**Why is the app forbidden?** The vault now uses Azure RBAC, so the access policies are ignored and the identity has no role.

From API version 2026-02-01, new vaults use Azure RBAC unless you say otherwise, and with RBAC on, access policies have no effect. Give the identity Key Vault Secrets User on the vault, and set the model in the template on purpose.

**Fix in the console:** Key vault > Access control (IAM) > Add role assignment: Key Vault Secrets User > Managed identity: app-finance > Review + assign.

**Fix on the command line:**

```
az role assignment create --assignee-object-id <app-object-id> --assignee-principal-type ServicePrincipal --role "Key Vault Secrets User" --scope $(az keyvault show --name kv-finance-prod-uk01 --query id -o tsv)
```

### 10. We cannot reuse the key vault name

_Secrets, Advanced._

> We deleted kv-finance-test yesterday to start again. Creating it now fails because the name is in use, but there is no such vault in our subscription.

Evidence:

```
$ az keyvault create --name kv-finance-test --resource-group rg-finance-test --location uksouth
(VaultAlreadyExists) The vault name 'kv-finance-test' is already in use. ... a vault with the same name was recently deleted but not purged ...
```

**What is going on?** The deleted vault is still soft-deleted, and it keeps its name.

A deleted vault stays recoverable for its retention period, and keeps its name until then. Recover it, or, if purge protection is off and you are sure, purge it. With purge protection on, wait out the retention period or choose another name.

**Fix in the console:** Key vaults > Manage deleted vaults > kv-finance-test > Recover (or Purge, if purge protection is off and the change is approved).

**Fix on the command line:**

```
az keyvault list-deleted -o table
az keyvault recover --name kv-finance-test
# only without purge protection, after approval:
az keyvault purge --name kv-finance-test
```

## Google Cloud

### 11. Cannot make a bucket public for a supplier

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

### 12. Bucket creation refused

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

### 13. A Viewer downloaded a contract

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

### 14. A vendor tool wants a service account key

_Governance and cost, Intermediate._

> A vendor's backup tool needs a JSON key for a service account. Creating the key fails.

Evidence:

```
$ gcloud iam service-accounts keys create key.json --iam-account=backup@fin-archive-prod-uk.iam.gserviceaccount.com
ERROR: (gcloud.iam.service-accounts.keys.create) FAILED_PRECONDITION: Key creation is not allowed on this service account.
  type: constraints/iam.disableServiceAccountKeyCreation
```

**What is the best way forward?** Use workload identity federation, or run the tool on Google Cloud with an attached service account, so no key is needed.

Keys are long-lived secrets that leak. A tool outside Google Cloud can swap its own identity (from AWS, Azure, or any OIDC or SAML provider) for short-lived tokens through workload identity federation. An exception is a last resort: one project, time-limited, approved.

**Fix in the console:** IAM & Admin > Workload Identity Federation > Create pool > add a provider for the vendor's identity > grant the pool permission to use the service account.

**Fix on the command line:**

```
gcloud iam workload-identity-pools create vendor-pool --location=global --display-name="Vendor backup"
```

### 15. A project was deleted by mistake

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

### 16. Entra signs them in, Google cannot find them

_SSO and provisioning, Advanced._

> Users are sent to Entra and sign in fine, then Google says it cannot find their account. Provisioning shows them as created.

Evidence:

```
Entra provisioning app (Google Cloud Provisioning): userPrincipalName is mapped from mail; created priya.shah@contoso.co.uk
Entra SSO app (Google Cloud): Unique User Identifier (Name ID) = user.userprincipalname
Priya's UPN: priya.shah@contoso.onmicrosoft.com   mail: priya.shah@contoso.co.uk
```

**What is wrong?** Provisioning matches by email but SSO sends the UPN, so the Name ID matches no Cloud Identity user.

Both apps must identify users the same way: by UPN or by email. Here the UPN is the onmicrosoft.com address, so send user.mail as the Name ID, or fix the UPNs.

**Fix in the console:** Entra > Google Cloud (SSO app) > Single sign-on > Attributes & Claims > Unique User Identifier: user.mail > Save. Test with a normal user, never a super admin.

**Fix on the command line:**

```
# Microsoft Graph PowerShell: users whose UPN and mail differ
Get-MgUser -All -Property UserPrincipalName,Mail | Where-Object { $_.UserPrincipalName -ne $_.Mail }
```

### 17. SSH through IAP fails for every VM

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

### 18. The batch job cannot reach Cloud Storage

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

### 19. The Cloud Run service cannot read its secret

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

### 20. A web server could have deleted the database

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

## AWS

### 21. create-bucket fails with a location error

_Command line, Basic._

> Creating a bucket for the Dublin office fails with an error about a location constraint.

Evidence:

```
$ aws s3api create-bucket --bucket contoso-dublin-shared-111122223333 --region eu-west-1
An error occurred (IllegalLocationConstraintException) when calling the CreateBucket operation: The unspecified location constraint is incompatible for the region specific endpoint this request was sent to.
```

**What is missing?** Outside us-east-1, create-bucket needs --create-bucket-configuration LocationConstraint=eu-west-1.

us-east-1 is the only region where you leave the location constraint out. Everywhere else, state it, matching --region.

**Fix in the console:** S3 > Create bucket > AWS Region: Europe (Ireland) eu-west-1. The console sets the constraint for you.

**Fix on the command line:**

```
aws s3api create-bucket --bucket contoso-dublin-shared-111122223333 --region eu-west-1 --create-bucket-configuration LocationConstraint=eu-west-1
```

### 22. Full S3 access, still Access Denied

_Access, Intermediate._

> Our data engineer has AmazonS3FullAccess but gets Access Denied downloading any file from the archive bucket.

Evidence:

```
$ aws s3 cp s3://contoso-fin-archive-111122223333-eu-west-2/contracts/contract-0142.pdf .
An error occurred (AccessDenied) when calling the GetObject operation: User: arn:aws:sts::111122223333:assumed-role/AWSReservedSSO_DataEngineer_.../sam is not authorized to perform: kms:Decrypt on resource: arn:aws:kms:eu-west-2:111122223333:key/... because no identity-based policy allows the kms:Decrypt action

Bucket default encryption: SSE-KMS with alias/finance-archive
```

**Why is access denied?** The objects are encrypted with a KMS key, and reading them also needs kms:Decrypt on that key.

With SSE-KMS, reading needs permission on the key as well as the bucket. That is the point: the key is a second gate that security controls.

**Fix in the console:** IAM Identity Center > Permission sets > DataEngineer > add an inline policy allowing kms:Decrypt on the alias/finance-archive key ARN, if security approves. Check the key policy lets the account grant it.

**Fix on the command line:**

```
aws kms describe-key --key-id alias/finance-archive --query KeyMetadata.Arn --output text
```

### 23. Cannot save a public bucket policy

_Storage, Basic._

> Saving a bucket policy so the website images are public fails with Access Denied, even though I am an administrator.

Evidence:

```
PutBucketPolicy: Access Denied
Policy: { "Effect": "Allow", "Principal": "*", "Action": "s3:GetObject", "Resource": "arn:aws:s3:::contoso-web-images/*" }
Block Public Access (bucket): all four settings On
```

**Why does it fail?** Block Public Access rejects public bucket policies.

BlockPublicPolicy refuses any policy that would make the bucket public. For website images, serve them through CloudFront with origin access control and keep the bucket private.

**Fix in the console:** CloudFront > Create distribution > Origin: the bucket > Origin access: Origin access control settings (recommended) > copy the bucket policy CloudFront gives you into the bucket. Keep Block Public Access on.

**Fix on the command line:**

```
aws s3api get-public-access-block --bucket contoso-web-images
```

### 24. A three-day link died after an hour

_Storage, Advanced._

> I sent an auditor a presigned link valid for three days. They say it stopped working after an hour.

Evidence:

```
$ aws s3 presign s3://contoso-fin-archive-111122223333-eu-west-2/contracts/contract-0142.pdf --expires-in 259200 --profile finance-prod
(profile finance-prod: IAM Identity Center, permission set session duration 1 hour)

Auditor, 75 minutes later: <Error><Code>ExpiredToken</Code><Message>The provided token has expired.</Message></Error>
```

**Why did it stop early?** A presigned URL dies when the credentials that signed it expire, and the SSO session lasted one hour.

The URL lives only as long as the credentials that signed it: up to 7 days with an IAM user's keys, but only the session length with temporary credentials. For days-long sharing use a purpose-built route, such as CloudFront signed URLs, rather than a long-lived IAM user.

**Fix in the console:** Send a fresh link when it is needed, or set up CloudFront signed URLs for the auditor folder.

**Fix on the command line:**

```
aws s3 presign s3://contoso-fin-archive-111122223333-eu-west-2/contracts/contract-0142.pdf --expires-in 3600 --profile finance-prod
```

### 25. New engineers get "user not found" in AWS

_SSO and provisioning, Intermediate._

> Priya was added to AWS-Developers on Monday. The AWS access portal still cannot find her.

Evidence:

```
Entra > AWS IAM Identity Center > Users and groups: AWS-Users (group)
AWS-Users members: AWS-Developers (group), AWS-Finance-Readers (group)
Provisioning logs: 0 users created this cycle
IAM Identity Center > Users: priya.shah@contoso.co.uk not found
```

**Why is Priya missing?** Nested groups are not provisioned: only direct members of assigned groups reach Identity Center.

Provisioning to IAM Identity Center does not unpack nested groups. Assign the team groups to the app directly.

**Fix in the console:** Entra > Enterprise applications > AWS IAM Identity Center > Users and groups > Add user/group: add AWS-Developers and AWS-Finance-Readers directly, remove AWS-Users. Then Provisioning > Provision on demand to test with Priya.

**Fix on the command line:**

```
# Microsoft Graph PowerShell: who is directly in the group?
Get-MgGroupMember -GroupId <AWS-Developers-group-id> -All | Select-Object Id
```

### 26. One user fails to provision

_SSO and provisioning, Advanced._

> Everyone in AWS-Platform-Admins was provisioned to AWS except Tom.

Evidence:

```
Provisioning log: Failure
User: tom.reid@contoso.co.uk
Error: ValidationException: Currently list attributes only allow single item
Attributes sent: phoneNumbers[type eq "work"].value, phoneNumbers[type eq "mobile"].value
```

**How do you fix it?** Remove one of the two phone number mappings, so only one value is sent.

IAM Identity Center accepts one value per attribute. Tom has both a work and a mobile number, so two values are sent as a list, which fails.

**Fix in the console:** Entra > Enterprise applications > AWS IAM Identity Center > Provisioning > Mappings > Provision Microsoft Entra ID Users > delete the mobile (or work) phone mapping > Save > Provision on demand for Tom.

**Fix on the command line:**

```
# No command needed: it is a mapping change in Entra provisioning.
```

### 27. Nobody can sign in to AWS this morning

_SSO and provisioning, Intermediate._

> Since 09:00 every AWS sign-in through the access portal fails with a SAML error.

Evidence:

```
AWS access portal: "Invalid SAML response"
Entra > AWS IAM Identity Center > Single sign-on > SAML Certificates: Status Expired (expired yesterday at 23:59)
Notification email: alex.former-admin@contoso.co.uk (left in 2025)
```

**What is the fix?** Create a new certificate in Entra, make it active, upload the new metadata to AWS, and send expiry emails to a team mailbox.

Entra signing certificates last three years by default and send warnings 60, 30 and 7 days before expiry, but only to the listed addresses. AWS must be given the new certificate through updated metadata.

**Fix in the console:** Entra > the app > Single sign-on > SAML Certificates > Edit > New Certificate > Save > Make certificate active > download the Federation Metadata XML. AWS: IAM Identity Center > Settings > Identity source > Actions > Manage authentication > upload the new IdP metadata. Add platform-team@contoso.co.uk to the notification emails.

**Fix on the command line:**

```
# Microsoft Graph PowerShell: when does each app's signing certificate expire?
Get-MgServicePrincipal -All -Property DisplayName,KeyCredentials | Where-Object { $_.KeyCredentials } | Select-Object DisplayName, @{n="Expires";e={($_.KeyCredentials | Sort-Object EndDateTime | Select-Object -Last 1).EndDateTime}}
```

### 28. Disabled at 15:02, still in AWS at 17:30

_Identity, Intermediate._

> Sam was disabled in Entra at 15:02. At 17:30 CloudTrail shows him deleting snapshots in production.

Evidence:

```
Entra: Account enabled = No (15:02)
IAM Identity Center: sam.reid@contoso.co.uk disabled by SCIM at 15:40
Permission set AdministratorAccess: session duration 12 hours
CloudTrail 17:30: DeleteSnapshot by assumed-role/AWSReservedSSO_AdministratorAccess_.../sam.reid@contoso.co.uk
```

**How was he still in?** His role session was issued before he was disabled and lasts the permission set's 12-hour session duration unless it is revoked.

Disabling someone stops new sign-ins, not role sessions already issued. AWS's method: a deny policy prepared in advance (usually an SCP) that you update with the leaver's Identity Center user ID, plus deleting their session in Identity Center. Shorter admin sessions shrink the window.

**Fix in the console:** IAM Identity Center > Users > sam.reid > copy the User ID > add it to the prepared deny SCP. Then the user's Active sessions tab > delete the session. Shorten the admin permission set's session duration to a few hours.

**Fix on the command line:**

```
aws identitystore get-user-id --identity-store-id d-9067abcd12 --alternate-identifier '{"UniqueAttribute":{"AttributePath":"userName","AttributeValue":"sam.reid@contoso.co.uk"}}'
```

### 29. The server never appears in Session Manager

_Compute, Intermediate._

> I launched fin-report-prod-01 in a private subnet with no key pair, as the standard says. It never shows up in Session Manager, so nobody can get in.

Evidence:

```
Systems Manager > Fleet Manager: 0 managed nodes
Instance fin-report-prod-01: IAM role: (none)
Subnet: private, route table: local route only (no NAT gateway, no VPC endpoints)
```

**What is missing?** An instance profile with AmazonSSMManagedInstanceCore, and a network path to the ssm, ssmmessages and ec2messages endpoints.

The SSM Agent signs in with the instance profile and calls three endpoints over HTTPS. From a private subnet that means a NAT gateway or interface endpoints for ssm, ssmmessages and ec2messages.

**Fix in the console:** EC2 > the instance > Actions > Security > Modify IAM role: fin-report-ssm. VPC > Endpoints > Create endpoint: com.amazonaws.eu-west-2.ssm, then ssmmessages and ec2messages, in the private subnets with private DNS on.

**Fix on the command line:**

```
aws ec2 associate-iam-instance-profile --instance-id i-0abc123def4567890 --iam-instance-profile Name=fin-report-ssm
aws ec2 create-vpc-endpoint --vpc-id vpc-0fin --vpc-endpoint-type Interface --service-name com.amazonaws.eu-west-2.ssm --subnet-ids subnet-0priv1 --private-dns-enabled
# repeat for com.amazonaws.eu-west-2.ssmmessages and com.amazonaws.eu-west-2.ec2messages
```

### 30. Allowed by the security group, still blocked

_Network, Advanced._

> The app servers cannot reach the database on port 5432, although the database security group allows 5432 from the app security group.

Evidence:

```
Reachability Analyzer: Not reachable
Blocking component: network ACL acl-0db (subnet-db)
  Inbound:  100 ALLOW tcp 5432 from 10.40.1.0/24
  Outbound: 100 DENY all to 0.0.0.0/0
Security group sg-db: inbound tcp 5432 from sg-app
```

**Why is the traffic blocked?** The network ACL is stateless: return traffic to the app servers' ephemeral ports needs an outbound allow.

Security groups are stateful, so replies are allowed automatically. Network ACLs are stateless: the replies to the app servers' ephemeral ports (1024 to 65535) must be allowed outbound, with a lower rule number than the deny.

**Fix in the console:** VPC > Network ACLs > acl-0db > Outbound rules > Edit: rule 90, allow TCP 1024-65535 to 10.40.1.0/24 > Save.

**Fix on the command line:**

```
aws ec2 create-network-acl-entry --network-acl-id acl-0db --egress --rule-number 90 --protocol tcp --port-range From=1024,To=65535 --cidr-block 10.40.1.0/24 --rule-action allow
```

