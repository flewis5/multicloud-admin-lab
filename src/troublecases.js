// ---- troublecases.js ----
// The troubleshooting lab's cases: six real faults per cloud, each on a simulated estate. A case has the user's ticket,
// the evidence an engineer would find (logs, the console's settings, network rules and routes, access, and command
// output), the cause, and the fixes to choose from. Log lines are "time|flags|text": e is an error, w a warning, ! marks
// a line that explains the fault. Settings and table rows end with '!' for the same; in documents and command output a
// line that starts with ! does. Log and error wording is simplified from the real services and changes over time, so
// the cases teach the method and the words to search for, not exact sentences.
const TRB_CASES = [
  // ================================================================ AZURE
  { id: 'taz1', track: 'az', level: 'Basic', prov: 'storage', title: 'Finance can see the archive but cannot open a file',
    who: 'Priya Shah', dept: 'Finance', first: 'resource', codes: ['AuthorizationPermissionMismatch'],
    ticket: '"I can see the storage account in the portal, but when I open the reports container it says I do not have permission to list the data. I could open last month\'s reports before the archive moved. Can you fix it before the month-end meeting?"',
    brief: 'The finance archive moved to stfinarchprod01 on Monday. Shared Key access is turned off on the new account, so everyone signs in with Microsoft Entra ID.',
    hint: 'The portal shows the account, so management access works. Read what the storage log says about the request for the data, and check which roles Finance-Analysts has.',
    logs: {
      resource: `09:12:40||StorageBlobLogs: GetBlob 200. stfinarchprod01/reports/2026-11-summary.pdf. app-finance (managed identity).
09:20:03|e|StorageBlobLogs: ListBlobs 403 AuthorizationPermissionMismatch. stfinarchprod01/reports. priya.shah@{dom} (Microsoft Entra ID). Caller IP 10.30.4.17.
09:20:03|e!|StorageBlobLogs: 403 detail: this request is not authorized to perform this operation using this permission. Signed in with OAuth; no role grants the data action blobs/read.
09:20:41|e|StorageBlobLogs: ListBlobs 403 AuthorizationPermissionMismatch. stfinarchprod01/reports. priya.shah@{dom} (Microsoft Entra ID). Caller IP 10.30.4.17.
09:31:18||StorageBlobLogs: PutBlob 201. stfinarchprod01/imports/ledger-1221.csv. app-finance (managed identity).`,
      activity: `Mon 16:05:10|!|Create role assignment: Succeeded. Finance-Analysts, Reader, on stfinarchprod01. Caller: sam.green@{dom}. Change CHG-4462 (archive move).
Mon 16:05:31||Create role assignment: Succeeded. app-finance, Storage Blob Data Contributor, on stfinarchprod01. Caller: sam.green@{dom}.
Mon 16:20:02||Update storage account: Succeeded. stfinarchprod01: allowSharedKeyAccess false. Caller: sam.green@{dom}.
08:15:40||Audit policy action: Succeeded. require-tag-costcentre on rg-finance-archive-prod.` },
    res: { t: 'stfinarchprod01', ty: 'Storage account', path: 'Storage accounts > stfinarchprod01 > Containers > reports', rows: [
      ['Overview', 'Location', '{azrN}'],
      ['Overview', 'Performance and redundancy', 'Standard, ZRS'],
      ['Configuration', 'Allow storage account key access', 'Disabled'],
      ['Configuration', 'Default to Microsoft Entra authorization in the Azure portal', 'Enabled'],
      ['Networking', 'Public network access', 'Enabled from selected networks: snet-finance (10.30.4.0/24) and the office range {ip}'],
      ['Container reports', 'Authentication method', 'Microsoft Entra user account. Switching to access key is unavailable: key access is disabled.'],
      ['Container reports', 'Message', 'You do not have permissions to list the data using your user account with Microsoft Entra ID.', '!']] },
    acc: [{ t: 'Role assignments on stfinarchprod01, including inherited', cols: ['Who', 'Role', 'Scope'], rows: [
      ['Platform-Engineers (group)', 'Owner (eligible in PIM)', 'Management group mg-contoso (inherited)'],
      ['Finance-Analysts (group)', 'Reader', 'This resource', '!'],
      ['app-finance (managed identity)', 'Storage Blob Data Contributor', 'This resource'],
      ['Backup-Operators (group)', 'Backup Operator', 'Resource group rg-finance-archive-prod (inherited)']] },
      { t: 'Members of Finance-Analysts', cols: ['Member', 'Type'], rows: [['Priya Shah', 'User'], ['Tom Reid', 'User'], ['Ana Costa', 'User']] }],
    shell: [{ cmd: 'az storage blob list --account-name stfinarchprod01 -c reports --auth-mode login -o table', out: `!You do not have the required permissions needed to perform this operation.
Depending on your operation, you may need to be assigned one of the following roles:
    "Storage Blob Data Owner"
    "Storage Blob Data Contributor"
    "Storage Blob Data Reader"
(Run as Priya, on a screen share.)` }],
    q: 'Why can Priya see the storage account but not the files in it?',
    o: ['Finance-Analysts has Reader, a management role; reading blobs needs a data role such as Storage Blob Data Reader', 'The storage firewall blocks her laptop\'s address', 'Shared Key access is turned off, so nobody can read the files any more', 'Her MFA session has expired'], a: 0,
    why: 'Reader lets people see the storage account and its settings: that is management access. The files are data, and when you sign in with Microsoft Entra ID, reading them needs a data action, which comes from a data role such as Storage Blob Data Reader. The log shows 403 AuthorizationPermissionMismatch from 10.30.4.17, inside snet-finance, so the firewall let her through, and the move on Monday gave Finance-Analysts Reader only.',
    fix: [['Assign Storage Blob Data Reader to Finance-Analysts on the reports container', 'need', 'The whole team can read the reports, at the smallest scope that does the job.', 'Access control (IAM)', 'Still 403: Finance-Analysts still has no data role on the container.'],
      ['Give Finance-Analysts Contributor on the storage account', 'no', 'Far too much: Contributor can change and delete the account, and it still grants no data action for blobs.', 'Access control (IAM)'],
      ['Turn Shared Key access back on so the portal can use the account key', 'no', 'It would undo the archive\'s security standard: anyone with a key, or a role that can list keys, could read everything.', 'Storage account'],
      ['Ask Priya to refresh the portal a few minutes after the change', 'ok', 'Optional: a new role assignment can take a few minutes to apply.', 'User']],
    done: { logs: { resource: `09:48:12||StorageBlobLogs: ListBlobs 200. stfinarchprod01/reports. priya.shah@{dom} (Microsoft Entra ID).
09:48:20||StorageBlobLogs: GetBlob 200. stfinarchprod01/reports/2026-11-summary.pdf. priya.shah@{dom} (Microsoft Entra ID).` },
      res: { 6: 'Listing 214 blobs.' },
      acc: [{ t: 'Role assignments on stfinarchprod01, including inherited', cols: ['Who', 'Role', 'Scope'], rows: [['Platform-Engineers (group)', 'Owner (eligible in PIM)', 'Management group mg-contoso (inherited)'], ['Finance-Analysts (group)', 'Reader', 'This resource'], ['Finance-Analysts (group)', 'Storage Blob Data Reader', 'Container reports'], ['app-finance (managed identity)', 'Storage Blob Data Contributor', 'This resource'], ['Backup-Operators (group)', 'Backup Operator', 'Resource group rg-finance-archive-prod (inherited)']] }],
      shell: { 0: `Name                    Blob Type    Length    Last Modified
----------------------  -----------  --------  -------------------------
2026-11-summary.pdf     BlockBlob    482113    2026-12-01T08:02:17+00:00
2026-11-ledger.xlsx     BlockBlob    1204551   2026-12-01T08:02:19+00:00
(212 more)` } },
    learn: 'Management roles act on the resource; data roles act on what is inside it. With key access off, everyone reads blobs through a data role, so grant one, to a group, at the container.',
    sol: ['Read the storage log: 403 AuthorizationPermissionMismatch from inside the allowed network means the sign-in worked but no role allowed the read.', 'Check access on the account: Finance-Analysts has Reader only, a management role.', 'Assign Storage Blob Data Reader to Finance-Analysts on the reports container.', 'Wait a few minutes, then ask Priya to refresh. The storage log shows ListBlobs 200.'],
    cli: 'az role assignment create --assignee-object-id <finance-analysts-object-id> --assignee-principal-type Group --role "Storage Blob Data Reader" --scope "/subscriptions/<subscription-id>/resourceGroups/rg-finance-archive-prod/providers/Microsoft.Storage/storageAccounts/stfinarchprod01/blobServices/default/containers/reports"',
    mods: ['m5-az', 'm3-az'] },

  { id: 'taz2', track: 'az', level: 'Basic', prov: 'network', title: 'Bastion cannot connect to the finance VM',
    who: 'Tom Reid', dept: 'Finance systems', first: 'bastion',
    logMeta: { bastion: ['bastion', 'Bastion audit logs', 'BastionAuditLogs for bas-hub, in law-platform-prod'] },
    ticket: '"Since this morning I cannot connect to vm-finance-01 through Bastion. It just says the connection failed. Nothing changed on the VM, and I need it for the payroll run at two."',
    brief: 'vm-finance-01 has no public IP: people connect through Azure Bastion in the hub network. A network change went in last night: CHG-4471, "harden the finance subnet NSG".',
    hint: 'Bastion reaches the VM over the network like anything else. Which NSG rule decides traffic from the AzureBastionSubnet to the VM on port 3389? Network Watcher can tell you.',
    logs: {
      bastion: `08:58:02||sam.green@{dom} to vm-web-01 (10.20.1.4:3389), RDP: session started.
09:08:51|e|tom.reid@{dom} to vm-finance-01 (10.30.4.10:3389), RDP: connection failed. Bastion could not reach the target.
09:15:12|e|tom.reid@{dom} to vm-finance-01 (10.30.4.10:3389), RDP: connection failed. Bastion could not reach the target.`,
      activity: `Mon 17:02:44||Create or Update Network Security Group: Succeeded. nsg-finance. Caller: pipeline-network (service principal). Change CHG-4471.
Mon 17:02:45|w!|Create or Update Security Rule: Succeeded. nsg-finance/deny-all-inbound, priority 4000. Caller: pipeline-network (service principal). Change CHG-4471.
Mon 17:02:46||Create or Update Security Rule: Succeeded. nsg-finance/allow-https-from-hub, priority 200. Caller: pipeline-network (service principal). Change CHG-4471.
08:47:09||Create or Update Deployment: Succeeded. pipeline-web (service principal) in rg-web-prod.` },
    res: { t: 'vm-finance-01', ty: 'Virtual machine', path: 'Virtual machines > vm-finance-01 > Connect > Bastion', rows: [
      ['Overview', 'Status', 'Running'],
      ['Overview', 'Private IP address', '10.30.4.10 (snet-finance)'],
      ['Overview', 'Public IP address', 'None'],
      ['Connect', 'Bastion', 'bas-hub (Standard), in vnet-hub, which is peered with vnet-finance'],
      ['Connect', 'Last attempt', 'Connection failed: Bastion could not reach the VM on port 3389.'],
      ['Networking', 'Network security group', 'nsg-finance, on the subnet. No NSG on the network interface.']] },
    net: [{ t: 'nsg-finance (on snet-finance, 10.30.4.0/24)', cols: ['Priority', 'Name', 'Port', 'Source', 'Destination', 'Action'], rows: [
      ['200', 'allow-https-from-hub', '443', '10.0.0.0/16', 'VirtualNetwork', 'Allow'],
      ['4000', 'deny-all-inbound', 'Any', 'Any', 'Any', 'Deny', '!'],
      ['65000', 'AllowVnetInBound', 'Any', 'VirtualNetwork', 'VirtualNetwork', 'Allow'],
      ['65001', 'AllowAzureLoadBalancerInBound', 'Any', 'AzureLoadBalancer', 'Any', 'Allow'],
      ['65500', 'DenyAllInBound', 'Any', 'Any', 'Any', 'Deny']] },
      { t: 'Subnets in vnet-hub', cols: ['Subnet', 'Address range', 'Used by'], rows: [['AzureBastionSubnet', '10.0.255.0/26', 'bas-hub (Azure Bastion)'], ['snet-dc', '10.0.0.0/27', 'Domain controllers'], ['GatewaySubnet', '10.0.254.0/27', 'VPN gateway']] }],
    shell: [{ cmd: 'az network watcher test-ip-flow --vm vm-finance-01 -g rg-finance-prod --direction Inbound --protocol TCP --local 10.30.4.10:3389 --remote 10.0.255.5:50123 -o yaml', out: `access: Deny
!ruleName: deny-all-inbound (nsg-finance)` }],
    q: 'Why does Bastion fail to reach vm-finance-01?',
    o: ['Last night\'s change added deny-all-inbound at priority 4000, which is checked before the default rule that allowed traffic from the virtual network', 'Bastion needs the VM to have a public IP', 'The VM\'s Remote Desktop service has stopped', 'Tom has no role on the VM'], a: 0,
    why: 'NSG rules are checked from the lowest priority number up, and the first match wins. Before the change, traffic from the Bastion subnet was allowed by AllowVnetInBound at 65000. The new deny-all-inbound at 4000 matches first, so the Bastion host at 10.0.255.5 is denied on 3389. IP flow verify names the rule.',
    fix: [['Add an inbound rule at priority 300: allow TCP 3389 from 10.0.255.0/26, the AzureBastionSubnet, to 10.30.4.0/24', 'need', 'Bastion traffic matches the allow at 300 before the deny at 4000. Nothing else is opened.', 'NSG', 'Still denied: no rule above deny-all-inbound allows the Bastion subnet.'],
      ['Delete deny-all-inbound', 'no', 'It would undo the approved hardening and allow everything inside the network again. Add the one allow you need instead.', 'NSG'],
      ['Give the VM a public IP and allow 3389 from the internet', 'no', 'That puts Remote Desktop on the internet, which is exactly what Bastion avoids.', 'VM'],
      ['Restart vm-finance-01', 'no', 'The NSG drops the traffic before it reaches the VM, so a restart changes nothing and interrupts the payroll preparation.', 'VM']],
    done: { net: [{ t: 'nsg-finance (on snet-finance, 10.30.4.0/24)', cols: ['Priority', 'Name', 'Port', 'Source', 'Destination', 'Action'], rows: [['200', 'allow-https-from-hub', '443', '10.0.0.0/16', 'VirtualNetwork', 'Allow'], ['300', 'allow-rdp-from-bastion', '3389', '10.0.255.0/26', '10.30.4.0/24', 'Allow'], ['4000', 'deny-all-inbound', 'Any', 'Any', 'Any', 'Deny'], ['65000', 'AllowVnetInBound', 'Any', 'VirtualNetwork', 'VirtualNetwork', 'Allow'], ['65001', 'AllowAzureLoadBalancerInBound', 'Any', 'AzureLoadBalancer', 'Any', 'Allow'], ['65500', 'DenyAllInBound', 'Any', 'Any', 'Any', 'Deny']] }],
      shell: { 0: `access: Allow
ruleName: allow-rdp-from-bastion (nsg-finance)` },
      logs: { activity: '09:52:30||Create or Update Security Rule: Succeeded. nsg-finance/allow-rdp-from-bastion, priority 300. Change CHG-4479 (emergency).', bastion: '09:54:02||tom.reid@{dom} to vm-finance-01 (10.30.4.10:3389), RDP: session started.' },
      res: { 4: 'Connected through bas-hub at 09:54.' } },
    learn: 'NSG rules are first match by priority. When you add a deny-all, add the allows you still need above it, and prove the change with IP flow verify before the change window closes.',
    sol: ['Read Bastion\'s audit log: it cannot reach 10.30.4.10 on 3389.', 'Run IP flow verify from the Bastion address to the VM on 3389: deny-all-inbound denies it.', 'Read the activity log: CHG-4471 added deny-all-inbound at 4000 last night, with no allow for Bastion.', 'Add allow-rdp-from-bastion at 300: TCP 3389 from 10.0.255.0/26 to snet-finance.', 'Run IP flow verify again, then ask Tom to connect.'],
    cli: 'az network nsg rule create -g rg-finance-prod --nsg-name nsg-finance -n allow-rdp-from-bastion --priority 300 --direction Inbound --access Allow --protocol Tcp --source-address-prefixes 10.0.255.0/26 --destination-address-prefixes 10.30.4.0/24 --destination-port-ranges 3389',
    mods: ['maz2'] },

  { id: 'taz3', track: 'az', level: 'Intermediate', prov: 'compute', title: 'The new VM cannot download anything',
    who: 'Ana Costa', dept: 'Data team', first: 'serial',
    ticket: '"I built vm-data-01 this morning in the new data network. apt update hangs and then times out, and so does pip. The VM in the old web network works fine. Is something blocking the internet?"',
    brief: 'vnet-data was created last week for the data team, with the current API version. vm-data-01 has no public IP, as the standard says. vnet-web dates from 2025.',
    hint: 'Compare how vm-data-01 is meant to reach the internet with how vm-web-01 does. Read the subnet\'s settings.',
    logs: {
      serial: `[    0.000000] Linux version 6.8.0-1015-azure (Ubuntu 22.04.4 LTS)
[    4.201554] cloud-init[598]: Cloud-init v. 24.1 running 'init'.
|w|[   35.880213] cloud-init[598]: Failed to reach http://azure.archive.ubuntu.com/ubuntu: connection timed out.
|e|[   96.112430] cloud-init[598]: Failed to update package lists after 3 attempts.
Ubuntu 22.04.4 LTS vm-data-01 ttyS0`,
      activity: `Tue 10:14:02||Create or Update Virtual Network: Succeeded. vnet-data (10.40.0.0/16). Caller: pipeline-network (service principal).
Tue 10:14:09||Create or Update Subnet: Succeeded. vnet-data/snet-data (10.40.1.0/24). Caller: pipeline-network (service principal).
08:41:26||Create or Update Virtual Machine: Succeeded. vm-data-01. Caller: ana.costa@{dom}.` },
    res: { t: 'snet-data', ty: 'Subnet in vnet-data', path: 'Virtual networks > vnet-data > Subnets > snet-data', rows: [
      ['Subnet', 'Address range', '10.40.1.0/24'],
      ['Subnet', 'Private subnet', 'Enabled: default outbound access is off for this subnet', '!'],
      ['Subnet', 'NAT gateway', 'None', '!'],
      ['Subnet', 'Network security group', 'nsg-data'],
      ['Subnet', 'Route table', 'None'],
      ['VM vm-data-01', 'Public IP address', 'None'],
      ['VM vm-web-01 in vnet-web, for comparison', 'Outbound', 'nat-web, a NAT gateway on snet-web']] },
    net: [{ t: 'nsg-data (on snet-data): outbound rules', cols: ['Priority', 'Name', 'Port', 'Destination', 'Action'], rows: [
      ['100', 'allow-https-out', '443', 'Internet', 'Allow'],
      ['65000', 'AllowVnetOutBound', 'Any', 'VirtualNetwork', 'Allow'],
      ['65001', 'AllowInternetOutBound', 'Any', 'Internet', 'Allow'],
      ['65500', 'DenyAllOutBound', 'Any', 'Any', 'Deny']] }],
    shell: [{ cmd: 'az vm run-command invoke -g rg-data-prod -n vm-data-01 --command-id RunShellScript --scripts "curl -sS -m 10 https://azure.archive.ubuntu.com"', out: `{
  "value": [
    {
      "code": "ProvisioningState/succeeded",
      "message": "Enable succeeded: \\n[stdout]\\n\\n[stderr]\\ncurl: (28) Connection timed out after 10001 milliseconds\\n"
    }
  ]
}` }, { cmd: 'az network vnet subnet show -g rg-data-prod --vnet-name vnet-data -n snet-data --query "{defaultOutboundAccess:defaultOutboundAccess, natGateway:natGateway}"', out: `{
!  "defaultOutboundAccess": false,
!  "natGateway": null
}` }],
    q: 'Why can vm-data-01 not reach the internet?',
    o: ['vnet-data has private subnets, the default for new networks, and snet-data has no NAT gateway or other way out', 'nsg-data blocks outbound traffic on port 443', 'The Ubuntu package servers are down', 'A VM needs a public IP to send any traffic at all'], a: 0,
    why: 'New virtual networks get private subnets: Azure no longer gives their VMs a hidden default outbound address. A VM in a private subnet reaches the internet only through an explicit method: a NAT gateway, a load balancer outbound rule or its own public IP. snet-data has none. nsg-data allows outbound 443, and vm-web-01 works because snet-web has a NAT gateway.',
    fix: [['Create a NAT gateway with a Standard public IP and attach it to snet-data', 'need', 'Every VM in the subnet gets a controlled, known outbound address, with nothing open inbound.', 'Network', 'Still timing out: snet-data still has no explicit way out.'],
      ['Turn default outbound access back on for snet-data', 'no', 'It would make VMs rely on an address you do not own and cannot control, against the standard and Microsoft\'s advice. Use an explicit method.', 'Network'],
      ['Give vm-data-01 a public IP and allow SSH from the internet', 'no', 'Opening SSH to the internet is not needed to send traffic out, and it breaks the no-public-IP standard.', 'VM'],
      ['Add an outbound rule allowing 443 to nsg-data', 'no', 'nsg-data already allows it. The NSG is not the problem: there is no way out.', 'NSG']],
    done: { res: { 2: 'nat-data, with public IP pip-nat-data (Standard)' },
      shell: { 0: `{
  "value": [
    {
      "code": "ProvisioningState/succeeded",
      "message": "Enable succeeded: \\n[stdout]\\n<html><head><title>Index of /</title></head>...\\n[stderr]\\n"
    }
  ]
}`, 1: `{
  "defaultOutboundAccess": false,
  "natGateway": {
    "id": "/subscriptions/<subscription-id>/resourceGroups/rg-data-prod/providers/Microsoft.Network/natGateways/nat-data"
  }
}` },
      logs: { activity: `10:02:14||Create or Update Public IP Address: Succeeded. pip-nat-data (Standard).
10:02:51||Create or Update NAT Gateway: Succeeded. nat-data.
10:03:20||Create or Update Subnet: Succeeded. vnet-data/snet-data: NAT gateway nat-data.` } },
    learn: 'In a new virtual network, outbound internet access is something you build, not something you get. Put a NAT gateway on every subnet that needs it, and you also gain a fixed address to give to suppliers.',
    sol: ['Confirm the symptom: the serial log and a run command both time out.', 'Rule out the NSG: nsg-data allows outbound 443.', 'Read the subnet: private, with no NAT gateway. vnet-data is new, so it got private subnets by default.', 'Create a NAT gateway with a Standard public IP, and attach it to snet-data.', 'Run the same command again: it reaches the package server.'],
    cli: `az network public-ip create -g rg-data-prod -n pip-nat-data --sku Standard
az network nat gateway create -g rg-data-prod -n nat-data --public-ip-addresses pip-nat-data
az network vnet subnet update -g rg-data-prod --vnet-name vnet-data -n snet-data --nat-gateway nat-data`,
    mods: ['maz2', 'maz3'] },

  { id: 'taz4', track: 'az', level: 'Intermediate', prov: 'gov', title: 'The deployment keeps failing with a policy error',
    who: 'Leo Martin', dept: 'Web team', first: 'activity', codes: ['RequestDisallowedByPolicy'],
    ticket: '"Our pipeline cannot create the new storage account for the image service. It fails every time with RequestDisallowedByPolicy. I am Owner on the resource group, so it is not my permissions. Can you take the policy off?"',
    brief: 'The image service template was copied from the Amsterdam office\'s repository last week.',
    hint: 'The error names the policy assignment. Read what the policy allows, then compare it with what the template asks for.',
    logs: {
      activity: `09:14:02||Create or Update Deployment: Started. deploy-imagesvc-118 in rg-web-prod. Caller: pipeline-web (service principal).
09:14:09|e|Create or Update Storage Account: Failed. stimagesvcprod01. RequestDisallowedByPolicy.
09:14:09|e!|Policy allowed-locations (assigned at mg-landingzones), effect deny. Requested location: westeurope. Allowed: {azr}, {azr2}.
09:14:10|e|Create or Update Deployment: Failed. deploy-imagesvc-118. 1 resource failed.
09:31:47|e|Create or Update Storage Account: Failed. stimagesvcprod01. RequestDisallowedByPolicy.` },
    res: { t: 'deploy-imagesvc-118', ty: 'Deployment in rg-web-prod', path: 'Resource groups > rg-web-prod > Deployments > deploy-imagesvc-118', rows: [
      ['Overview', 'Status', 'Failed'],
      ['Overview', 'Error', 'RequestDisallowedByPolicy: resource stimagesvcprod01 was disallowed by policy allowed-locations.'],
      ['Inputs', 'location', 'westeurope', '!'],
      ['Inputs', 'skuName', 'Standard_ZRS'],
      ['Template', 'Source', 'imagesvc/main.bicep, copied from the Amsterdam repository'],
      ['Policy assignment allowed-locations', 'Scope', 'Management group mg-landingzones'],
      ['Policy assignment allowed-locations', 'Allowed locations', '{azrN}, {azr2N}', '!'],
      ['Policy assignment allowed-locations', 'Reason', 'Data residency: customer data stays in {home} under {law}.']] },
    acc: [{ t: 'Role assignments on rg-web-prod, including inherited', cols: ['Who', 'Role', 'Scope'], rows: [['Leo Martin', 'Owner', 'This resource group'], ['pipeline-web (service principal)', 'Contributor', 'This resource group'], ['Platform-Engineers (group)', 'Owner (eligible in PIM)', 'Management group mg-contoso (inherited)']] }],
    q: 'Why is the storage account blocked?',
    o: ['The template asks for westeurope, and the allowed-locations policy only allows the regions in {home}', 'Leo needs Owner on the subscription, not just the resource group', 'The storage account name is already taken', 'The pipeline\'s service principal has expired'], a: 0,
    why: 'A deny policy stops any request that breaks it, whoever sends it: Owner does not get round Azure Policy. The deployment\'s location input is westeurope, copied with the template, and allowed-locations at mg-landingzones only allows {azrN} and {azr2N}, for data residency.',
    fix: [['Change the template\'s location to {azr} and run the pipeline again', 'need', 'The storage account is created in an allowed region, and the data stays in {home}.', 'Pipeline', 'Still RequestDisallowedByPolicy: the template still asks for westeurope.'],
      ['Remove the allowed-locations policy assignment', 'no', 'It protects every subscription under mg-landingzones. Removing it breaks the data residency rule for everyone.', 'Azure Policy'],
      ['Ask for a policy exemption for rg-web-prod', 'no', 'An exemption is for an approved need to break the rule. Here the template is simply wrong, and the images must stay in {home}.', 'Azure Policy'],
      ['Run the deployment as a Global Administrator', 'no', 'Deny policies apply to everyone, administrators included.', 'Microsoft Entra ID']],
    done: { logs: { activity: `09:58:40||Create or Update Deployment: Succeeded. deploy-imagesvc-119 in rg-web-prod. Caller: pipeline-web (service principal).
09:58:52||Create or Update Storage Account: Succeeded. stimagesvcprod01 in {azr}.` }, res: { 0: 'Succeeded (deploy-imagesvc-119)', 1: 'None', 2: '{azr}' } },
    learn: 'Azure Policy is checked on every request before anything is created, and Owner does not bypass a deny. Read the policy named in the error, fix the request, and keep exemptions for approved exceptions.',
    sol: ['Read the activity log: RequestDisallowedByPolicy, from allowed-locations at mg-landingzones.', 'Open the deployment\'s inputs: location is westeurope.', 'Open the policy assignment: only {azrN} and {azr2N} are allowed, for data residency.', 'Change the template\'s location to {azr} and run the pipeline again.'],
    cli: `az deployment group create -g rg-web-prod --template-file imagesvc/main.bicep --parameters location={azr}
az policy assignment show --name allowed-locations --scope /providers/Microsoft.Management/managementGroups/mg-landingzones --query parameters`,
    mods: ['m7-az', 'maz1'] },

  { id: 'taz5', track: 'az', level: 'Advanced', prov: 'secrets', title: 'The app lost its database password after the Key Vault change',
    who: 'Sam Green', dept: 'Web team', first: 'resource', codes: ['ForbiddenByRbac'],
    ticket: '"Since about nine the invoices app shows an error on every page. Its log says it cannot read db-password from kv-finance-prod. We have not deployed anything. Did someone change the vault?"',
    brief: 'The platform team is moving every key vault from access policies to Azure RBAC this week, under CHG-4490. app-invoices runs on vm-invoices-01 and signs in with its managed identity, app-invoices.',
    hint: 'Read the vault\'s own log for the failed request, then check which permission model the vault uses now and what that model looks at.',
    logs: {
      resource: `08:40:11||AzureDiagnostics (Key Vault): SecretGet 200. kv-finance-prod/db-password. app-invoices (managed identity). Allowed by access policy.
09:00:42|e|AzureDiagnostics (Key Vault): SecretGet 403 Forbidden. kv-finance-prod/db-password. app-invoices (managed identity).
09:00:42|e!|AzureDiagnostics (Key Vault): ForbiddenByRbac. The caller is not authorized to perform getSecret on db-password. The vault uses Azure RBAC, so access policies are not checked.
09:05:13|e|AzureDiagnostics (Key Vault): SecretGet 403 Forbidden. kv-finance-prod/db-password. app-invoices (managed identity).`,
      activity: `08:57:30|w!|Update Key Vault: Succeeded. kv-finance-prod: permission model changed to Azure role-based access control. Caller: pipeline-platform (service principal). Change CHG-4490.
08:58:02||Update Key Vault: Succeeded. kv-payroll-prod: permission model changed to Azure role-based access control. Change CHG-4490.` },
    res: { t: 'kv-finance-prod', ty: 'Key vault', path: 'Key vaults > kv-finance-prod > Access configuration', rows: [
      ['Access configuration', 'Permission model', 'Azure role-based access control', '!'],
      ['Access configuration', 'Changed', 'Today at 08:57 by pipeline-platform (CHG-4490)'],
      ['Access policies', 'app-invoices (managed identity)', 'Get and List secrets. Not used: the vault now uses Azure RBAC.', '!'],
      ['Properties', 'Soft delete', 'Enabled, 90 days'],
      ['Properties', 'Purge protection', 'Enabled'],
      ['Networking', 'Firewall', 'Allow selected networks: snet-invoices, snet-platform']] },
    acc: [{ t: 'Role assignments on kv-finance-prod, including inherited', cols: ['Who', 'Role', 'Scope'], rows: [
      ['Platform-Engineers (group)', 'Key Vault Administrator', 'This resource'],
      ['Platform-Engineers (group)', 'Owner (eligible in PIM)', 'Management group mg-contoso (inherited)'],
      ['Web-Developers (group)', 'Key Vault Reader', 'This resource'],
      ['app-payroll (managed identity)', 'Key Vault Secrets User', 'Secret payroll-api-key']] }],
    q: 'Why can app-invoices no longer read db-password?',
    o: ['The vault now uses Azure RBAC, which ignores access policies, and app-invoices has no Key Vault data role', 'The secret has expired', 'The vault firewall now blocks snet-invoices', 'Purge protection stops apps reading secrets'], a: 0,
    why: 'A vault uses one permission model at a time. CHG-4490 switched kv-finance-prod to Azure RBAC at 08:57, so the access policy that let app-invoices read secrets no longer counts. Under RBAC, reading a secret needs a data role such as Key Vault Secrets User, and app-invoices has none. The log says ForbiddenByRbac, not a network or expiry error.',
    fix: [['Assign Key Vault Secrets User to app-invoices on the db-password secret', 'need', 'The app can read the one secret it needs, and nothing else.', 'Access control (IAM)', 'Still ForbiddenByRbac: app-invoices has no data role on the vault or the secret.'],
      ['Switch the vault back to access policies', 'no', 'It would hide the gap for one app and undo the change for every app. Give the missing role instead.', 'Key vault'],
      ['Give app-invoices Key Vault Administrator', 'no', 'Far too much: it could read, change and delete every secret, key and certificate in the vault.', 'Access control (IAM)'],
      ['Restart app-invoices once the role is in place', 'ok', 'Optional: the app reads the secret when it starts, so a restart picks it up straight away.', 'VM']],
    done: { logs: { resource: '09:41:06||AzureDiagnostics (Key Vault): SecretGet 200. kv-finance-prod/db-password. app-invoices (managed identity). Allowed by Azure RBAC.' },
      acc: [{ t: 'Role assignments on kv-finance-prod, including inherited', cols: ['Who', 'Role', 'Scope'], rows: [['Platform-Engineers (group)', 'Key Vault Administrator', 'This resource'], ['Platform-Engineers (group)', 'Owner (eligible in PIM)', 'Management group mg-contoso (inherited)'], ['Web-Developers (group)', 'Key Vault Reader', 'This resource'], ['app-payroll (managed identity)', 'Key Vault Secrets User', 'Secret payroll-api-key'], ['app-invoices (managed identity)', 'Key Vault Secrets User', 'Secret db-password']] }] },
    learn: 'Before a vault moves to Azure RBAC, list everyone in its access policies and give each one the matching data role. The old access policies stay visible after the switch, which makes the gap easy to miss.',
    sol: ['Read the vault\'s log: SecretGet 403 ForbiddenByRbac for app-invoices from 09:00.', 'Read the activity log: CHG-4490 switched kv-finance-prod to Azure RBAC at 08:57.', 'Check access on the vault: app-invoices has no data role, and its access policy is ignored now.', 'Assign Key Vault Secrets User to app-invoices on the db-password secret.', 'Restart the app, and check the vault log shows SecretGet 200.'],
    cli: 'az role assignment create --assignee-object-id <app-invoices-principal-id> --assignee-principal-type ServicePrincipal --role "Key Vault Secrets User" --scope "$(az keyvault show -n kv-finance-prod --query id -o tsv)/secrets/db-password"',
    mods: ['maz3'] },

  { id: 'taz6', track: 'az', level: 'Expert', prov: 'network', title: 'The private endpoint is there, but the app still goes over the internet',
    who: 'Raj Patel', dept: 'Finance systems', first: 'resource', codes: ['AuthorizationFailure'],
    ticket: '"Since the storage account moved behind a private endpoint, the reconciliation job on vm-recon-01 fails with 403 AuthorizationFailure. From my laptop in the office it works. The private endpoint shows as Approved. What is going on?"',
    brief: 'stfinarchprod01 now has a private endpoint in snet-privatelink, and its public endpoint only allows the office range {ip}. The spoke network vnet-finance uses the domain controllers in the hub, 10.0.0.4 and 10.0.0.5, as its DNS servers.',
    hint: 'A private endpoint only helps if the name resolves to its private address. Check what vm-recon-01 gets back for the storage name, and which server answers.',
    logs: {
      resource: `09:02:15|e|StorageBlobLogs: PutBlob 403 AuthorizationFailure. stfinarchprod01/recon/2026-12-22.csv. app-recon (managed identity). Caller IP 20.90.141.7, the public address of nat-finance.
09:02:15|e!|StorageBlobLogs: the request reached the public endpoint from 20.90.141.7, which is not an allowed network. It did not come through the private endpoint.
09:30:44||StorageBlobLogs: GetBlob 200. stfinarchprod01/reports/2026-11-summary.pdf. raj.patel@{dom}. Caller IP in the office range.` },
    res: { t: 'vnet-finance', ty: 'Virtual network (spoke)', path: 'Virtual networks > vnet-finance > DNS servers', rows: [
      ['DNS servers', 'DNS servers', 'Custom: 10.0.0.4, 10.0.0.5 (dc01 and dc02 in vnet-hub)', '!'],
      ['Peerings', 'vnet-hub', 'Connected'],
      ['Private endpoint pe-stfinarchprod01-blob', 'Connection state', 'Approved'],
      ['Private endpoint pe-stfinarchprod01-blob', 'Private IP', '10.30.9.4 (snet-privatelink)'],
      ['Private DNS zone privatelink.blob.core.windows.net', 'Record', 'stfinarchprod01, A, 10.30.9.4'],
      ['Private DNS zone privatelink.blob.core.windows.net', 'Virtual network links', 'vnet-hub'],
      ['Storage account stfinarchprod01', 'Public network access', 'Enabled from selected networks: the office range {ip}']] },
    shell: [{ cmd: 'az vm run-command invoke -g rg-finance-prod -n vm-recon-01 --command-id RunShellScript --scripts "nslookup stfinarchprod01.blob.core.windows.net"', out: `[stdout]
!Server:   10.0.0.4
Address:  10.0.0.4#53
Non-authoritative answer:
stfinarchprod01.blob.core.windows.net  canonical name = stfinarchprod01.privatelink.blob.core.windows.net.
stfinarchprod01.privatelink.blob.core.windows.net  canonical name = blob.prdstr03a.store.core.windows.net.
Name:    blob.prdstr03a.store.core.windows.net
!Address: 20.150.18.36` },
      { cmd: 'Invoke-Command -ComputerName dc01 { Get-DnsServerForwarder; Get-DnsServerZone | Where-Object ZoneType -eq Forwarder }', out: `!IPAddress        : {192.168.10.53, 192.168.10.54}
UseRootHint      : True
Timeout(s)       : 3

ZoneName              ZoneType    MasterServers
--------              --------    -------------
corp.contoso.local    Forwarder   {192.168.10.53, 192.168.10.54}` }],
    q: 'Why does vm-recon-01 still use the public endpoint?',
    o: ['vm-recon-01 asks the domain controllers, which forward storage names to on-premises DNS and get the public address; they never ask Azure DNS, where the private zone lives', 'The private endpoint is not approved yet', 'The private DNS zone has no record for stfinarchprod01', 'The storage firewall blocks the private endpoint'], a: 0,
    why: 'The private endpoint and its record are fine. But vnet-finance sends DNS to dc01 and dc02, and they forward everything they do not own to the on-premises servers, which only know public DNS. So the name resolves to 20.150.18.36, the job goes out through the NAT gateway to the public endpoint, and the storage firewall refuses it. Azure DNS at 168.63.129.16 would answer from the private zone linked to vnet-hub, where the domain controllers live.',
    fix: [['On dc01 and dc02, add a conditional forwarder for blob.core.windows.net to 168.63.129.16', 'need', 'The domain controllers ask Azure DNS for storage names. Azure DNS answers from the private zone linked to vnet-hub, so vm-recon-01 gets 10.30.9.4.', 'DNS servers', 'Still the public address: the domain controllers still send storage names to the on-premises servers.'],
      ['Link the private DNS zone to vnet-finance as well', 'no', 'vm-recon-01 does not ask Azure DNS: it asks the domain controllers, so the extra link changes nothing.', 'Private DNS'],
      ['Allow nat-finance\'s public IP in the storage firewall', 'no', 'The job would run, but finance data would keep crossing the public endpoint, which is what the private endpoint was built to stop.', 'Storage account'],
      ['Add the storage name to the hosts file on vm-recon-01', 'no', 'It hides the problem on one VM and breaks quietly if the endpoint\'s address changes. Every other VM still gets the public address.', 'VM'],
      ['Flush the DNS cache on vm-recon-01 after the change', 'ok', 'Optional: the old public answer may be cached for a few minutes.', 'VM']],
    done: { shell: { 0: `[stdout]
Server:   10.0.0.4
Address:  10.0.0.4#53
Non-authoritative answer:
stfinarchprod01.blob.core.windows.net  canonical name = stfinarchprod01.privatelink.blob.core.windows.net.
Name:    stfinarchprod01.privatelink.blob.core.windows.net
Address: 10.30.9.4`, 1: `IPAddress        : {192.168.10.53, 192.168.10.54}
UseRootHint      : True
Timeout(s)       : 3

ZoneName              ZoneType    MasterServers
--------              --------    -------------
blob.core.windows.net Forwarder   {168.63.129.16}
corp.contoso.local    Forwarder   {192.168.10.53, 192.168.10.54}` },
      logs: { resource: '09:51:20||StorageBlobLogs: PutBlob 201. stfinarchprod01/recon/2026-12-22.csv. app-recon (managed identity). Caller IP 10.30.4.21, through the private endpoint pe-stfinarchprod01-blob.' } },
    learn: 'A private endpoint is only as good as DNS. With your own DNS servers, forward the public storage zone to 168.63.129.16 from a network linked to the private DNS zone, then prove it with nslookup from the VM.',
    sol: ['Read the storage log: the job reaches the public endpoint from the NAT address, so the private endpoint is not used.', 'Run nslookup on vm-recon-01: dc01 answers with the public address.', 'Read vnet-finance\'s DNS servers: the domain controllers, which forward everything they do not own to on-premises DNS.', 'On dc01 and dc02, add a conditional forwarder for blob.core.windows.net to 168.63.129.16.', 'Flush the cache on vm-recon-01 and run nslookup again: 10.30.9.4. The next upload arrives through the private endpoint.'],
    cli: `# On a domain controller: the forwarder zone replicates to every DNS server in the forest
Add-DnsServerConditionalForwarderZone -Name "blob.core.windows.net" -MasterServers 168.63.129.16 -ReplicationScope "Forest"
# Then on vm-recon-01
sudo resolvectl flush-caches && nslookup stfinarchprod01.blob.core.windows.net`,
    mods: ['maz2', 'm5-az'] },

  // ================================================================ GOOGLE CLOUD
  { id: 'tgcp1', track: 'gcp', level: 'Basic', prov: 'access', title: 'The auditor cannot be given access to the bucket',
    who: 'Grace Lee', dept: 'Finance', first: 'admin',
    ticket: '"The external auditor needs to read the year-end files in contoso-fin-archive-prod. When I add auditor@partner.example in the bucket\'s permissions, the console refuses with a message about a permitted customer. Can you add him for me?"',
    brief: 'The audit starts on Monday. The auditor works for Partner Audit LLP and has a Google account at partner.example.',
    hint: 'The error comes from an organisation policy, not from Grace\'s role. Read which policy it is, and think about which identities it allows.',
    logs: {
      admin: `09:40:18||SetLabels: OK. Bucket contoso-fin-archive-prod. Principal: grace.lee@{dom}.
10:02:41|e|SetIamPolicy: FAILED_PRECONDITION. Bucket contoso-fin-archive-prod. Principal: grace.lee@{dom}.
10:02:41|e!|One or more users named in the policy do not belong to a permitted customer. Member: user:auditor@partner.example. Constraint: constraints/iam.allowedPolicyMemberDomains.
10:05:18|e|SetIamPolicy: FAILED_PRECONDITION. Bucket contoso-fin-archive-prod. Principal: grace.lee@{dom}.` },
    res: { t: 'Domain restricted sharing', ty: 'Organisation policy iam.allowedPolicyMemberDomains', path: 'IAM & Admin > Organisation policies > Domain restricted sharing', rows: [
      ['Policy', 'Applies to', 'Organisation {dom}, inherited by every folder and project'],
      ['Policy', 'Policy enforcement', 'Allow only the listed values', '!'],
      ['Policy', 'Allowed values', 'Your Cloud Identity customer ID, C03xk2p9q', '!'],
      ['Bucket contoso-fin-archive-prod', 'Access control', 'Uniform'],
      ['Bucket contoso-fin-archive-prod', 'Public access prevention', 'Enforced']] },
    acc: [{ t: 'Bucket contoso-fin-archive-prod: permissions', cols: ['Principal', 'Role', 'Granted on'], rows: [
      ['group:finance-analysts@{dom}', 'Storage Object Viewer', 'This bucket'],
      ['user:grace.lee@{dom}', 'Storage Admin', 'This bucket'],
      ['group:platform-engineers@{dom}', 'Storage Admin', 'Project fin-archive-prod'],
      ['serviceAccount:sa-batch@fin-batch-prod.iam.gserviceaccount.com', 'Storage Object Creator', 'This bucket']] }],
    q: 'Why will the console not add the auditor?',
    o: ['Domain restricted sharing only allows identities from your own organisation, and auditor@partner.example belongs to another', 'Grace has no permission to change the bucket\'s IAM', 'Uniform bucket-level access blocks new members', 'Public access prevention blocks every outside user'], a: 0,
    why: 'The audit log shows FAILED_PRECONDITION from constraints/iam.allowedPolicyMemberDomains, not PERMISSION_DENIED: Grace has Storage Admin on the bucket, so her role is fine. The organisation policy allows only principals from your own Cloud Identity customer, and the auditor\'s account is at partner.example. Public access prevention is about allUsers, not named outside accounts.',
    fix: [['Add the auditor to a group in your own domain that allows outside members, partner-auditors@{dom}, and grant the group Storage Object Viewer on the bucket', 'need', 'The binding names a group your organisation owns, so the policy allows it.', 'Admin console and bucket', 'Still refused: the binding still names an account from outside your organisation.'],
      ['Turn off domain restricted sharing for the organisation', 'no', 'It protects every project. Turning it off lets anyone grant access to any outside account.', 'Organisation policy'],
      ['Give the auditor Viewer on the project instead', 'no', 'The same policy blocks it, and Viewer would show him far more than the year-end files.', 'IAM'],
      ['Set a date to take him out of the group when the audit ends', 'ok', 'Good practice: outside access should end when the work does.', 'Calendar']],
    done: { logs: { admin: '10:31:02||SetIamPolicy: OK. Bucket contoso-fin-archive-prod: group:partner-auditors@{dom} added as Storage Object Viewer. Principal: admin@{dom}.' },
      acc: [{ t: 'Bucket contoso-fin-archive-prod: permissions', cols: ['Principal', 'Role', 'Granted on'], rows: [['group:finance-analysts@{dom}', 'Storage Object Viewer', 'This bucket'], ['group:partner-auditors@{dom}', 'Storage Object Viewer', 'This bucket'], ['user:grace.lee@{dom}', 'Storage Admin', 'This bucket'], ['group:platform-engineers@{dom}', 'Storage Admin', 'Project fin-archive-prod'], ['serviceAccount:sa-batch@fin-batch-prod.iam.gserviceaccount.com', 'Storage Object Creator', 'This bucket']] }] },
    learn: 'Domain restricted sharing checks who is named in a binding. Name a group your organisation owns, put the outside person in it, and set a date to remove them.',
    sol: ['Read the audit log: FAILED_PRECONDITION from constraints/iam.allowedPolicyMemberDomains, not a missing role.', 'Read the organisation policy: only your own customer ID is allowed.', 'In the Google Admin console, add auditor@partner.example to partner-auditors@{dom}, a group that allows outside members.', 'Grant partner-auditors@{dom} Storage Object Viewer on the bucket, and set a date to remove him.'],
    cli: `gcloud identity groups memberships add --group-email=partner-auditors@{dom} --member-email=auditor@partner.example
gcloud storage buckets add-iam-policy-binding gs://contoso-fin-archive-prod --member=group:partner-auditors@{dom} --role=roles/storage.objectViewer`,
    mods: ['m3-gcp', 'm7-gcp'] },

  { id: 'tgcp2', track: 'gcp', level: 'Basic', prov: 'compute', title: 'SSH through IAP times out on the batch VM',
    who: 'Raj Patel', dept: 'Finance systems', first: 'net',
    ticket: '"I cannot SSH to vm-batch-01 any more. The SSH button through IAP spins and then says it failed to connect to the backend. vm-web-01 works fine, and I have the same roles on both."',
    brief: 'vm-batch-01 was rebuilt yesterday from a new instance template, tpl-batch-v7. It has no external IP. Firewall Rules Logging is on for the deny rule.',
    hint: 'IAP connects from its own address range, so a firewall rule has to let it in. Which rule should allow vm-batch-01, and does it apply to that VM?',
    logs: {
      net: `10:12:07||ALLOWED: 35.235.240.33 to vm-web-01:22 (tcp). Rule allow-iap-ssh.
10:14:51|e|DENIED: 35.235.241.19 to vm-batch-01:22 (tcp). Rule deny-all-ingress.
10:15:30|e|DENIED: 35.235.241.19 to vm-batch-01:22 (tcp). Rule deny-all-ingress.`,
      admin: `Mon 17:22:40||compute.instanceTemplates.insert: OK. tpl-batch-v7. Principal: sa-pipeline@fin-batch-prod.iam.gserviceaccount.com.
Mon 18:03:12||compute.instances.insert: OK. vm-batch-01 in {gcz}, from tpl-batch-v7. Principal: sa-pipeline@fin-batch-prod.iam.gserviceaccount.com.` },
    res: { t: 'vm-batch-01', ty: 'VM instance', path: 'Compute Engine > VM instances > vm-batch-01', rows: [
      ['Details', 'Status', 'Running'],
      ['Details', 'Zone', '{gcz}'],
      ['Networking', 'Network tags', 'batch', '!'],
      ['Networking', 'External IP', 'None'],
      ['Networking', 'Internal IP', '10.10.2.4 (snet-batch)'],
      ['Security', 'OS Login', 'Enabled'],
      ['VM vm-web-01, for comparison', 'Network tags', 'web, ssh-iap']] },
    net: [{ t: 'Firewall rules: vpc-prod', cols: ['Priority', 'Name', 'Direction', 'Targets', 'Source', 'Ports', 'Action'], rows: [
      ['1000', 'allow-iap-ssh', 'Ingress', 'Tag: ssh-iap', '35.235.240.0/20', 'tcp:22', 'Allow', '!'],
      ['1000', 'allow-health-checks', 'Ingress', 'Tag: web', '35.191.0.0/16, 130.211.0.0/22', 'tcp:443', 'Allow'],
      ['65534', 'deny-all-ingress (logged)', 'Ingress', 'All instances', '0.0.0.0/0', 'All', 'Deny'],
      ['65535', 'Implied deny ingress', 'Ingress', 'All instances', '0.0.0.0/0', 'All', 'Deny'],
      ['65535', 'Implied allow egress', 'Egress', 'All instances', '0.0.0.0/0', 'All', 'Allow']] }],
    acc: [{ t: 'IAM: project fin-batch-prod', cols: ['Principal', 'Role', 'Granted on'], rows: [['user:raj.patel@{dom}', 'IAP-secured Tunnel User', 'Project'], ['user:raj.patel@{dom}', 'Compute OS Login', 'Project'], ['group:platform-engineers@{dom}', 'Compute Instance Admin (v1)', 'Folder Finance']] }],
    shell: [{ cmd: 'gcloud compute ssh vm-batch-01 --zone={gcz} --tunnel-through-iap --troubleshoot', out: `Starting ssh troubleshooting for instance vm-batch-01 in zone {gcz}
---- Checking network connectivity ----
!Connectivity test result: UNREACHABLE. No firewall rule allows ingress from 35.235.240.0/20 to vm-batch-01 on tcp:22.
---- Checking user permissions ----
User permissions: OK (IAP-secured Tunnel User, Compute OS Login).
---- Checking VM status ----
VM status: RUNNING. Guest environment: OK.` }],
    q: 'Why does IAP fail to reach vm-batch-01?',
    o: ['The rebuilt VM does not carry the ssh-iap network tag, so the rule that allows IAP on port 22 does not apply to it', 'Raj is missing the IAP-secured Tunnel User role', 'The VM needs an external IP for IAP to work', 'OS Login is turned on'], a: 0,
    why: 'Firewall rules apply to VMs by their targets: allow-iap-ssh targets the network tag ssh-iap. The new instance template only sets the tag batch, so no rule allows IAP\'s range 35.235.240.0/20 to vm-batch-01 on 22, and deny-all-ingress drops it. Raj\'s roles are fine: the troubleshooter checks them, and he reaches vm-web-01, which has the tag.',
    fix: [['Add the ssh-iap network tag to vm-batch-01, and to a new instance template, tpl-batch-v8', 'need', 'allow-iap-ssh applies to the VM again, and the next rebuild keeps the tag. Instance templates cannot be edited, so a new one is made.', 'Compute Engine', 'Still denied: vm-batch-01 still does not carry the ssh-iap tag.'],
      ['Give vm-batch-01 an external IP and allow 22 from 0.0.0.0/0', 'no', 'It puts SSH on the internet. IAP exists so that you never need to.', 'VPC network'],
      ['Give Raj Owner on the project', 'no', 'His roles already pass the checks. A firewall rule decides this, and Owner would give him far too much.', 'IAM'],
      ['Delete deny-all-ingress', 'no', 'The implied rule underneath denies the same traffic, so nothing improves, and you lose the log of what is denied.', 'VPC network']],
    done: { res: { 2: 'batch, ssh-iap' }, logs: { net: '10:42:18||ALLOWED: 35.235.241.19 to vm-batch-01:22 (tcp). Rule allow-iap-ssh.' },
      shell: { 0: `Starting ssh troubleshooting for instance vm-batch-01 in zone {gcz}
---- Checking network connectivity ----
Connectivity test result: REACHABLE through allow-iap-ssh.
---- Checking user permissions ----
User permissions: OK (IAP-secured Tunnel User, Compute OS Login).
---- Checking VM status ----
VM status: RUNNING. Guest environment: OK.` } },
    learn: 'A VPC firewall rule only applies to the VMs it targets. Put the tags you rely on in the instance template, so a rebuild cannot drop them, and log your deny rules so you can see what they stop.',
    sol: ['Read the firewall log: IAP\'s address is DENIED on 22 by deny-all-ingress.', 'Run the SSH troubleshooter: no rule allows IAP\'s range to vm-batch-01, and permissions are fine.', 'Compare the tags: vm-batch-01 has batch; allow-iap-ssh targets ssh-iap.', 'Add ssh-iap to vm-batch-01, and create tpl-batch-v8 with the tag.', 'SSH through IAP again: the log shows ALLOWED by allow-iap-ssh.'],
    cli: `gcloud compute instances add-tags vm-batch-01 --zone={gcz} --tags=ssh-iap
gcloud compute ssh vm-batch-01 --zone={gcz} --tunnel-through-iap`,
    mods: ['mgcp2'] },

  { id: 'tgcp3', track: 'gcp', level: 'Intermediate', prov: 'network', title: 'Batch VMs cannot download the vendor\'s update',
    who: 'Ana Costa', dept: 'Data team', first: 'serial',
    ticket: '"The nightly job on vm-batch-02 failed because it could not download the vendor\'s update from packages.ledgerworks.example. The web servers in the same project reach the internet fine. Nothing changed on our side."',
    brief: 'VMs in vpc-prod have no external IPs. The Cloud NAT gateway nat-prod, on the router cr-prod, gives them outbound access. snet-batch was added last month.',
    hint: 'Without an external IP, the only way out is Cloud NAT. Which subnets does nat-prod serve?',
    logs: {
      serial: `02:00:03||ledger-sync[1450]: Downloading https://packages.ledgerworks.example/v9/update.tar.gz
02:00:33|e|ledger-sync[1450]: Connection timed out after 30 seconds.
02:01:33|e|ledger-sync[1450]: Giving up after 3 attempts.`,
      admin: `Nov 20 14:11:02||compute.subnetworks.insert: OK. snet-batch (10.10.2.0/24) in {gcr}. Principal: sa-pipeline@fin-batch-prod.iam.gserviceaccount.com.
Nov 20 14:30:55||compute.instances.insert: OK. vm-batch-02 in {gcz}. Principal: sa-pipeline@fin-batch-prod.iam.gserviceaccount.com.` },
    res: { t: 'nat-prod', ty: 'Cloud NAT gateway on router cr-prod', path: 'Network services > Cloud NAT > nat-prod', rows: [
      ['Gateway', 'Region', '{gcr}'],
      ['Gateway', 'Router', 'cr-prod'],
      ['Source', 'Subnets this gateway serves', 'Custom: snet-web (primary range)', '!'],
      ['Source', 'NAT IP addresses', 'Automatic'],
      ['Logging', 'Translation and errors', 'Errors only'],
      ['VM vm-batch-02', 'Subnet', 'snet-batch (10.10.2.0/24)'],
      ['VM vm-batch-02', 'External IP', 'None']] },
    shell: [{ cmd: 'gcloud compute routers nats describe nat-prod --router=cr-prod --region={gcr}', out: `name: nat-prod
natIpAllocateOption: AUTO_ONLY
!sourceSubnetworkIpRangesToNat: LIST_OF_SUBNETWORKS
subnetworks:
!- name: projects/fin-batch-prod/regions/{gcr}/subnetworks/snet-web
  sourceIpRangesToNat:
  - ALL_IP_RANGES
logConfig:
  enable: true
  filter: ERRORS_ONLY` }],
    q: 'Why can vm-batch-02 not reach the vendor?',
    o: ['nat-prod only serves snet-web, so VMs in snet-batch have no way out to the internet', 'The vendor blocks Google Cloud addresses', 'There is no default route to the internet', 'An egress firewall rule denies port 443'], a: 0,
    why: 'A VM without an external IP reaches the internet only through Cloud NAT, and a NAT gateway only translates the subnets it is set to serve. nat-prod lists snet-web alone, because snet-batch was added later. The default route exists and egress is allowed by the implied rule, so the packets have a route but nothing translates them.',
    fix: [['Add snet-batch to the subnets nat-prod serves', 'need', 'VMs in snet-batch go out through the same NAT addresses as the web servers.', 'Cloud NAT', 'Still timing out: nat-prod still serves snet-web only.'],
      ['Give vm-batch-02 an external IP', 'no', 'It breaks the no-external-IP standard, exposes the VM, and the next batch VM would fail the same way.', 'Compute Engine'],
      ['Add an egress firewall rule allowing tcp:443 to 0.0.0.0/0', 'no', 'Egress is already allowed by the implied rule. The firewall is not the problem.', 'VPC network'],
      ['Turn on Private Google Access for snet-batch', 'no', 'It reaches Google APIs only, not a vendor\'s servers on the internet.', 'VPC network']],
    done: { res: { 2: 'Custom: snet-web and snet-batch (primary ranges)' },
      shell: { 0: `name: nat-prod
natIpAllocateOption: AUTO_ONLY
sourceSubnetworkIpRangesToNat: LIST_OF_SUBNETWORKS
subnetworks:
- name: projects/fin-batch-prod/regions/{gcr}/subnetworks/snet-web
  sourceIpRangesToNat:
  - ALL_IP_RANGES
- name: projects/fin-batch-prod/regions/{gcr}/subnetworks/snet-batch
  sourceIpRangesToNat:
  - ALL_IP_RANGES
logConfig:
  enable: true
  filter: ERRORS_ONLY` },
      logs: { serial: `10:20:41||ledger-sync[2210]: Downloading https://packages.ledgerworks.example/v9/update.tar.gz
10:20:44||ledger-sync[2210]: Download complete. Update applied.` } },
    learn: 'Cloud NAT serves the subnets you list. When you add a subnet, add it to the NAT gateway too, or set the gateway to serve every subnet in the region if that is your standard.',
    sol: ['Read the serial output: the download times out.', 'Rule out the firewall and routes: egress is allowed and the default route exists.', 'Read nat-prod: it serves snet-web only, and vm-batch-02 is in snet-batch.', 'Add snet-batch to nat-prod.', 'Run the job again: the download completes.'],
    cli: 'gcloud compute routers nats update nat-prod --router=cr-prod --region={gcr} --nat-custom-subnet-ip-ranges=snet-web,snet-batch',
    mods: ['mgcp2'] },

  { id: 'tgcp4', track: 'gcp', level: 'Intermediate', prov: 'gov', title: 'The pipeline cannot create a service account key',
    who: 'Leo Martin', dept: 'Web team', first: 'admin',
    ticket: '"Our new deployment pipeline needs a key for sa-deploy so it can run Terraform. Creating the key fails with a precondition error, even though I am Owner on the project. Can you create the key and send it to me?"',
    brief: 'The pipeline runs in the team\'s hosted CI service, outside Google Cloud. The organisation was created in 2025.',
    hint: 'Owner is not the issue: the error is a precondition. Look for the organisation policy that applies to the project.',
    logs: {
      admin: `11:02:15|e|google.iam.admin.v1.CreateServiceAccountKey: FAILED_PRECONDITION. sa-deploy@web-prod.iam.gserviceaccount.com. Principal: leo.martin@{dom}.
11:02:15|e!|Key creation is not allowed on this service account. Constraint: constraints/iam.disableServiceAccountKeyCreation.
11:04:47|e|google.iam.admin.v1.CreateServiceAccountKey: FAILED_PRECONDITION. Principal: leo.martin@{dom}.` },
    res: { t: 'Disable service account key creation', ty: 'Organisation policy iam.disableServiceAccountKeyCreation', path: 'IAM & Admin > Organisation policies > Disable service account key creation', rows: [
      ['Policy', 'Source', 'Organisation {dom}: the Google Cloud security baseline, set when the organisation was created', '!'],
      ['Policy', 'Enforcement', 'Enforced', '!'],
      ['Policy', 'Effective on project web-prod', 'Enforced (inherited)'],
      ['Workload Identity Federation', 'Pools', 'None yet'],
      ['Service account sa-deploy', 'Roles', 'Editor on project web-prod']] },
    q: 'Why can Leo not create a key for sa-deploy?',
    o: ['The organisation policy that disables service account key creation is enforced for the whole organisation', 'Leo needs Service Account Key Admin as well as Owner', 'sa-deploy already has 10 keys', 'Keys can only be created from Cloud Shell'], a: 0,
    why: 'FAILED_PRECONDITION with constraints/iam.disableServiceAccountKeyCreation means an organisation policy stopped it, whatever role Leo has. Organisations created since May 2024 get this policy by default, because key files leak and do not expire on their own.',
    fix: [['Set up Workload Identity Federation for the CI service, and let the pipeline impersonate sa-deploy', 'need', 'The pipeline gets short-lived tokens, with no key file to leak.', 'IAM', 'Still no way in: the pipeline has neither a key nor a federated identity.'],
      ['Ask for a policy exception on web-prod so a key can be created', 'no', 'A long-lived key in a CI service is the risk the policy exists to stop, and federation does the job without it.', 'Organisation policy'],
      ['Create the key on your own laptop and send it to Leo', 'no', 'The same policy blocks it everywhere, and sending keys around is how they leak.', 'IAM'],
      ['Swap sa-deploy\'s Editor role for the narrower roles its Terraform needs', 'ok', 'Optional but worth it: the pipeline only needs what it deploys.', 'IAM']],
    done: { res: { 3: 'ci-pool, with the OIDC provider ci-oidc (trusts the team\'s CI organisation only)' },
      logs: { admin: `11:40:12||CreateWorkloadIdentityPool: OK. ci-pool. Principal: admin@{dom}.
11:41:30||SetIamPolicy: OK. sa-deploy: Workload Identity User for the ci-pool identities of the web-infra repository. Principal: admin@{dom}.`, data: '11:52:08||GenerateAccessToken: OK. sa-deploy, impersonated by a federated identity from ci-pool.' } },
    learn: 'Treat a request for a service account key as a design question. For pipelines outside Google Cloud, Workload Identity Federation gives short-lived tokens, and the secure-by-default policy can stay on.',
    sol: ['Read the audit log: FAILED_PRECONDITION from constraints/iam.disableServiceAccountKeyCreation.', 'Read the policy: enforced at the organisation, part of the security baseline.', 'Create a workload identity pool and an OIDC provider that trusts only your CI organisation.', 'Let the pipeline\'s identity impersonate sa-deploy with Workload Identity User.', 'Run the pipeline: it gets a short-lived token, with no key.'],
    cli: `gcloud iam workload-identity-pools create ci-pool --location=global
gcloud iam workload-identity-pools providers create-oidc ci-oidc --location=global --workload-identity-pool=ci-pool --issuer-uri=https://token.ci.example --attribute-mapping="google.subject=assertion.sub,attribute.repository=assertion.repository" --attribute-condition="assertion.repository_owner=='contoso'"
gcloud iam service-accounts add-iam-policy-binding sa-deploy@web-prod.iam.gserviceaccount.com --role=roles/iam.workloadIdentityUser --member="principalSet://iam.googleapis.com/projects/<project-number>/locations/global/workloadIdentityPools/ci-pool/attribute.repository/contoso/web-infra"`,
    mods: ['mgcp4', 'm7-gcp'] },

  { id: 'tgcp5', track: 'gcp', level: 'Advanced', prov: 'secrets', title: 'The rebuilt batch VM cannot read its secret',
    who: 'Tom Reid', dept: 'Finance systems', first: 'data',
    ticket: '"Since vm-batch-03 was rebuilt last night, the payment export fails at the first step: it cannot read db-password from Secret Manager. The code has not changed and the secret is still there."',
    brief: 'The batch VMs run as their own service account, sa-batch, which holds Secret Manager Secret Accessor on db-password. Data Access audit logs are on for Secret Manager.',
    hint: 'Compare the identity the VM uses now with the identity that was given access to the secret.',
    logs: {
      data: `Mon 02:00:04||AccessSecretVersion: OK. projects/fin-batch-prod/secrets/db-password/versions/latest. Principal: sa-batch@fin-batch-prod.iam.gserviceaccount.com.
02:00:05|e|AccessSecretVersion: PERMISSION_DENIED. projects/fin-batch-prod/secrets/db-password/versions/latest.
02:00:05|e!|Principal: 123456789012-compute@developer.gserviceaccount.com. Permission secretmanager.versions.access denied.
02:05:07|e|AccessSecretVersion: PERMISSION_DENIED. Principal: 123456789012-compute@developer.gserviceaccount.com.`,
      admin: '22:14:30|!|compute.instances.insert: OK. vm-batch-03 in {gcz}, with the default service account. Principal: raj.patel@{dom}.' },
    res: { t: 'vm-batch-03', ty: 'VM instance', path: 'Compute Engine > VM instances > vm-batch-03', rows: [
      ['Details', 'Status', 'Running'],
      ['Details', 'Created', 'Yesterday at 22:14 by raj.patel@{dom}'],
      ['API and identity management', 'Service account', 'Compute Engine default service account (123456789012-compute@developer.gserviceaccount.com)', '!'],
      ['API and identity management', 'Access scopes', 'Allow full access to all Cloud APIs'],
      ['VM vm-batch-01, for comparison', 'Service account', 'sa-batch@fin-batch-prod.iam.gserviceaccount.com']] },
    acc: [{ t: 'Secret db-password: permissions', cols: ['Principal', 'Role', 'Granted on'], rows: [['serviceAccount:sa-batch@fin-batch-prod.iam.gserviceaccount.com', 'Secret Manager Secret Accessor', 'This secret'], ['group:platform-engineers@{dom}', 'Secret Manager Admin', 'Project fin-batch-prod']] }],
    q: 'Why does the export fail on the rebuilt VM?',
    o: ['vm-batch-03 was rebuilt with the Compute Engine default service account instead of sa-batch, and only sa-batch can read the secret', 'The secret\'s latest version was disabled', 'The VM\'s access scopes block Secret Manager', 'Data Access audit logs stop secrets being read'], a: 0,
    why: 'The denied principal is the Compute Engine default service account, and the VM\'s settings confirm it: the rebuild did not attach sa-batch. Access to db-password is granted to sa-batch only. The access scopes allow all Cloud APIs, so they are not the limit.',
    fix: [['Stop vm-batch-03, set its service account to sa-batch, and start it again', 'need', 'The job runs as the identity that can read the secret. A VM\'s service account can only be changed while it is stopped.', 'Compute Engine', 'Still denied: the VM still runs as the default service account.'],
      ['Grant Secret Manager Secret Accessor to the default compute service account', 'no', 'Every VM in the project that uses the default account could then read the finance database password.', 'Secret Manager'],
      ['Create a key for sa-batch and copy it onto the VM', 'no', 'Key files leak, and the organisation policy blocks key creation anyway. Attach the service account instead.', 'IAM'],
      ['Set sa-batch in the way the VM is built, so the next rebuild keeps it', 'ok', 'Optional, and the real fix for next time.', 'Compute Engine']],
    done: { res: { 2: 'sa-batch@fin-batch-prod.iam.gserviceaccount.com' }, logs: { data: '10:22:40||AccessSecretVersion: OK. projects/fin-batch-prod/secrets/db-password/versions/latest. Principal: sa-batch@fin-batch-prod.iam.gserviceaccount.com.' } },
    learn: 'Grant access to a workload\'s own service account, and make sure every way of building the VM attaches it. The default compute account is shared by everything that forgets.',
    sol: ['Read the Data Access log: PERMISSION_DENIED for the Compute Engine default service account.', 'Read the VM: it runs as the default account, not sa-batch.', 'Check the secret\'s permissions: only sa-batch can read it.', 'Stop vm-batch-03, set its service account to sa-batch, and start it.', 'Run the export again: AccessSecretVersion OK for sa-batch.'],
    cli: `gcloud compute instances stop vm-batch-03 --zone={gcz}
gcloud compute instances set-service-account vm-batch-03 --zone={gcz} --service-account=sa-batch@fin-batch-prod.iam.gserviceaccount.com --scopes=cloud-platform
gcloud compute instances start vm-batch-03 --zone={gcz}`,
    mods: ['mgcp3'] },

  { id: 'tgcp6', track: 'gcp', level: 'Expert', prov: 'network', title: 'The export broke when the data perimeter went live',
    who: 'Grace Lee', dept: 'Finance', first: 'denied',
    logMeta: { denied: ['denied', 'Policy denied audit logs', 'VPC Service Controls denials across the organisation'] },
    ticket: '"The month-end export from the batch project to the archive bucket failed last night with an error about the organisation\'s policy. It ran fine last month, and neither the bucket nor the service account has changed."',
    brief: 'Security turned on a VPC Service Controls perimeter, sp-finance, yesterday at 18:00. The batch project fin-batch-prod is shared with the analytics team.',
    hint: 'Read the denial: it names a violation reason. Then compare the perimeter\'s projects with the two projects in the request.',
    logs: {
      denied: `02:00:09|e|storage.objects.create: Request is prohibited by organization's policy. vpcServiceControlsUniqueIdentifier: 7Fq2Lw9xR3.
02:00:09|e!|Violation reason: RESOURCES_NOT_IN_SAME_SERVICE_PERIMETER. Caller sa-batch@fin-batch-prod.iam.gserviceaccount.com, from project fin-batch-prod, outside the perimeter. Target bucket contoso-fin-archive-prod, in project fin-archive-prod, inside sp-finance.`,
      admin: `18:00:12||UpdateServicePerimeter: OK. sp-finance: enforced. Principal: security-admin@{dom}.
09:12:44||SetLabels: OK. Bucket contoso-fin-archive-prod. Principal: grace.lee@{dom}.` },
    res: { t: 'sp-finance', ty: 'Service perimeter (VPC Service Controls)', path: 'Security > VPC Service Controls > sp-finance', rows: [
      ['Perimeter', 'Mode', 'Enforced'],
      ['Perimeter', 'Protected projects', 'fin-archive-prod', '!'],
      ['Perimeter', 'Restricted services', 'storage.googleapis.com, secretmanager.googleapis.com, bigquery.googleapis.com'],
      ['Perimeter', 'Ingress rules', 'None', '!'],
      ['Perimeter', 'Egress rules', 'None'],
      ['Project fin-batch-prod', 'Also used by', 'The analytics team: 14 VMs and 3 service accounts that read data from many departments']] },
    acc: [{ t: 'Bucket contoso-fin-archive-prod: permissions', cols: ['Principal', 'Role', 'Granted on'], rows: [['serviceAccount:sa-batch@fin-batch-prod.iam.gserviceaccount.com', 'Storage Object Creator', 'This bucket'], ['group:finance-analysts@{dom}', 'Storage Object Viewer', 'This bucket']] }],
    q: 'Why was the export blocked?',
    o: ['fin-batch-prod is outside sp-finance and no ingress rule lets sa-batch write to the archive bucket, so the perimeter blocks the call', 'sa-batch lost its Storage Object Creator role', 'The bucket\'s retention policy stops new objects', 'Domain restricted sharing blocks service accounts'], a: 0,
    why: 'VPC Service Controls checks where a call comes from, not just who makes it. sa-batch still has its role, but it calls from fin-batch-prod, outside the perimeter, into fin-archive-prod, inside it. With no ingress rule, the call is refused with RESOURCES_NOT_IN_SAME_SERVICE_PERIMETER.',
    fix: [['Add an ingress rule to sp-finance: from sa-batch in fin-batch-prod, to storage.googleapis.com in fin-archive-prod, for creating objects only', 'need', 'The one flow the business needs crosses the perimeter, and nothing else does.', 'VPC Service Controls', 'Still blocked: no ingress rule matches sa-batch\'s call.'],
      ['Add fin-batch-prod to the perimeter', 'no', 'The analytics team\'s workloads in that project could then reach finance data too. A narrow ingress rule keeps the perimeter tight.', 'VPC Service Controls'],
      ['Switch the perimeter to dry-run mode', 'no', 'Dry run only logs, so it would switch off the protection for all finance data to fix one job.', 'VPC Service Controls'],
      ['Try the rule in the perimeter\'s dry-run configuration first', 'ok', 'Optional and wise: the dry-run log shows whether the rule matches before you enforce it.', 'VPC Service Controls']],
    done: { res: { 3: '1 rule: sa-batch from fin-batch-prod, to storage.googleapis.com objects.create in fin-archive-prod' },
      logs: { admin: '10:50:31||UpdateServicePerimeter: OK. sp-finance: ingress rule added for sa-batch. Principal: security-admin@{dom}.', data: '11:02:44||storage.objects.create: OK. contoso-fin-archive-prod/exports/2026-12.csv. Principal: sa-batch@fin-batch-prod.iam.gserviceaccount.com.' } },
    learn: 'A perimeter stops data crossing its edge, whoever has the role. When a needed flow breaks, add the narrowest ingress or egress rule, try it in dry run, then enforce it.',
    sol: ['Read the denial: RESOURCES_NOT_IN_SAME_SERVICE_PERIMETER, from fin-batch-prod into fin-archive-prod.', 'Read the perimeter: fin-archive-prod is inside, fin-batch-prod is not, and there are no ingress rules.', 'Write an ingress rule for sa-batch, from fin-batch-prod, to storage.objects.create in fin-archive-prod.', 'Try it in dry run, then enforce it.', 'Run the export: storage.objects.create OK.'],
    cli: `gcloud access-context-manager perimeters update sp-finance --policy=<policy-id> --set-ingress-policies=ingress.yaml
# ingress.yaml
- ingressFrom:
    identities:
    - serviceAccount:sa-batch@fin-batch-prod.iam.gserviceaccount.com
    sources:
    - resource: projects/<fin-batch-prod-number>
  ingressTo:
    operations:
    - serviceName: storage.googleapis.com
      methodSelectors:
      - method: google.storage.objects.create
    resources:
    - projects/<fin-archive-prod-number>`,
    mods: ['m5-gcp', 'mgcp1'] },

  // ================================================================ AWS
  { id: 'taws1', track: 'aws', level: 'Basic', prov: 'storage', title: 'Finance can list the reports but cannot open one',
    who: 'Priya Shah', dept: 'Finance', first: 'trail',
    ticket: '"In the S3 console I can see the folders and files in contoso-fin-archive, but when I open a report it says Access Denied. The FinanceReports access was set up for us on Friday."',
    brief: 'The FinanceReports permission set was written by hand on Friday and assigned to AWS-Finance-Readers in finance-archive-prod. CloudTrail data events are on for this bucket.',
    hint: 'Listing and reading are different actions on different resources. Compare the resource in each statement with what that action works on.',
    logs: {
      trail: `09:14:22||ListObjectsV2: OK. contoso-fin-archive. User: AWSReservedSSO_FinanceReports/priya.shah@{dom}.
09:14:31|e|GetObject: AccessDenied. contoso-fin-archive/reports/2026-11-summary.pdf. User: AWSReservedSSO_FinanceReports/priya.shah@{dom}.
09:14:31|e!|AccessDenied: not authorized to perform s3:GetObject on arn:aws:s3:::contoso-fin-archive/reports/2026-11-summary.pdf because no identity-based policy allows the s3:GetObject action.` },
    res: { t: 'contoso-fin-archive', ty: 'S3 bucket', path: 'Amazon S3 > Buckets > contoso-fin-archive > reports/', rows: [
      ['Properties', 'Region', '{awrN} ({awr})'],
      ['Properties', 'Default encryption', 'SSE-S3'],
      ['Permissions', 'Block Public Access', 'On, all four settings'],
      ['Permissions', 'Bucket policy', 'Deny requests that do not use TLS'],
      ['Permissions', 'Object Ownership', 'Bucket owner enforced'],
      ['reports/2026-11-summary.pdf', 'Open', 'Access Denied']] },
    acc: [{ t: 'Permission set FinanceReports: inline policy', doc: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ListTheArchive",
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::contoso-fin-archive"
    },
    {
      "Sid": "ReadReports",
      "Effect": "Allow",
      "Action": "s3:GetObject",
!      "Resource": "arn:aws:s3:::contoso-fin-archive"
    }
  ]
}` }, { t: 'Assignments of FinanceReports', cols: ['Group', 'Permission set', 'Account'], rows: [['AWS-Finance-Readers', 'FinanceReports', 'finance-archive-prod']] }],
    q: 'Why can Priya list the reports but not open them?',
    o: ['The ReadReports statement allows s3:GetObject on the bucket\'s ARN, but objects have their own ARNs, after a slash', 'The bucket policy denies her', 'Block Public Access stops her reading the files', 'Her session is more than an hour old'], a: 0,
    why: 's3:ListBucket acts on the bucket, arn:aws:s3:::contoso-fin-archive. s3:GetObject acts on objects, arn:aws:s3:::contoso-fin-archive/ and then the key. The statement names the bucket only, so it matches no object, and CloudTrail says no identity-based policy allows the action. The bucket policy only denies requests without TLS.',
    fix: [['Change the ReadReports resource to arn:aws:s3:::contoso-fin-archive/reports/*', 'need', 'GetObject now matches the objects under reports/, and only those.', 'IAM Identity Center', 'Still AccessDenied: no statement allows s3:GetObject on the objects.'],
      ['Attach AmazonS3ReadOnlyAccess to the permission set', 'no', 'It would let Finance read every bucket in the account, not just the reports.', 'IAM Identity Center'],
      ['Add a bucket policy that lets Principal "*" read reports/', 'no', 'That would make the reports public, if Block Public Access did not stop it first.', 'S3'],
      ['Ask Priya to sign out of the access portal and back in', 'ok', 'Optional: a fresh session picks up the change at once.', 'User']],
    done: { acc: [{ t: 'Permission set FinanceReports: inline policy', doc: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ListTheArchive",
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::contoso-fin-archive"
    },
    {
      "Sid": "ReadReports",
      "Effect": "Allow",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::contoso-fin-archive/reports/*"
    }
  ]
}` }], logs: { trail: '09:47:05||GetObject: OK. contoso-fin-archive/reports/2026-11-summary.pdf. User: AWSReservedSSO_FinanceReports/priya.shah@{dom}.' }, res: { 5: 'Opens' } },
    learn: 'In S3 policies, bucket actions take the bucket ARN and object actions take object ARNs. Write both statements, and test with the IAM policy simulator before you assign.',
    sol: ['Read CloudTrail: GetObject denied because no identity-based policy allows it, while ListObjectsV2 works.', 'Read the permission set: ReadReports names the bucket ARN, not the objects.', 'Change the resource to arn:aws:s3:::contoso-fin-archive/reports/*, and provision the permission set.', 'Ask Priya to open the report again: GetObject OK.'],
    cli: `aws sso-admin put-inline-policy-to-permission-set --instance-arn <instance-arn> --permission-set-arn <permission-set-arn> --inline-policy file://finance-reports.json
aws sso-admin provision-permission-set --instance-arn <instance-arn> --permission-set-arn <permission-set-arn> --target-type ALL_PROVISIONED_ACCOUNTS`,
    mods: ['m5-aws', 'maws4'] },

  { id: 'taws2', track: 'aws', level: 'Basic', prov: 'compute', title: 'Session Manager will not connect to the new instance',
    who: 'Tom Reid', dept: 'Finance systems', first: 'ssm', codes: ['TargetNotConnected'],
    ticket: '"I launched web-03 this morning from the usual image, in the private subnet. When I press Connect, Session Manager is greyed out and says the instance is not managed. The other web servers connect fine."',
    brief: 'The team connects only through Session Manager: no SSH keys and no open ports. The private subnets reach Systems Manager through VPC interface endpoints.',
    hint: 'For Session Manager to see an instance, the SSM Agent on it must register with Systems Manager, and it needs credentials to do that. Where does an instance get its credentials?',
    logs: {
      ssm: `08:31:12||INFO [amazon-ssm-agent] amazon-ssm-agent starting.
08:31:13|w|WARN [EC2Identity] No instance profile role found for this instance.
08:31:13|e!|ERROR [CredentialRefresher] Cannot get credentials: no IAM role is attached to the instance, and Default Host Management Configuration is off. Cannot register with Systems Manager.
08:36:13|e|ERROR [CredentialRefresher] Retrying credential refresh in 300 seconds.`,
      trail: '08:30:40||RunInstances: OK. i-0f4e2b7a (web-03) in snet-private-{awr}a. No instance profile. User: AWSReservedSSO_AWS-Platform-Admins/tom.reid@{dom}.' },
    res: { t: 'web-03 (i-0f4e2b7a)', ty: 'EC2 instance', path: 'EC2 > Instances > i-0f4e2b7a', rows: [
      ['Details', 'Instance state', 'Running'],
      ['Details', 'Subnet', 'snet-private-{awr}a'],
      ['Details', 'Public IPv4 address', 'None'],
      ['Security', 'IAM role', 'None', '!'],
      ['Security', 'IMDSv2', 'Required'],
      ['Instance web-01, for comparison', 'IAM role', 'ssm-instance-role'],
      ['Systems Manager', 'Managed node', 'Not found in Fleet Manager']] },
    net: [{ t: 'Security group sg-web', cols: ['Direction', 'Protocol', 'Port', 'Source or destination', 'Description'], rows: [['Inbound', 'TCP', '443', 'sg-alb', 'HTTPS from the load balancer'], ['Outbound', 'All', 'All', '0.0.0.0/0', 'Default outbound']] },
      { t: 'VPC endpoints in vpc-prod', cols: ['Service', 'Type', 'State'], rows: [['ssm', 'Interface', 'Available'], ['ssmmessages', 'Interface', 'Available'], ['ec2messages', 'Interface', 'Available'], ['s3', 'Gateway', 'Available']] }],
    shell: [{ cmd: 'aws ssm start-session --target i-0f4e2b7a', out: 'An error occurred (TargetNotConnected) when calling the StartSession operation: i-0f4e2b7a is not connected.' },
      { cmd: 'aws ec2 describe-instances --instance-ids i-0f4e2b7a --query "Reservations[].Instances[].IamInstanceProfile"', out: '![]' }],
    q: 'Why does Session Manager not see web-03?',
    o: ['web-03 was launched without an instance profile, so the SSM Agent has no credentials to register with Systems Manager', 'Port 22 is closed in the security group', 'The private subnet has no route to Systems Manager', 'Tom needs AdministratorAccess to use Session Manager'], a: 0,
    why: 'The SSM Agent registers with Systems Manager using the instance\'s credentials, which come from its IAM role through the instance profile. web-03 has none, as the agent log and the instance details show. Session Manager does not use port 22, and the VPC endpoints give the private subnet its route to Systems Manager.',
    fix: [['Attach the instance profile ssm-instance-role, with AmazonSSMManagedInstanceCore, to web-03', 'need', 'The agent gets credentials, registers, and the instance appears in Fleet Manager within a few minutes.', 'EC2', 'Still not managed: web-03 still gives the agent no credentials.'],
      ['Open port 22 in sg-web and use SSH', 'no', 'It adds keys and an open port, which the team\'s standard avoids, and does not fix Session Manager.', 'VPC'],
      ['Give Tom AdministratorAccess', 'no', 'Tom\'s permissions are not the problem: the instance is not registered at all.', 'IAM Identity Center'],
      ['Restart the SSM Agent once the profile is attached', 'ok', 'Optional: it registers straight away instead of at its next retry.', 'Instance']],
    done: { res: { 3: 'ssm-instance-role', 6: 'Online' },
      logs: { ssm: `09:12:40||INFO [CredentialRefresher] Credentials ready from the instance profile ssm-instance-role.
09:12:42||INFO [amazon-ssm-agent] Registered with Systems Manager. Health ping sent: ok.` },
      shell: { 0: `Starting session with SessionId: tom.reid-0a1b2c3d4e
sh-5.2$`, 1: `[
    {
        "Arn": "arn:aws:iam::111122223333:instance-profile/ssm-instance-role",
        "Id": "AIPAEXAMPLEPROFILE"
    }
]` } },
    learn: 'An instance needs an identity before Systems Manager can manage it: an instance profile with AmazonSSMManagedInstanceCore, or Default Host Management Configuration for the whole account. Put the profile in the launch template so no instance starts without it.',
    sol: ['Read the SSM Agent log: no instance profile, so no credentials and no registration.', 'Read the instance: IAM role None, while web-01 has ssm-instance-role.', 'Rule out the network: the Systems Manager endpoints are available.', 'Attach ssm-instance-role to web-03.', 'Connect again: the session starts.'],
    cli: `aws ec2 associate-iam-instance-profile --instance-id i-0f4e2b7a --iam-instance-profile Name=ssm-instance-role
aws ssm describe-instance-information --filters "Key=InstanceIds,Values=i-0f4e2b7a"`,
    mods: ['maws3'] },

  { id: 'taws3', track: 'aws', level: 'Intermediate', prov: 'network', title: 'Private instances cannot reach the internet after the rebuild',
    who: 'Ana Costa', dept: 'Data team', first: 'flow',
    ticket: '"Since the data VPC was rebuilt on Friday, the instances in the private subnets cannot download anything: package updates and the vendor\'s API both time out. The route to the NAT gateway is there, I checked."',
    brief: 'vpc-data was rebuilt from a new template on Friday, under CHG-5120. The private subnets route 0.0.0.0/0 to the NAT gateway nat-0c91.',
    hint: 'A NAT gateway sends traffic out through an internet gateway. Look at where nat-0c91 lives, and at that subnet\'s route table.',
    logs: {
      flow: `10:02:11||ACCEPT 10.40.11.25 > 104.18.22.9:443 tcp. eni-0a17 (data-02).
10:02:11||ACCEPT 10.40.11.25 > 104.18.22.9:443 tcp. eni-0e4b (nat-0c91).
10:02:41|w|No return traffic recorded for this connection at nat-0c91.`,
      trail: `Fri 16:20:31|!|CreateNatGateway: OK. nat-0c91 in snet-private-{awr}c. User: AWSReservedSSO_AWS-Platform-Admins/sam.green@{dom}. Change CHG-5120.
Fri 16:21:02||CreateRoute: OK. rt-private-a: 0.0.0.0/0 to nat-0c91. Change CHG-5120.` },
    res: { t: 'nat-0c91', ty: 'NAT gateway', path: 'VPC > NAT gateways > nat-0c91', rows: [
      ['Details', 'State', 'Available'],
      ['Details', 'Connectivity type', 'Public'],
      ['Details', 'Subnet', 'snet-private-{awr}c', '!'],
      ['Details', 'Elastic IP address', '18.170.44.21'],
      ['VPC vpc-data', 'Internet gateway', 'igw-07d2, attached'],
      ['Change CHG-5120', 'Template parameter', 'NatSubnet: snet-private-{awr}c']] },
    net: [{ t: 'Route table rt-private-a (snet-private-{awr}a, snet-private-{awr}b)', cols: ['Destination', 'Target'], rows: [['10.40.0.0/16', 'local'], ['0.0.0.0/0', 'nat-0c91']] },
      { t: 'Route table rt-private-c (snet-private-{awr}c)', cols: ['Destination', 'Target'], rows: [['10.40.0.0/16', 'local', '!']] },
      { t: 'Route table rt-public (snet-public-{awr}a)', cols: ['Destination', 'Target'], rows: [['10.40.0.0/16', 'local'], ['0.0.0.0/0', 'igw-07d2']] }],
    shell: [{ cmd: 'aws ec2 describe-network-insights-analyses --network-insights-analysis-ids nia-0d2f --query "NetworkInsightsAnalyses[].Explanations[].ExplanationCode"', out: `[
!    "NO_ROUTE_TO_DESTINATION: route table rt-private-c (the NAT gateway's subnet) has no route to an internet gateway for 0.0.0.0/0"
]` }],
    q: 'Why does the NAT gateway not get traffic out?',
    o: ['The NAT gateway was created in a private subnet whose route table has no route to the internet gateway', 'The NAT gateway has no Elastic IP', 'The security group blocks outbound 443', 'The network ACLs block the return traffic'], a: 0,
    why: 'A public NAT gateway sends traffic out through the internet gateway, so it must sit in a public subnet: one whose route table sends 0.0.0.0/0 to the internet gateway. CHG-5120 put nat-0c91 in snet-private-{awr}c, whose route table has only the local route. The private subnets\' route to the NAT is right; the NAT itself has no way out.',
    fix: [['Create a new NAT gateway in snet-public-{awr}a, point rt-private-a\'s 0.0.0.0/0 route at it, then delete nat-0c91', 'need', 'Traffic goes from the private subnets to a NAT gateway that can reach the internet gateway. A NAT gateway cannot be moved, so it is replaced.', 'VPC', 'Still timing out: the NAT gateway still sits in a subnet with no route out.'],
      ['Add 0.0.0.0/0 to the internet gateway in rt-private-a', 'no', 'That makes the private subnets public in effect, and instances without public IPs still could not use it.', 'VPC'],
      ['Give each instance a public IP', 'no', 'In subnets with no internet gateway route it does nothing, and it breaks the private-subnet design.', 'EC2'],
      ['Correct the template parameter NatSubnet to snet-public-{awr}a', 'ok', 'Optional and important: otherwise the next rebuild makes the same mistake.', 'Template']],
    done: { net: [{ t: 'Route table rt-private-a (snet-private-{awr}a, snet-private-{awr}b)', cols: ['Destination', 'Target'], rows: [['10.40.0.0/16', 'local'], ['0.0.0.0/0', 'nat-0f27 (in snet-public-{awr}a)']] }],
      res: { 0: 'Deleted', 2: 'snet-private-{awr}c. Replaced by nat-0f27 in snet-public-{awr}a.' },
      logs: { flow: `10:44:08||ACCEPT 10.40.11.25 > 104.18.22.9:443 tcp. eni-0a17 (data-02).
10:44:08||ACCEPT 104.18.22.9 > 10.40.11.25 tcp. Return traffic through nat-0f27.` },
      shell: { 0: '[]' } },
    learn: 'Public NAT gateways belong in public subnets. Check both route tables: the private subnets to the NAT, and the NAT\'s subnet to the internet gateway. Reachability Analyzer checks the whole path for you.',
    sol: ['Read the flow logs: traffic reaches nat-0c91 and nothing comes back.', 'Read nat-0c91: it sits in snet-private-{awr}c.', 'Read rt-private-c: only the local route, so the NAT has no way out.', 'Create a NAT gateway in snet-public-{awr}a, point rt-private-a at it, and delete nat-0c91.', 'Test again: the downloads complete.'],
    cli: `aws ec2 create-nat-gateway --subnet-id <snet-public-a-id> --allocation-id <eip-allocation-id>
aws ec2 replace-route --route-table-id <rt-private-a-id> --destination-cidr-block 0.0.0.0/0 --nat-gateway-id <new-nat-id>
aws ec2 delete-nat-gateway --nat-gateway-id nat-0c91`,
    mods: ['maws2'] },

  { id: 'taws4', track: 'aws', level: 'Intermediate', prov: 'gov', title: 'Developers cannot launch anything in the second Region',
    who: 'Leo Martin', dept: 'Web team', first: 'trail',
    ticket: '"We are setting up the disaster recovery copy of the web app in {awr2N}. Every call fails with an explicit deny, even though I have PowerUserAccess. Can you give me AdministratorAccess so I can get on with it?"',
    brief: 'The web-dev account sits in the Workloads/Dev OU. The organisation\'s guardrails were approved by the risk committee in October.',
    hint: 'An explicit deny you did not write yourself usually comes from above the account. Which kind of policy does the message name?',
    logs: {
      trail: `11:20:31|e|RunInstances: AccessDenied. Region {awr2}. User: AWSReservedSSO_PowerUserAccess/leo.martin@{dom}.
11:20:31|e!|AccessDenied: not authorized to perform ec2:RunInstances with an explicit deny in a service control policy.
11:21:02|e|CreateVpc: AccessDenied. Region {awr2}. Explicit deny in a service control policy.` },
    res: { t: 'Risk decision RD-031', ty: 'Approved guardrail', path: 'Governance > Approved guardrails > RD-031', rows: [
      ['Decision', 'Rule', 'Workloads run in {awrN} only'],
      ['Decision', 'Reason', 'Customer data stays in {home} under {law}'],
      ['Decision', 'Exceptions', 'Requests go to the risk committee, with a business case'],
      ['Disaster recovery plan DR-WEB-2', 'Approved design', 'Recovery copy in a second Availability Zone in {awrN}', '!']] },
    acc: [{ t: 'SCP region-guardrail (attached to the OU Workloads)', doc: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "DenyOutsideApprovedRegions",
      "Effect": "Deny",
      "NotAction": ["iam:*", "organizations:*", "sts:*", "support:*", "cloudfront:*", "route53:*"],
      "Resource": "*",
      "Condition": {
!        "StringNotEquals": { "aws:RequestedRegion": ["{awr}"] }
      }
    }
  ]
}` }, { t: 'Where web-dev sits', cols: ['Level', 'Name', 'SCPs attached'], rows: [['Root', 'r-a1b2', 'FullAWSAccess'], ['OU', 'Workloads', 'FullAWSAccess, region-guardrail', '!'], ['OU', 'Workloads/Dev', 'FullAWSAccess'], ['Account', 'web-dev', 'FullAWSAccess']] }],
    q: 'Why does every call in {awr2N} fail?',
    o: ['The region-guardrail SCP on the Workloads OU denies most actions outside {awr}, whatever permissions Leo has', 'PowerUserAccess does not include EC2', 'The {awr2N} Region is not turned on for the account', 'Leo\'s session has expired'], a: 0,
    why: 'The message says explicit deny in a service control policy. region-guardrail, attached to the Workloads OU, denies most actions when aws:RequestedRegion is not {awr}, and SCPs cap every principal in member accounts, administrators included. AdministratorAccess would fail the same way. The approved recovery plan uses a second Availability Zone in {awrN} instead.',
    fix: [['Build the recovery copy in a second Availability Zone in {awr}, as plan DR-WEB-2 says', 'need', 'The design stays inside the guardrail, and the data stays in {home}.', 'Web team', 'Still denied: every call still goes to {awr2N}.'],
      ['Give Leo AdministratorAccess', 'no', 'SCPs limit administrators too, so it would fail the same way, and he does not need it.', 'IAM Identity Center'],
      ['Move web-dev to the root, outside the Workloads OU', 'no', 'That dodges an approved control, and strips every other guardrail from the account.', 'AWS Organizations'],
      ['Detach region-guardrail from the Workloads OU', 'no', 'It protects every workload account. Only the risk committee can change it.', 'AWS Organizations']],
    done: { logs: { trail: '11:58:14||RunInstances: OK. Region {awr}, Availability Zone {awr}b. User: AWSReservedSSO_PowerUserAccess/leo.martin@{dom}.' } },
    learn: 'An explicit deny from a service control policy is a guardrail, not a missing permission. Read which policy, find the approved rule behind it, and design within it, or take a business case to the people who own it.',
    sol: ['Read CloudTrail: an explicit deny in a service control policy.', 'Find the SCPs above web-dev: region-guardrail on the Workloads OU allows {awr} only.', 'Read the approved recovery plan: a second Availability Zone in {awrN}.', 'Build the recovery copy there.'],
    cli: `aws organizations list-policies-for-target --target-id <workloads-ou-id> --filter SERVICE_CONTROL_POLICY
aws ec2 run-instances --region {awr} --subnet-id <subnet-in-{awr}b> --launch-template LaunchTemplateName=web-dr`,
    mods: ['m7-aws', 'maws1'] },

  { id: 'taws5', track: 'aws', level: 'Advanced', prov: 'secrets', title: 'Reports fail since the bucket moved to our own KMS key',
    who: 'Sam Green', dept: 'Platform team', first: 'trail',
    ticket: '"The reporting job on rpt-01 started failing at 06:00 with AccessDenied when it reads from contoso-fin-archive. Nothing changed in its role. Security switched the bucket to a customer managed key yesterday."',
    brief: 'The job runs as the IAM role reporting-role, which can read contoso-fin-archive. Yesterday, CHG-5133 changed the bucket\'s default encryption to SSE-KMS with the key alias/fin-archive, and re-encrypted the objects.',
    hint: 'Reading an SSE-KMS object needs two permissions: one for S3 and one for the key. CloudTrail records the key call separately.',
    logs: {
      trail: `06:00:12|e|GetObject: AccessDenied. contoso-fin-archive/reports/2026-11/ledger.parquet. Role: reporting-role.
06:00:12|e!|Decrypt (KMS): AccessDenied. Key alias/fin-archive. Role: reporting-role is not authorized to perform kms:Decrypt on this key because no resource-based policy allows the kms:Decrypt action.
06:05:13|e|GetObject: AccessDenied. contoso-fin-archive/reports/2026-11/ledger.parquet. Role: reporting-role.
Mon 18:20:44||PutBucketEncryption: OK. contoso-fin-archive: SSE-KMS with alias/fin-archive. Change CHG-5133.` },
    res: { t: 'contoso-fin-archive', ty: 'S3 bucket', path: 'Amazon S3 > Buckets > contoso-fin-archive > Properties', rows: [
      ['Default encryption', 'Encryption type', 'SSE-KMS'],
      ['Default encryption', 'Key', 'alias/fin-archive (customer managed)'],
      ['Default encryption', 'Bucket Key', 'Enabled'],
      ['Change CHG-5133', 'Done', 'Yesterday at 18:20: default encryption changed, and existing objects copied in place with the new key'],
      ['Change CHG-5133', 'Tested with', 'finance-app-role only', '!']] },
    acc: [{ t: 'Key policy: alias/fin-archive', doc: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "KeyAdministrators",
      "Effect": "Allow",
      "Principal": { "AWS": "arn:aws:iam::111122223333:role/security-kms-admin" },
      "Action": ["kms:Create*", "kms:Describe*", "kms:Enable*", "kms:List*", "kms:Put*", "kms:Update*", "kms:Revoke*", "kms:Disable*", "kms:Get*", "kms:Delete*", "kms:ScheduleKeyDeletion", "kms:CancelKeyDeletion"],
      "Resource": "*"
    },
    {
      "Sid": "KeyUsers",
      "Effect": "Allow",
!      "Principal": { "AWS": "arn:aws:iam::111122223333:role/finance-app-role" },
      "Action": ["kms:Decrypt", "kms:GenerateDataKey"],
      "Resource": "*"
    }
  ]
}` }, { t: 'IAM role reporting-role: policies', cols: ['Policy', 'Allows'], rows: [['reporting-read-archive (inline)', 's3:ListBucket on contoso-fin-archive; s3:GetObject on contoso-fin-archive/reports/*'], ['CloudWatchAgentServerPolicy (AWS managed)', 'Send metrics and logs']] }],
    q: 'Why does reporting-role get AccessDenied now?',
    o: ['The objects are now encrypted with alias/fin-archive, and the key policy does not let reporting-role use kms:Decrypt', 'The bucket policy started denying reporting-role', 'reporting-role lost s3:GetObject', 'Bucket Keys stop roles reading objects'], a: 0,
    why: 'Reading an SSE-KMS object makes S3 call kms:Decrypt for the reader. CloudTrail shows that call denied, because no resource-based policy allows it: the key policy names finance-app-role as a key user but not reporting-role, and it has no statement that lets IAM policies grant use of the key. The S3 permission is unchanged; the change was only tested with finance-app-role.',
    fix: [['Add reporting-role to the key policy\'s KeyUsers statement, for kms:Decrypt', 'need', 'reporting-role can decrypt the objects it is allowed to read, and nothing else changes.', 'KMS', 'Still AccessDenied: the key policy still does not let reporting-role use the key.'],
      ['Switch the bucket back to SSE-S3', 'no', 'The audit requires a customer managed key, and the objects already re-encrypted with it would still need the key.', 'S3'],
      ['Give reporting-role kms:* on every key in its IAM policy', 'no', 'Far too much, and it would not even work: this key policy does not let IAM policies grant use of the key.', 'IAM'],
      ['Add reporting-role to the change\'s test plan for next time', 'ok', 'Good practice: test a key change with every reader, not just one.', 'Change record']],
    done: { acc: [{ t: 'Key policy: alias/fin-archive', doc: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "KeyAdministrators",
      "Effect": "Allow",
      "Principal": { "AWS": "arn:aws:iam::111122223333:role/security-kms-admin" },
      "Action": ["kms:Create*", "kms:Describe*", "kms:Enable*", "kms:List*", "kms:Put*", "kms:Update*", "kms:Revoke*", "kms:Disable*", "kms:Get*", "kms:Delete*", "kms:ScheduleKeyDeletion", "kms:CancelKeyDeletion"],
      "Resource": "*"
    },
    {
      "Sid": "KeyUsers",
      "Effect": "Allow",
      "Principal": { "AWS": ["arn:aws:iam::111122223333:role/finance-app-role", "arn:aws:iam::111122223333:role/reporting-role"] },
      "Action": ["kms:Decrypt", "kms:GenerateDataKey"],
      "Resource": "*"
    }
  ]
}` }], logs: { trail: `10:14:30||Decrypt (KMS): OK. Key alias/fin-archive. Role: reporting-role.
10:14:30||GetObject: OK. contoso-fin-archive/reports/2026-11/ledger.parquet. Role: reporting-role.` } },
    learn: 'With SSE-KMS, every reader needs the key as well as the bucket. Before you change a bucket\'s key, list everyone who reads it, and test the change with each of them.',
    sol: ['Read CloudTrail: GetObject fails because the KMS Decrypt call is denied for reporting-role.', 'Read the key policy: only finance-app-role is a key user, and IAM policies cannot grant this key.', 'Add reporting-role to the KeyUsers statement for kms:Decrypt.', 'Run the job again: Decrypt and GetObject OK.'],
    cli: `aws kms get-key-policy --key-id <key-id> --policy-name default --output text > key-policy.json
# Add reporting-role to the KeyUsers statement, then:
aws kms put-key-policy --key-id <key-id> --policy-name default --policy file://key-policy.json`,
    mods: ['maws3', 'm5-aws'] },

  { id: 'taws6', track: 'aws', level: 'Expert', prov: 'storage', title: 'Nobody can change the backup bucket any more',
    who: 'Sam Green', dept: 'Platform team', first: 'trail',
    ticket: '"We need to update the lifecycle rules on contoso-backup-prod, but every change fails with AccessDenied, even with AdministratorAccess from TEAM. Even reading the bucket policy fails. The bucket was set up by a contractor who has left."',
    brief: 'The member account finance-archive-prod has no root password: the organisation uses centralised root access, run from the management account.',
    hint: 'An explicit deny in a bucket policy beats any Allow. Read the condition in the policy, and check whether the thing it depends on still exists.',
    logs: {
      trail: `Mar 03 16:40:12||PutBucketPolicy: OK. contoso-backup-prod. User: AWSReservedSSO_AdministratorAccess/ali.khan@{dom}. Change CHG-4410.
Nov 14 11:02:55|w!|DeleteVpcEndpoints: OK. vpce-0a1b2c3d, while retiring vpc-backup. User: AWSReservedSSO_AdministratorAccess/sam.green@{dom}.
09:22:41|e|PutBucketLifecycleConfiguration: AccessDenied. contoso-backup-prod. User: AWSReservedSSO_AdministratorAccess/sam.green@{dom}.
09:22:41|e!|AccessDenied: not authorized to perform s3:PutBucketLifecycleConfiguration with an explicit deny in a resource-based policy.
09:23:10|e|GetBucketPolicy: AccessDenied. contoso-backup-prod. Explicit deny in a resource-based policy.` },
    res: { t: 'Root access management', ty: 'IAM, in the management account', path: 'IAM > Root access management', rows: [
      ['Centralised root access', 'Root credentials management', 'Enabled'],
      ['Centralised root access', 'Privileged root actions in member accounts', 'Enabled'],
      ['Member account finance-archive-prod', 'Root user password', 'None: removed'],
      ['VPC endpoints in finance-archive-prod', 'vpce-0a1b2c3d', 'Deleted on 14 November, with vpc-backup', '!'],
      ['Bucket contoso-backup-prod', 'Block Public Access', 'On']] },
    acc: [{ t: 'Bucket policy on contoso-backup-prod, from the change record CHG-4410', doc: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "OnlyThroughTheBackupEndpoint",
      "Effect": "Deny",
      "Principal": "*",
      "Action": "s3:*",
      "Resource": ["arn:aws:s3:::contoso-backup-prod", "arn:aws:s3:::contoso-backup-prod/*"],
!      "Condition": { "StringNotEquals": { "aws:SourceVpce": "vpce-0a1b2c3d" } }
    }
  ]
}` }],
    q: 'Why is every change to the bucket denied?',
    o: ['The bucket policy denies all access that does not come through vpce-0a1b2c3d, and that endpoint was deleted in November, so nothing can match', 'TEAM grants expire after an hour', 'The contractor\'s user still owns the bucket', 'Block Public Access stops policy changes'], a: 0,
    why: 'An explicit deny in a bucket policy beats every Allow, AdministratorAccess included. The Deny applies to any request that does not come through vpce-0a1b2c3d. That endpoint was deleted with vpc-backup on 14 November, and a new endpoint would get a new ID, so no request can ever match. Only the account\'s root user can still delete a bucket policy that denies everyone.',
    fix: [['From the management account, run the privileged root task S3UnlockBucketPolicy for finance-archive-prod, and delete the bucket policy', 'need', 'A short root session, limited to that one task, removes the policy, and the root credentials stay removed.', 'Management account', 'Still denied: the bucket policy is still in place.'],
      ['Create a new gateway endpoint and make the change through it', 'no', 'A new endpoint gets a new ID, so the condition still does not match.', 'VPC'],
      ['Turn root password recovery back on for the member account and sign in as root', 'no', 'It brings back long-term root credentials the organisation removed on purpose. The privileged root task does the job without them.', 'Management account'],
      ['Ask for AdministratorAccess in TEAM again', 'no', 'An explicit deny in a bucket policy beats every Allow, however much access you have.', 'TEAM'],
      ['Then put a corrected bucket policy in place, checked with IAM Access Analyzer first', 'ok', 'Good practice: the bucket still needs a policy, and this time one that cannot lock everyone out.', 'S3']],
    done: { logs: { trail: `10:05:12||AssumeRoot: OK. Target finance-archive-prod. Task policy S3UnlockBucketPolicy. User: AWSReservedSSO_AdministratorAccess/sam.green@{dom}, in the management account.
10:05:40||DeleteBucketPolicy: OK. contoso-backup-prod. Root session for S3UnlockBucketPolicy.
10:09:02||PutBucketLifecycleConfiguration: OK. contoso-backup-prod. User: AWSReservedSSO_AdministratorAccess/sam.green@{dom}.` },
      acc: [{ t: 'Bucket policy on contoso-backup-prod, from the change record CHG-4410', doc: '(No bucket policy: deleted by the privileged root task at 10:05. A corrected policy is waiting for review.)' }] },
    learn: 'A policy that denies everything except one endpoint, role or address locks out everyone when that thing goes. Build in a break-glass exception, check policies before you apply them, and know the privileged root task that recovers a locked bucket.',
    sol: ['Read CloudTrail: an explicit deny in a resource-based policy, even for reading the policy.', 'Read the policy in the change record: everything is denied unless it comes through vpce-0a1b2c3d.', 'Find the endpoint: deleted on 14 November, and its ID can never come back.', 'From the management account, run the S3UnlockBucketPolicy root task for finance-archive-prod and delete the bucket policy.', 'Update the lifecycle rules, then apply a corrected policy.'],
    cli: `# In the management account
aws sts assume-root --target-principal 111122223333 --task-policy-arn arn=arn:aws:iam::aws:policy/root-task/S3UnlockBucketPolicy
# With the temporary credentials it returns:
aws s3api delete-bucket-policy --bucket contoso-backup-prod`,
    mods: ['m5-aws', 'm6-aws'] }
];

// Missions that use the troubleshooting lab: two per cloud.
MISSIONS.push(
  { id: 'm-trb-az-1', level: 'Basic', go: ['trouble'], trb: ['taz1', 'taz2'], clouds: ['az'], track: 'az', client: 'Finance team, {where}', title: 'First tickets of the shift',
    story: 'Two tickets are waiting from Finance: a team that can see the archive but not open it, and a VM nobody can reach since last night\'s change. Close both, with evidence.', reqs: ['For each case: find the evidence', 'Name the cause', 'Fix it, and let the estate prove it'],
    hint: 'Troubleshooting lab, Azure: the two Basic cases. Start with the resource log for the first and the Bastion audit log for the second.', learn: 'Read the log that recorded the failure before you change anything: it usually names the role or the rule.',
    checks: [['trb', 'taz1', 'Finance can see the archive but cannot open a file: case closed'], ['trb', 'taz2', 'Bastion cannot connect to the finance VM: case closed']] },
  { id: 'm-trb-az-2', level: 'Advanced', go: ['trouble'], trb: ['taz5', 'taz6'], clouds: ['az'], track: 'az', client: 'Invoicing platform, {city2}', title: 'After the platform changes',
    story: 'Two platform changes went in this week: key vaults moved to Azure RBAC, and storage moved behind private endpoints. Both broke something. Find out what, and fix it properly.', reqs: ['Fix the app that lost its secret', 'Make the job use the private endpoint', 'No shortcuts that undo the changes'],
    hint: 'Troubleshooting lab, Azure: the Advanced and Expert cases. One is about permission models, the other about DNS.', learn: 'When a platform change breaks an app, fix the gap the change exposed, not the change.',
    checks: [['trb', 'taz5', 'The app lost its database password: case closed'], ['trb', 'taz6', 'The private endpoint is not used: case closed']] },
  { id: 'm-trb-gcp-1', level: 'Basic', go: ['trouble'], trb: ['tgcp1', 'tgcp2'], clouds: ['gcp'], track: 'gcp', client: 'Finance team, {where}', title: 'First tickets of the shift',
    story: 'Two tickets from Finance: an auditor who cannot be given access, and a batch VM nobody can SSH to since its rebuild. Close both, with evidence.', reqs: ['For each case: find the evidence', 'Name the cause', 'Fix it, and let the estate prove it'],
    hint: 'Troubleshooting lab, Google Cloud: the two Basic cases. Start with the Admin Activity log and the firewall log.', learn: 'FAILED_PRECONDITION points at an organisation policy; DENIED in a firewall log names the rule. Read the words before you reach for roles.',
    checks: [['trb', 'tgcp1', 'The auditor cannot be given access: case closed'], ['trb', 'tgcp2', 'SSH through IAP times out: case closed']] },
  { id: 'm-trb-gcp-2', level: 'Advanced', go: ['trouble'], trb: ['tgcp5', 'tgcp6'], clouds: ['gcp'], track: 'gcp', client: 'Payments team, {city2}', title: 'The month-end run',
    story: 'Month end is close and two parts of the payment run have broken: a rebuilt VM cannot read its secret, and the export is blocked since the data perimeter went live. Fix both without weakening anything.', reqs: ['The VM reads its secret as its own service account', 'The export crosses the perimeter, and nothing else does'],
    hint: 'Troubleshooting lab, Google Cloud: the Advanced and Expert cases. Compare identities in the first, and projects in the second.', learn: 'The principal in a denial tells you who Google Cloud thinks is calling, and the violation reason tells you why. Both beat guessing.',
    checks: [['trb', 'tgcp5', 'The rebuilt batch VM cannot read its secret: case closed'], ['trb', 'tgcp6', 'The export broke when the perimeter went live: case closed']] },
  { id: 'm-trb-aws-1', level: 'Basic', go: ['trouble'], trb: ['taws1', 'taws2'], clouds: ['aws'], track: 'aws', client: 'Finance team, {where}', title: 'First tickets of the shift',
    story: 'Two tickets from Finance: reports that list but will not open, and a new instance Session Manager cannot see. Close both, with evidence.', reqs: ['For each case: find the evidence', 'Name the cause', 'Fix it, and let the estate prove it'],
    hint: 'Troubleshooting lab, AWS: the two Basic cases. Start with CloudTrail for the first and the SSM Agent log for the second.', learn: 'AccessDenied messages say which kind of policy decided. Read that part first.',
    checks: [['trb', 'taws1', 'Finance can list the reports but cannot open one: case closed'], ['trb', 'taws2', 'Session Manager will not connect: case closed']] },
  { id: 'm-trb-aws-2', level: 'Advanced', go: ['trouble'], trb: ['taws5', 'taws6'], clouds: ['aws'], track: 'aws', client: 'Platform team, {city2}', title: 'Locked out by our own controls',
    story: 'Two security controls have locked out the people who need the data: a new KMS key and a contractor\'s bucket policy. Restore access the controlled way.', reqs: ['The reporting job reads its data again', 'The backup bucket can be changed again', 'No standing root credentials'],
    hint: 'Troubleshooting lab, AWS: the Advanced and Expert cases. One is a key policy; the other needs a privileged root task.', learn: 'Resource policies, key policies and bucket policies can deny even administrators. Know the recovery path before you need it.',
    checks: [['trb', 'taws5', 'Reports fail since the bucket moved to our own KMS key: case closed'], ['trb', 'taws6', 'Nobody can change the backup bucket: case closed']] }
);

// The method, as an academy module for each cloud.
MODULES.push({ id: 'mtr', stage: 'Intermediate', mins: 6,
  title: { az: 'Troubleshooting in Azure: evidence first', gcp: 'Troubleshooting in Google Cloud: evidence first', aws: 'Troubleshooting in AWS: evidence first' },
  like: 'A doctor\'s appointment: symptoms first, then tests, then a diagnosis, then treatment, then a check that the treatment worked.',
  intro: { az: 'Most Azure tickets are solved by reading the right log and comparing what is set with what should be set. Change one thing, then prove it worked with the same evidence that showed the fault.', gcp: 'Most Google Cloud tickets are solved by reading the right audit log and comparing what is set with what should be set. Change one thing, then prove it worked with the same evidence that showed the fault.', aws: 'Most AWS tickets are solved by reading the right CloudTrail event and comparing what is set with what should be set. Change one thing, then prove it worked with the same evidence that showed the fault.' },
  points: { az: ['Read the whole error: the code, the time, the resource and the identity. RequestDisallowedByPolicy, AuthorizationFailed and AuthorizationPermissionMismatch each point somewhere different.', 'Check Service Health and Resource health first: sometimes it is Azure, not you.', 'The Activity log says who changed what. Resource logs say who used what. Sign-in logs say who got in.', 'For network faults, Network Watcher\'s IP flow verify and next hop name the rule or route that decides.', 'Compare with something that works: another VM, another subnet, another person.', 'Fix the cause at the smallest scope, then prove it with the same log, command or test.'],
    gcp: ['Read the whole error: the status, the permission, the constraint and the principal. PERMISSION_DENIED and FAILED_PRECONDITION point somewhere different.', 'Check the Google Cloud status page and Personalized Service Health first.', 'Admin Activity audit logs say who changed what. Data Access logs say who read what, where they are turned on.', 'Policy Troubleshooter explains IAM decisions; Connectivity Tests explain network paths.', 'Compare with something that works: another VM, another subnet, another service account.', 'Fix the cause at the smallest scope, then prove it with the same log, command or test.'],
    aws: ['Read the whole AccessDenied message: it says whether an identity policy, a resource policy, an SCP or a boundary decided.', 'Check the AWS Health Dashboard first: sometimes it is AWS, not you.', 'CloudTrail says who called what and whether it failed. Data events cover object reads and writes.', 'Reachability Analyzer explains network paths; the IAM policy simulator explains permissions.', 'Compare with something that works: another instance, another subnet, another role.', 'Fix the cause at the smallest scope, then prove it with the same log, command or test.'] },
  quiz: (() => { const first = { q: 'What should you do before changing anything?', o: ['Read the error and find the evidence that explains it', 'Restart the resource', 'Give yourself more permissions', 'Recreate the resource'], a: 0, why: 'Evidence first: a change made on a guess often hides the real cause.' };
    const last = { q: 'How do you know the fix worked?', o: ['The same evidence that showed the fault now shows success', 'Nobody complains for a day', 'The change was approved', 'The console shows no warnings'], a: 0, why: 'Prove it with the same log line, command or test that showed the problem.' };
    return { az: [first, { q: 'A user can see a storage account but gets 403 AuthorizationPermissionMismatch on its files. What is missing?', o: ['A data role such as Storage Blob Data Reader', 'Owner on the subscription', 'A public IP', 'A new storage account'], a: 0, why: 'Management roles show the account; reading blobs needs a data action from a data role.' }, last],
      gcp: [first, { q: 'A request fails with FAILED_PRECONDITION and names a constraint. What decided it?', o: ['An organisation policy', 'A missing basic role', 'The VPC firewall', 'A quota'], a: 0, why: 'FAILED_PRECONDITION with a constraint means an organisation policy stopped it, whatever the role.' }, last],
      aws: [first, { q: 'An AccessDenied says "explicit deny in a service control policy". Where is that policy?', o: ['On the OU or root above the account, in AWS Organizations', 'In the user\'s permission set', 'On the bucket', 'In the key policy'], a: 0, why: 'SCPs attach to the root, OUs and accounts in AWS Organizations, outside the member account.' }, last] }; })() });

// Interview questions on the method, three per cloud.
IVQ.push(
  { topic: 'Troubleshooting', q: { az: 'Someone can see a storage account but cannot open the files in it. How do you work the ticket?', gcp: 'Someone gets 403 opening files in a bucket they can see in the console. How do you work the ticket?', aws: 'Someone can list objects in a bucket but gets AccessDenied opening one. How do you work the ticket?' },
    a: { az: 'I read the storage log for the request first. AuthorizationPermissionMismatch means they signed in but have no data role; AuthorizationFailure points at the storage firewall; KeyBasedAuthenticationNotPermitted means Shared Key is off. Most often they have Reader, a management role, so I assign Storage Blob Data Reader to their group at the container, wait a few minutes, and check the log shows 200.', gcp: 'I read the error and the Data Access log: the message names the missing permission, such as storage.objects.get. Policy Troubleshooter tells me which binding would grant it. Usually the group has a project role that does not include object reads, so I grant Storage Object Viewer on the bucket to the group. If VPC Service Controls or a deny policy is involved, the log says so.', aws: 'I read the CloudTrail event or the error: it says which kind of policy decided. "No identity-based policy allows" usually means the permission set allows s3:GetObject on the bucket ARN instead of the object ARNs. I fix the resource to bucket/prefix/*, and I check the bucket policy and, with SSE-KMS, the key policy too.' },
    k: { az: ['the storage log first', 'management role versus data role', 'group at the smallest scope', 'prove it with a 200'], gcp: ['the permission in the error', 'Policy Troubleshooter', 'role on the bucket for the group', 'VPC Service Controls'], aws: ['which kind of policy decided', 'bucket ARN versus object ARN', 'bucket policy and key policy', 'test before assigning'] } },
  { topic: 'Troubleshooting', q: { az: 'A new VM cannot reach the internet. Walk me through it.', gcp: 'A VM with no external IP cannot reach the internet. Walk me through it.', aws: 'An instance in a private subnet cannot reach the internet. Walk me through it.' },
    a: { az: 'I confirm the symptom from the VM, then check the path: does the subnet have an explicit way out, a NAT gateway, a load balancer outbound rule or a public IP? New virtual networks have private subnets, so there is no default outbound any more. Then NSG outbound rules, and any route table sending 0.0.0.0/0 to a firewall. The fix is usually a NAT gateway on the subnet.', gcp: 'Without an external IP the only way out is Cloud NAT, so I check that a NAT gateway exists for the region and that it serves the VM\'s subnet. Then egress firewall rules, including any deny at a higher priority, and that the default route is still there. Connectivity Tests checks the path. Private Google Access only covers Google APIs.', aws: 'I check the route table of the instance\'s subnet sends 0.0.0.0/0 to a NAT gateway, then that the NAT gateway sits in a public subnet whose route table goes to the internet gateway. Then security group outbound rules and network ACL return ports. Reachability Analyzer checks the whole path, and flow logs show whether traffic comes back.' },
    k: { az: ['private subnets by default', 'explicit outbound method', 'NSG and route tables', 'NAT gateway'], gcp: ['Cloud NAT serves listed subnets', 'egress firewall rules', 'default route', 'Connectivity Tests'], aws: ['route to the NAT', 'NAT in a public subnet', 'security groups and ACLs', 'Reachability Analyzer'] } },
  { topic: 'Troubleshooting', q: { az: 'A deployment fails with a deny you did not write. Where do you look?', gcp: 'A change fails with FAILED_PRECONDITION and a constraint name. What do you do?', aws: 'A call fails with an explicit deny you did not write. Where do you look?' },
    a: { az: 'RequestDisallowedByPolicy means Azure Policy denied it, and Owner does not bypass it. The error names the policy assignment and its scope, often a management group. I read what it allows, fix the request to comply, and only ask for an exemption when there is an approved reason.', gcp: 'It is an organisation policy, whatever role the person has. I read the constraint, check the effective policy with gcloud org-policies describe --effective, and change the request to comply. If there is a real need, I ask for an exception at the lowest folder or project, with an end date.', aws: 'The message says which kind of policy: a service control policy, a resource control policy, a resource-based policy or a permissions boundary. SCPs live on the root or OUs in AWS Organizations and cap even administrators, so giving more permissions will not help. I read the guardrail, design within it, or take a business case to its owners.' },
    k: { az: ['RequestDisallowedByPolicy', 'Owner does not bypass a deny', 'scope of the assignment', 'exemptions are approved exceptions'], gcp: ['organisation policy', '--effective', 'fix the request', 'exception with an end date'], aws: ['which kind of policy', 'SCPs cap administrators', 'Organizations, not the account', 'design within the guardrail'] } }
);
