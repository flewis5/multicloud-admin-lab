# 8/24 Elite Cloud Admin Lab: Azure command line

Names follow the UK version of the lab (UK South, contoso.co.uk). Switch the lab to the US for East US names.

14 tasks with az, from your first command to expert. In the lab each one is checked like a reviewer would: right command, right flags, safe values. Try them there before reading the answers. [Back to the Azure track](README.md).

## Basic

### Point the CLI at production

You have signed in with az login. Make sub-prod the active subscription, so the commands that follow run against production.

```
az account set --subscription sub-prod
```

> Check where you are before every change: az account show. Running a command in the wrong subscription is a classic way to break production.

### Create a tagged resource group

Create the resource group rg-finance-archive-prod-uksouth in UK South (uksouth), tagged env=prod, owner=finance and costcentre=FIN01.

```
az group create --name rg-finance-archive-prod-uksouth --location uksouth --tags env=prod owner=finance costcentre=FIN01
```

> Tags on the group are not inherited by the resources inside it: assign the "Inherit a tag from the resource group if missing" policy to copy them down.

### Close anonymous access on an old account

A security scan flags stlegacyfiles01 in rg-legacy: it still allows anonymous blob access. Turn that off for the whole account.

```
az storage account update --name stlegacyfiles01 --resource-group rg-legacy --allow-blob-public-access false
```

> This overrides every container's public setting at once. Check first whether a website or partner depended on it, and use the built-in policy "Storage account public access should be disallowed" so it cannot come back.

### Check who has access

Priya Shah says she cannot open the archive. List every role assignment she has, in every scope, as a table.

```
az role assignment list --assignee priya.shah@contoso.co.uk --all --output table
```

> Add --include-groups to include roles she gets through group membership: most access comes that way.

## Intermediate

### Create a secure storage account

In rg-finance-archive-prod-uksouth, create the StorageV2 account stfinarchproduk01 in uksouth: zone-redundant, no anonymous access, no account keys (Entra ID only) and TLS 1.2 at least.

```
az storage account create --name stfinarchproduk01 --resource-group rg-finance-archive-prod-uksouth --location uksouth --sku Standard_ZRS --kind StorageV2 --min-tls-version TLS1_2 --allow-blob-public-access false --allow-shared-key-access false --https-only true
```

> Before turning off key access on an existing account, check nothing still uses the keys: Azure Monitor shows requests by authorisation type.

### Let Finance read the files

Give the Finance-Analysts group (object ID aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee) read access to the files in stfinarchprod01 only. The subscription ID is 11111111-2222-3333-4444-555555555555 and the group is rg-finance-archive-prod-uksouth.

```
az role assignment create --assignee-object-id aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee --assignee-principal-type Group --role "Storage Blob Data Reader" --scope /subscriptions/11111111-2222-3333-4444-555555555555/resourceGroups/rg-finance-archive-prod-uksouth/providers/Microsoft.Storage/storageAccounts/stfinarchprod01
```

> Analysts who browse in the portal also need Reader on the account to see it, and the portal must use Entra authorisation for files.

### Stop the group being deleted

Put a delete lock called no-delete on rg-finance-archive-prod-uksouth, so nobody can delete it or anything in it by accident.

```
az lock create --name no-delete --lock-type CanNotDelete --resource-group rg-finance-archive-prod-uksouth
```

> Locks apply to everyone, including Owners. Removing one is a deliberate act that appears in the activity log.

### Allow RDP only from Bastion

On nsg-snet-servers in rg-finance-net-prod, add an inbound rule allow-rdp-from-bastion at priority 100 that allows TCP 3389 only from AzureBastionSubnet (10.20.3.0/26).

```
az network nsg rule create --resource-group rg-finance-net-prod --nsg-name nsg-snet-servers --name allow-rdp-from-bastion --priority 100 --direction Inbound --access Allow --protocol Tcp --source-address-prefixes 10.20.3.0/26 --destination-port-ranges 3389
```

> Lower priority numbers are processed first. Allow what is needed below 4096 and let the default DenyAllInBound rule at 65500 catch everything else.

### Create a key vault that cannot be purged

Create the key vault kv-finance-prod-uk01 in rg-finance-archive-prod-uksouth, in uksouth, with Azure RBAC, purge protection on and 90 days of soft delete.

```
az keyvault create --name kv-finance-prod-uk01 --resource-group rg-finance-archive-prod-uksouth --location uksouth --enable-rbac-authorization true --enable-purge-protection true --retention-days 90
```

> The retention period cannot be changed later, and purge protection cannot be turned off. Azure RBAC is the default for new vaults from API version 2026-02-01.

## Advanced

### Make deletes recoverable

On stfinarchproduk01 (in rg-finance-archive-prod-uksouth), keep deleted blobs for 14 days and turn on versioning.

```
az storage account blob-service-properties update --account-name stfinarchproduk01 --resource-group rg-finance-archive-prod-uksouth --enable-delete-retention true --delete-retention-days 14 --enable-versioning true
```

> Add --enable-container-delete-retention true --container-delete-retention-days 14 to protect whole containers too.

### Share one file safely for three days

Today is 11 December 2026 in this lab. An auditor needs contract-0142.pdf from the contracts container in stfinarchprod01 for three days. Create a read-only SAS signed with your Entra ID (a user delegation SAS), HTTPS only.

```
az storage blob generate-sas --account-name stfinarchprod01 --container-name contracts --name contract-0142.pdf --permissions r --expiry 2026-12-14T17:00Z --auth-mode login --as-user --https-only
```

> A user delegation SAS lasts 7 days at most and dies with the key that signed it. Account-key SAS tokens stop working when key access is turned off, which is one more reason to turn it off.

### Let the app read its secrets, and nothing else

Give the app's managed identity (object ID 22222222-3333-4444-5555-666666666666) the Key Vault Secrets User role on the vault kv-finance-prod-uk01 only, not the resource group.

```
az role assignment create --assignee-object-id 22222222-3333-4444-5555-666666666666 --assignee-principal-type ServicePrincipal --role "Key Vault Secrets User" --scope /subscriptions/11111111-2222-3333-4444-555555555555/resourceGroups/rg-finance-archive-prod-uksouth/providers/Microsoft.KeyVault/vaults/kv-finance-prod-uk01
```

> Secrets User reads secret values; Secrets Officer manages them; Key Vault Reader sees names only. Role assignments can take a few minutes to apply.

## Expert

### Test a guardrail before it bites

Assign the built-in Allowed locations policy (definition e56962a6-4747-49cd-b67b-bf8b01975c4c) to sub-prod, allowing only uksouth and ukwest, in audit-only mode first, so nothing is blocked until you have read the compliance results.

```
az policy assignment create --name allowed-locations --policy e56962a6-4747-49cd-b67b-bf8b01975c4c --scope /subscriptions/11111111-2222-3333-4444-555555555555 --params '{"listOfAllowedLocations":{"value":["uksouth","ukwest"]}}' --enforcement-mode DoNotEnforce
```

> DoNotEnforce evaluates and reports, but denies nothing. Read the compliance results, fix what would break, then set the enforcement mode back to Default.

### Make the platform group eligible for Owner

There is no az command for PIM, so call Azure Resource Manager directly. Make the Azure-Platform-Admins group eligible for Owner on sub-prod for a year: send a PUT with az rest to a new roleEligibilityScheduleRequests resource (API version 2020-10-01), with the request body in eligible.json.

```
az rest --method put --url "https://management.azure.com/subscriptions/11111111-2222-3333-4444-555555555555/providers/Microsoft.Authorization/roleEligibilityScheduleRequests/3f2c1a9e-7b4d-4e8a-9c6f-2d1b5a7e9c30?api-version=2020-10-01" --body @eligible.json
```

> eligible.json names the group, the Owner role definition, requestType AdminAssign and a schedule that ends after a year. The same API family covers activations (roleAssignmentScheduleRequests) and role settings (roleManagementPolicies).

## Cheat sheet

**Sign in (MFA required for Azure CLI)**

```
az login
```

**Subscriptions**

```
az account list -o table
az account set --subscription <name>
```

**Find a command**

```
az find "storage account"
az storage account create --help
```

**Query and format**

```
az storage account list --query "[].{name:name, sku:sku.name}" -o table
```

**Delete with care**

```
az group delete --name <rg>   (asks you to confirm)
```

**Network rules**

```
az network nsg rule list --nsg-name <nsg> -g <rg> -o table
```

**Audit before you deny**

```
az policy assignment create ... --enforcement-mode DoNotEnforce
```

**Anything else in Azure Resource Manager**

```
az rest --method get --url "https://management.azure.com/subscriptions/<id>?api-version=2022-12-01"
```

## Before you run it for real

- Check where you are first: az account show.
- Azure requires MFA for the CLI and PowerShell: sign in interactively, and give automation a managed identity or workload identity instead.
- Azure Cloud Shell has the CLI installed and signed in as you.
