# 8/24 Elite Cloud Admin Lab: Azure fault tickets, with answers

Names follow the UK version of the lab (UK South, contoso.co.uk). Switch the lab to the US for East US names.

14 support cases based on common real-world faults. Try them in the lab first: this file gives the cause and the fix. [Back to the Azure track](README.md).

## Basic

### She can see the storage account but not the files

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

### Owner cannot delete a resource group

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

### Half the archive cost has no cost centre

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

### A new starter has no mailbox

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

### Bastion will not deploy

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

## Intermediate

### The overnight export broke after a security change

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

### A deployment fails before it starts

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

### The new server cannot reach Windows Update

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

### The app is forbidden after the vault was rebuilt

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

### Activation pending since 02:04

_Privileged access, Intermediate._

> Raj needs Owner to fix an outage. His PIM activation has said "Pending approval" for over an hour.

Evidence:

```
PIM > My requests: Owner, sub-prod, Pending approval, requested 02:04
Role settings: Require approval to activate = Yes
Approvers: tom.reid@contoso.co.uk
Tom Reid: out of office until Monday
```

**What is the fix, now and for next time?** Someone who manages the role adds a second approver, or gives Raj a short time-bound assignment for tonight; next time name at least two approvers, ideally a group.

Approvers cannot approve their own requests, and a single approver is a single point of failure. Name a group of approvers so somebody always answers, and keep the break-glass accounts for the night when even that fails.

**Fix in the console:** PIM > Azure resources > sub-prod > Settings > Owner > Edit > Require approval: add Platform-Leads as approvers. For tonight: Assignments > Add assignments > Raj, active, for 2 hours, with the incident number.

**Fix on the command line:**

```
az role assignment list --assignee raj.patel@contoso.co.uk --scope /subscriptions/11111111-2222-3333-4444-555555555555 -o table
```

## Advanced

### We cannot reuse the key vault name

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

### The tag policy left 214 resources untagged

_Governance and cost, Advanced._

> Three weeks ago we assigned the policy that copies the CostCentre tag down from the resource group. New resources get it, but the cost report still shows 214 older resources with no cost centre.

Evidence:

```
Policy assignment: Inherit a tag from the resource group if missing (CostCentre), effect Modify, scope sub-prod, assigned 3 weeks ago
Compliance: 214 non-compliant resources, all created before the assignment
Resources created since: compliant, tagged CostCentre: FIN01
Remediation tasks for this assignment: none
```

**Why are the older resources still untagged?** A Modify policy changes resources as they are created or updated; resources that were already there need a remediation task, which the assignment's managed identity carries out.

Modify and DeployIfNotExists act on create and update requests, and only mark older resources non-compliant. A remediation task fixes those: the assignment's managed identity makes each change, so it needs the roles the policy definition lists, which the portal grants when it creates the identity. Choose to re-evaluate compliance first if the last evaluation is old.

**Fix in the console:** Azure Policy > Compliance > the assignment > Create remediation task. Tick Re-evaluate resource compliance before remediating, start it, and watch it reach Complete. Then spot-check a few resources for the tag.

**Fix on the command line:**

```
az policy remediation create --name inherit-costcentre --policy-assignment inherit-costcentre-tag --resource-discovery-mode ReEvaluateCompliance
az policy remediation show --name inherit-costcentre --query "{state: provisioningState, deployments: deploymentStatus}"
```

### The private endpoint is approved, the app is still refused

_Network, Advanced._

> We disabled public access on stfinarchprod01 and added a private endpoint. Since then the app server on the virtual network gets 403 on every upload.

Evidence:

```
Private endpoint pe-stfinarchprod01-blob: connection state Approved, IP 10.20.3.4
Private DNS zone privatelink.blob.core.windows.net: A record stfinarchprod01, 10.20.3.4
Virtual network links on the zone: none
On the server: nslookup stfinarchprod01.blob.core.windows.net returns a public address
App log: 403 AuthorizationFailure: This request is not authorized to perform this operation
```

**Why is the app refused?** The private DNS zone is not linked to the server's virtual network, so the name still resolves to the public endpoint, which is now closed.

A private endpoint only helps if the client resolves the usual name to the private address. Link the privatelink.blob.core.windows.net zone to every virtual network whose clients use it, or to the hub your DNS servers forward from, and the same name resolves to 10.20.3.4 with no change to the app.

**Fix in the console:** Private DNS zones > privatelink.blob.core.windows.net > Virtual network links > Add: vnet-finance-prod-uksouth, with auto-registration off. Then on the server run ipconfig /flushdns and resolve the name again: it should return 10.20.3.4.

**Fix on the command line:**

```
az network private-dns link vnet create --resource-group rg-network-prod --zone-name privatelink.blob.core.windows.net --name link-vnet-finance --virtual-network vnet-finance-prod-uksouth --registration-enabled false
```

## Expert

### Activation fails after the MFA prompt

_Privileged access, Expert._

> Since the PIM change last night, nobody can activate Owner. They get as far as MFA, then the activation fails.

Evidence:

```
Role settings (Owner, sub-prod): On activation, require = Conditional Access authentication context c1
Conditional Access policy "PIM high privilege": target authentication context c1; grant: require authentication strength Phishing-resistant MFA
Raj's authentication methods: Microsoft Authenticator (push notifications), SMS
Sign-in log: failure, the required authentication strength was not met
```

**Why can nobody activate?** The authentication context demands phishing-resistant MFA, and they only have push and text message methods registered.

An authentication context hands the decision to a Conditional Access policy, here an authentication strength of phishing-resistant MFA. Authenticator push and text messages do not meet it. Get every eligible engineer a passkey or FIDO2 key first, bootstrapped with a Temporary Access Pass, and only then switch the role setting on.

**Fix in the console:** Entra admin center > Users > Raj > Authentication methods > add a Temporary Access Pass. Raj registers a passkey at aka.ms/mysecurityinfo, then activates again.

**Fix on the command line:**

```
Get-MgUserAuthenticationMethod -UserId raj.patel@contoso.co.uk | Select-Object Id, @{n="Type";e={$_.AdditionalProperties["@odata.type"]}}
```

