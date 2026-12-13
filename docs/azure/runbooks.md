# 8/24 Elite Cloud Admin Lab: Azure day-to-day runbooks

Set for the United Kingdom (UK South). Replace the example names with your own.

## 1. A new starter needs read access to the Finance archive

_Daily: the most common request._

### In the Azure portal

1. Entra admin center > Groups > Finance-Azure-Readers > Members > Add members: the new starter.
2. Check the group's roles: storage account > Access control (IAM) > Role assignments should show Reader and Storage Blob Data Reader.
3. Ask them to sign out and in again: new group memberships reach their token at the next sign-in.

### On the command line

```
az ad group member add --group Finance-Azure-Readers --member-id <user-object-id>
az role assignment list --scope <storage-account-resource-id> -o table
```

## 2. A leaver: remove all their access today

_Whenever HR says so, the same day._

### In the Azure portal

1. Entra admin center > Users > the leaver > Edit properties > Account enabled: off.
2. Same user > Revoke sessions.
3. Remove them from admin and access groups, their eligible PIM assignments, and any direct Azure role assignments (search their name in Access control (IAM)).
4. Rotate storage account keys or shared secrets they knew.

### On the command line

```
Update-MgUser -UserId sam.reid@contoso.co.uk -AccountEnabled:$false
Revoke-MgUserSignInSession -UserId sam.reid@contoso.co.uk
az role assignment list --assignee sam.reid@contoso.co.uk --all -o table
az storage account keys renew --account-name stfinarchprod01 --resource-group rg-finance-archive-prod-uksouth --key primary
```

## 3. Storage was made public: find it and fix it

_The moment an alert or scan flags it._

### In the Azure portal

1. Defender for Cloud recommendations, or Policy > Compliance for "Storage account public access should be disallowed".
2. Storage account > Settings > Configuration > Allow Blob anonymous access: Disabled > Save.
3. Assign that policy with the Deny effect so it cannot come back.

### On the command line

```
az storage account list --query "[?allowBlobPublicAccess].name" -o tsv
az storage account update --name <account> --resource-group <rg> --allow-blob-public-access false
```

## 4. Restore a deleted file

_Weekly, and always urgent._

### In the Azure portal

1. Storage account > Containers > the container > turn on Show deleted blobs.
2. Select the file > Undelete. With versioning, pick an earlier version instead and make it current.

### On the command line

```
az storage blob list --account-name stfinarchprod01 --container-name contracts --include d --auth-mode login -o table
az storage blob undelete --account-name stfinarchprod01 --container-name contracts --name contract-0142.pdf --auth-mode login
```

## 5. Share one file with an auditor for three days

_Instead of ever making storage public._

### In the Azure portal

1. Storage account > Containers > contracts > the file > Generate SAS.
2. Signing method: User delegation key. Permissions: Read. Expiry: three days. Allowed protocols: HTTPS only. Generate.
3. Send the link securely. A user delegation SAS lasts 7 days at most.

### On the command line

```
az storage blob generate-sas --account-name stfinarchprod01 --container-name contracts --name contract-0142.pdf --permissions r --expiry <date-3-days-ahead>T17:00Z --auth-mode login --as-user --https-only
```

## 6. Quarterly access review: who has admin?

_Every quarter, and before any audit._

### In the Azure portal

1. Each subscription > Access control (IAM) > Role assignments: filter by Owner and User Access Administrator.
2. Entra > Roles and administrators > Global Administrator: active members and eligible PIM assignments.
3. Remove what is not justified and record each decision. Access reviews in Entra ID Governance can run this for you.

### On the command line

```
az role assignment list --all --role Owner --query "[].{who:principalName, scope:scope}" -o table
```

## 7. Create a new environment for a project

_Each new project or team._

### In the Azure portal

1. Resource groups > Create: the right subscription, a name such as rg-<app>-<env>-<region>, and the region.
2. Tags: env, owner, costcentre.
3. Access control (IAM): the team's group at the resource group scope.
4. Production: a delete lock and a budget.

### On the command line

```
az group create --name rg-payroll-dev-uksouth --location uksouth --tags env=dev owner=payroll costcentre=PAY01
az role assignment create --assignee-object-id <team-group-id> --assignee-principal-type Group --role Contributor --resource-group rg-payroll-dev-uksouth
```

## 8. A budget alert fired: what is costing money?

_As soon as the alert lands._

### In the Azure portal

1. Cost Management > Cost analysis: group by resource, then by the costcentre tag; switch to daily costs to find the jump.
2. Advisor > Cost: idle and oversized resources.
3. Ask the owner before stopping or resizing anything.

### On the command line

```
az monitor activity-log list --resource-group <rg> --offset 7d --query "[?contains(operationName.value, 'write')].{when:eventTimestamp, who:caller, what:operationName.value}" -o table
```

## 9. Elevate for a change: admin rights just in time

_Before any change that needs admin rights, and no earlier than you need them._

### In the Azure portal

1. Microsoft Entra admin center > ID Governance > Privileged Identity Management > My roles > Azure resources > Eligible assignments.
2. Owner on sub-prod > Activate: the duration, your reason and the change number, then complete MFA.
3. Wait for approval if the role needs it, do the change, then Deactivate rather than waiting for it to expire.

### On the command line

```
# PIM has no az commands: activate in the portal, or call Azure Resource Manager with az rest.
# activate.json: requestType SelfActivate, your principal ID, the Owner role definition, a justification and a duration.
az rest --method put --url "https://management.azure.com/subscriptions/<subscription-id>/providers/Microsoft.Authorization/roleAssignmentScheduleRequests/<new-guid>?api-version=2020-10-01" --body @activate.json
```

## 10. Who deleted it? Find it in the audit log

_After any unexplained change or outage._

### In the Azure portal

1. Monitor > Activity log (or the resource group's Activity log): filter on Delete operations and the time; "Event initiated by" shows who.
2. Blob deletes are data operations: they appear only in resource logs (StorageDelete) if diagnostic settings were set up beforehand.

### On the command line

```
az monitor activity-log list --resource-group rg-finance-archive-prod-uksouth --offset 7d --query "[?contains(operationName.value, 'delete')].{when:eventTimestamp, who:caller, what:operationName.value}" -o table
```

## The admin rhythm

**Every day**

- Work the request queue with the runbooks.
- Check Defender for Cloud alerts and the risky sign-in reports in Entra ID.
- Look at yesterday's PIM activations: any you cannot explain?

**Every week**

- Public storage and open network security group rules: anything new?
- Cost Management by cost centre tag: any jumps?
- Storage account keys and app secrets nobody has rotated.

**Every month**

- Patches from Azure Update Manager, and images for anything you build.
- A restore test: one file from soft delete, one VM from Azure Backup.
- Certificates and Key Vault secrets expiring in the next 90 days.

**Every quarter**

- Access review: Owner, User Access Administrator, guests and eligible PIM assignments.
- Break-glass account test and FIDO2 key check.
- Policy compliance: what is in DoNotEnforce mode that should now deny?

[Back to the Azure track](README.md).
