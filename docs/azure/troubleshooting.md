# 8/24 Elite Cloud Admin Lab: the Azure troubleshooting lab, with answers

Names follow the UK version of the lab (UK South, contoso.co.uk). Switch the lab to the US for East US names.

6 real faults on a simulated Azure estate. In the lab (the Troubleshooting lab tab) you read the logs, the console's settings, the network rules, who has access and the output of commands, then pin the evidence, name the cause and choose the fixes. Try them there first: this file gives the answers. [Back to the Azure track](README.md).

## The method

1. Read the whole error, and note the time, the resource and the identity in it.
2. Check whether the platform itself has a problem before you change anything.
3. Find the log that recorded the failure, and the line that explains it, not only the line that says it failed.
4. Compare what is set with what should be set: the setting, the rule, the role or the route.
5. Change one thing, then prove it worked with the same evidence that showed the fault.

| Question | Look here |
|---|---|
| Who did what, and did it fail? | Activity log |
| Who signed in, and which policy applied? | Microsoft Entra sign-in logs |
| Why was data access refused? | Resource logs: StorageBlobLogs, Key Vault AuditEvent |
| Which rule or route blocks traffic? | Network Watcher: IP flow verify, next hop |
| Why will the VM not boot or connect? | Boot diagnostics and the serial console |
| Who can do what, and where from? | Access control (IAM) > Check access |

The full list of error codes and playbooks is in the [handbook](handbook.md).

## Basic

### Finance can see the archive but cannot open a file

_Storage, Basic. Priya Shah, Finance._ The finance archive moved to stfinarchprod01 on Monday. Shared Key access is turned off on the new account, so everyone signs in with Microsoft Entra ID.

> "I can see the storage account in the portal, but when I open the reports container it says I do not have permission to list the data. I could open last month's reports before the archive moved. Can you fix it before the month-end meeting?"

The evidence:

```
Activity log: Mon 16:05:10  Create role assignment: Succeeded. Finance-Analysts, Reader, on stfinarchprod01. Caller: sam.green@contoso.co.uk. Change CHG-4462 (archive move).
Resource logs: 09:20:03  StorageBlobLogs: 403 detail: this request is not authorized to perform this operation using this permission. Signed in with OAuth; no role grants the data action blobs/read.
Azure portal: Message: You do not have permissions to list the data using your user account with Microsoft Entra ID.
Role assignments on stfinarchprod01, including inherited: Finance-Analysts (group), Reader, This resource
```

**Why can Priya see the storage account but not the files in it?** Finance-Analysts has Reader, a management role; reading blobs needs a data role such as Storage Blob Data Reader.

Reader lets people see the storage account and its settings: that is management access. The files are data, and when you sign in with Microsoft Entra ID, reading them needs a data action, which comes from a data role such as Storage Blob Data Reader. The log shows 403 AuthorizationPermissionMismatch from 10.30.4.17, inside snet-finance, so the firewall let her through, and the move on Monday gave Finance-Analysts Reader only.

**The fix:** Assign Storage Blob Data Reader to Finance-Analysts on the reports container. The whole team can read the reports, at the smallest scope that does the job.

**Also worth doing:** Ask Priya to refresh the portal a few minutes after the change. Optional: a new role assignment can take a few minutes to apply.

**Not these:**

- Give Finance-Analysts Contributor on the storage account. Far too much: Contributor can change and delete the account, and it still grants no data action for blobs.
- Turn Shared Key access back on so the portal can use the account key. It would undo the archive's security standard: anyone with a key, or a role that can list keys, could read everything.

The steps:

1. Read the storage log: 403 AuthorizationPermissionMismatch from inside the allowed network means the sign-in worked but no role allowed the read.
2. Check access on the account: Finance-Analysts has Reader only, a management role.
3. Assign Storage Blob Data Reader to Finance-Analysts on the reports container.
4. Wait a few minutes, then ask Priya to refresh. The storage log shows ListBlobs 200.

```
az role assignment create --assignee-object-id <finance-analysts-object-id> --assignee-principal-type Group --role "Storage Blob Data Reader" --scope "/subscriptions/<subscription-id>/resourceGroups/rg-finance-archive-prod/providers/Microsoft.Storage/storageAccounts/stfinarchprod01/blobServices/default/containers/reports"
```

> Management roles act on the resource; data roles act on what is inside it. With key access off, everyone reads blobs through a data role, so grant one, to a group, at the container.

### Bastion cannot connect to the finance VM

_Network, Basic. Tom Reid, Finance systems._ vm-finance-01 has no public IP: people connect through Azure Bastion in the hub network. A network change went in last night: CHG-4471, "harden the finance subnet NSG".

> "Since this morning I cannot connect to vm-finance-01 through Bastion. It just says the connection failed. Nothing changed on the VM, and I need it for the payroll run at two."

The evidence:

```
Activity log: Mon 17:02:45  Create or Update Security Rule: Succeeded. nsg-finance/deny-all-inbound, priority 4000. Caller: pipeline-network (service principal). Change CHG-4471.
nsg-finance (on snet-finance, 10.30.4.0/24): 4000, deny-all-inbound, Any, Any, Any, Deny
az network watcher test-ip-flow --vm vm-finance-01 -g rg-finance-prod --direction Inbound --protocol TCP --local 10.30.4.10:3389 --remote 10.0.255.5:50123 -o yaml: ruleName: deny-all-inbound (nsg-finance)
```

**Why does Bastion fail to reach vm-finance-01?** Last night's change added deny-all-inbound at priority 4000, which is checked before the default rule that allowed traffic from the virtual network.

NSG rules are checked from the lowest priority number up, and the first match wins. Before the change, traffic from the Bastion subnet was allowed by AllowVnetInBound at 65000. The new deny-all-inbound at 4000 matches first, so the Bastion host at 10.0.255.5 is denied on 3389. IP flow verify names the rule.

**The fix:** Add an inbound rule at priority 300: allow TCP 3389 from 10.0.255.0/26, the AzureBastionSubnet, to 10.30.4.0/24. Bastion traffic matches the allow at 300 before the deny at 4000. Nothing else is opened.

**Not these:**

- Delete deny-all-inbound. It would undo the approved hardening and allow everything inside the network again. Add the one allow you need instead.
- Give the VM a public IP and allow 3389 from the internet. That puts Remote Desktop on the internet, which is exactly what Bastion avoids.
- Restart vm-finance-01. The NSG drops the traffic before it reaches the VM, so a restart changes nothing and interrupts the payroll preparation.

The steps:

1. Read Bastion's audit log: it cannot reach 10.30.4.10 on 3389.
2. Run IP flow verify from the Bastion address to the VM on 3389: deny-all-inbound denies it.
3. Read the activity log: CHG-4471 added deny-all-inbound at 4000 last night, with no allow for Bastion.
4. Add allow-rdp-from-bastion at 300: TCP 3389 from 10.0.255.0/26 to snet-finance.
5. Run IP flow verify again, then ask Tom to connect.

```
az network nsg rule create -g rg-finance-prod --nsg-name nsg-finance -n allow-rdp-from-bastion --priority 300 --direction Inbound --access Allow --protocol Tcp --source-address-prefixes 10.0.255.0/26 --destination-address-prefixes 10.30.4.0/24 --destination-port-ranges 3389
```

> NSG rules are first match by priority. When you add a deny-all, add the allows you still need above it, and prove the change with IP flow verify before the change window closes.

## Intermediate

### The new VM cannot download anything

_Compute, Intermediate. Ana Costa, Data team._ vnet-data was created last week for the data team, with the current API version. vm-data-01 has no public IP, as the standard says. vnet-web dates from 2025.

> "I built vm-data-01 this morning in the new data network. apt update hangs and then times out, and so does pip. The VM in the old web network works fine. Is something blocking the internet?"

The evidence:

```
Azure portal: Private subnet: Enabled: default outbound access is off for this subnet
Azure portal: NAT gateway: None
az network vnet subnet show -g rg-data-prod --vnet-name vnet-data -n snet-data --query "{defaultOutboundAccess:defaultOutboundAccess, natGateway:natGateway}": "defaultOutboundAccess": false,
az network vnet subnet show -g rg-data-prod --vnet-name vnet-data -n snet-data --query "{defaultOutboundAccess:defaultOutboundAccess, natGateway:natGateway}": "natGateway": null
```

**Why can vm-data-01 not reach the internet?** vnet-data has private subnets, the default for new networks, and snet-data has no NAT gateway or other way out.

New virtual networks get private subnets: Azure no longer gives their VMs a hidden default outbound address. A VM in a private subnet reaches the internet only through an explicit method: a NAT gateway, a load balancer outbound rule or its own public IP. snet-data has none. nsg-data allows outbound 443, and vm-web-01 works because snet-web has a NAT gateway.

**The fix:** Create a NAT gateway with a Standard public IP and attach it to snet-data. Every VM in the subnet gets a controlled, known outbound address, with nothing open inbound.

**Not these:**

- Turn default outbound access back on for snet-data. It would make VMs rely on an address you do not own and cannot control, against the standard and Microsoft's advice. Use an explicit method.
- Give vm-data-01 a public IP and allow SSH from the internet. Opening SSH to the internet is not needed to send traffic out, and it breaks the no-public-IP standard.
- Add an outbound rule allowing 443 to nsg-data. nsg-data already allows it. The NSG is not the problem: there is no way out.

The steps:

1. Confirm the symptom: the serial log and a run command both time out.
2. Rule out the NSG: nsg-data allows outbound 443.
3. Read the subnet: private, with no NAT gateway. vnet-data is new, so it got private subnets by default.
4. Create a NAT gateway with a Standard public IP, and attach it to snet-data.
5. Run the same command again: it reaches the package server.

```
az network public-ip create -g rg-data-prod -n pip-nat-data --sku Standard
az network nat gateway create -g rg-data-prod -n nat-data --public-ip-addresses pip-nat-data
az network vnet subnet update -g rg-data-prod --vnet-name vnet-data -n snet-data --nat-gateway nat-data
```

> In a new virtual network, outbound internet access is something you build, not something you get. Put a NAT gateway on every subnet that needs it, and you also gain a fixed address to give to suppliers.

### The deployment keeps failing with a policy error

_Governance and cost, Intermediate. Leo Martin, Web team._ The image service template was copied from the Amsterdam office's repository last week.

> "Our pipeline cannot create the new storage account for the image service. It fails every time with RequestDisallowedByPolicy. I am Owner on the resource group, so it is not my permissions. Can you take the policy off?"

The evidence:

```
Activity log: 09:14:09  Policy allowed-locations (assigned at mg-landingzones), effect deny. Requested location: westeurope. Allowed: uksouth, ukwest.
Azure portal: location: westeurope
Azure portal: Allowed locations: UK South, UK West
```

**Why is the storage account blocked?** The template asks for westeurope, and the allowed-locations policy only allows the regions in the UK.

A deny policy stops any request that breaks it, whoever sends it: Owner does not get round Azure Policy. The deployment's location input is westeurope, copied with the template, and allowed-locations at mg-landingzones only allows UK South and UK West, for data residency.

**The fix:** Change the template's location to uksouth and run the pipeline again. The storage account is created in an allowed region, and the data stays in the UK.

**Not these:**

- Remove the allowed-locations policy assignment. It protects every subscription under mg-landingzones. Removing it breaks the data residency rule for everyone.
- Ask for a policy exemption for rg-web-prod. An exemption is for an approved need to break the rule. Here the template is simply wrong, and the images must stay in the UK.
- Run the deployment as a Global Administrator. Deny policies apply to everyone, administrators included.

The steps:

1. Read the activity log: RequestDisallowedByPolicy, from allowed-locations at mg-landingzones.
2. Open the deployment's inputs: location is westeurope.
3. Open the policy assignment: only UK South and UK West are allowed, for data residency.
4. Change the template's location to uksouth and run the pipeline again.

```
az deployment group create -g rg-web-prod --template-file imagesvc/main.bicep --parameters location=uksouth
az policy assignment show --name allowed-locations --scope /providers/Microsoft.Management/managementGroups/mg-landingzones --query parameters
```

> Azure Policy is checked on every request before anything is created, and Owner does not bypass a deny. Read the policy named in the error, fix the request, and keep exemptions for approved exceptions.

## Advanced

### The app lost its database password after the Key Vault change

_Secrets, Advanced. Sam Green, Web team._ The platform team is moving every key vault from access policies to Azure RBAC this week, under CHG-4490. app-invoices runs on vm-invoices-01 and signs in with its managed identity, app-invoices.

> "Since about nine the invoices app shows an error on every page. Its log says it cannot read db-password from kv-finance-prod. We have not deployed anything. Did someone change the vault?"

The evidence:

```
Activity log: 08:57:30  Update Key Vault: Succeeded. kv-finance-prod: permission model changed to Azure role-based access control. Caller: pipeline-platform (service principal). Change CHG-4490.
Resource logs: 09:00:42  AzureDiagnostics (Key Vault): ForbiddenByRbac. The caller is not authorized to perform getSecret on db-password. The vault uses Azure RBAC, so access policies are not checked.
Azure portal: Permission model: Azure role-based access control
Azure portal: app-invoices (managed identity): Get and List secrets. Not used: the vault now uses Azure RBAC.
```

**Why can app-invoices no longer read db-password?** The vault now uses Azure RBAC, which ignores access policies, and app-invoices has no Key Vault data role.

A vault uses one permission model at a time. CHG-4490 switched kv-finance-prod to Azure RBAC at 08:57, so the access policy that let app-invoices read secrets no longer counts. Under RBAC, reading a secret needs a data role such as Key Vault Secrets User, and app-invoices has none. The log says ForbiddenByRbac, not a network or expiry error.

**The fix:** Assign Key Vault Secrets User to app-invoices on the db-password secret. The app can read the one secret it needs, and nothing else.

**Also worth doing:** Restart app-invoices once the role is in place. Optional: the app reads the secret when it starts, so a restart picks it up straight away.

**Not these:**

- Switch the vault back to access policies. It would hide the gap for one app and undo the change for every app. Give the missing role instead.
- Give app-invoices Key Vault Administrator. Far too much: it could read, change and delete every secret, key and certificate in the vault.

The steps:

1. Read the vault's log: SecretGet 403 ForbiddenByRbac for app-invoices from 09:00.
2. Read the activity log: CHG-4490 switched kv-finance-prod to Azure RBAC at 08:57.
3. Check access on the vault: app-invoices has no data role, and its access policy is ignored now.
4. Assign Key Vault Secrets User to app-invoices on the db-password secret.
5. Restart the app, and check the vault log shows SecretGet 200.

```
az role assignment create --assignee-object-id <app-invoices-principal-id> --assignee-principal-type ServicePrincipal --role "Key Vault Secrets User" --scope "$(az keyvault show -n kv-finance-prod --query id -o tsv)/secrets/db-password"
```

> Before a vault moves to Azure RBAC, list everyone in its access policies and give each one the matching data role. The old access policies stay visible after the switch, which makes the gap easy to miss.

## Expert

### The private endpoint is there, but the app still goes over the internet

_Network, Expert. Raj Patel, Finance systems._ stfinarchprod01 now has a private endpoint in snet-privatelink, and its public endpoint only allows the office range 203.0.113.0/24. The spoke network vnet-finance uses the domain controllers in the hub, 10.0.0.4 and 10.0.0.5, as its DNS servers.

> "Since the storage account moved behind a private endpoint, the reconciliation job on vm-recon-01 fails with 403 AuthorizationFailure. From my laptop in the office it works. The private endpoint shows as Approved. What is going on?"

The evidence:

```
Resource logs: 09:02:15  StorageBlobLogs: the request reached the public endpoint from 20.90.141.7, which is not an allowed network. It did not come through the private endpoint.
Azure portal: DNS servers: Custom: 10.0.0.4, 10.0.0.5 (dc01 and dc02 in vnet-hub)
az vm run-command invoke -g rg-finance-prod -n vm-recon-01 --command-id RunShellScript --scripts "nslookup stfinarchprod01.blob.core.windows.net": Server:   10.0.0.4
az vm run-command invoke -g rg-finance-prod -n vm-recon-01 --command-id RunShellScript --scripts "nslookup stfinarchprod01.blob.core.windows.net": Address: 20.150.18.36
```

**Why does vm-recon-01 still use the public endpoint?** vm-recon-01 asks the domain controllers, which forward storage names to on-premises DNS and get the public address; they never ask Azure DNS, where the private zone lives.

The private endpoint and its record are fine. But vnet-finance sends DNS to dc01 and dc02, and they forward everything they do not own to the on-premises servers, which only know public DNS. So the name resolves to 20.150.18.36, the job goes out through the NAT gateway to the public endpoint, and the storage firewall refuses it. Azure DNS at 168.63.129.16 would answer from the private zone linked to vnet-hub, where the domain controllers live.

**The fix:** On dc01 and dc02, add a conditional forwarder for blob.core.windows.net to 168.63.129.16. The domain controllers ask Azure DNS for storage names. Azure DNS answers from the private zone linked to vnet-hub, so vm-recon-01 gets 10.30.9.4.

**Also worth doing:** Flush the DNS cache on vm-recon-01 after the change. Optional: the old public answer may be cached for a few minutes.

**Not these:**

- Link the private DNS zone to vnet-finance as well. vm-recon-01 does not ask Azure DNS: it asks the domain controllers, so the extra link changes nothing.
- Allow nat-finance's public IP in the storage firewall. The job would run, but finance data would keep crossing the public endpoint, which is what the private endpoint was built to stop.
- Add the storage name to the hosts file on vm-recon-01. It hides the problem on one VM and breaks quietly if the endpoint's address changes. Every other VM still gets the public address.

The steps:

1. Read the storage log: the job reaches the public endpoint from the NAT address, so the private endpoint is not used.
2. Run nslookup on vm-recon-01: dc01 answers with the public address.
3. Read vnet-finance's DNS servers: the domain controllers, which forward everything they do not own to on-premises DNS.
4. On dc01 and dc02, add a conditional forwarder for blob.core.windows.net to 168.63.129.16.
5. Flush the cache on vm-recon-01 and run nslookup again: 10.30.9.4. The next upload arrives through the private endpoint.

```
# On a domain controller: the forwarder zone replicates to every DNS server in the forest
Add-DnsServerConditionalForwarderZone -Name "blob.core.windows.net" -MasterServers 168.63.129.16 -ReplicationScope "Forest"
# Then on vm-recon-01
sudo resolvectl flush-caches && nslookup stfinarchprod01.blob.core.windows.net
```

> A private endpoint is only as good as DNS. With your own DNS servers, forward the public storage zone to 168.63.129.16 from a network linked to the private DNS zone, then prove it with nslookup from the VM.

Log and error wording changes over time, so search for the key words, such as the code, the resource name or the identity, rather than whole sentences. The logs in the lab are simplified to teach the steps.

[Back to the Azure track](README.md).
