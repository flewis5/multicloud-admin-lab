# 8/24 Elite Cloud Admin Lab: the Azure handbook

Checked against the Azure documentation on 22 December 2026. Set for the United Kingdom.

## Consoles and addresses

Where each job is done. Bookmark them in a folder for your admin account only.

| Console | Address | What you do there |
| --- | --- | --- |
| Azure portal | https://portal.azure.com | Subscriptions, resource groups, every resource, Access control (IAM), Policy, Cost Management and Monitor. |
| Microsoft Entra admin center | https://entra.microsoft.com | Users, groups, app registrations, Conditional Access, Privileged Identity Management, sign-in and audit logs. |
| Azure Cloud Shell | https://shell.azure.com | Bash or PowerShell in the browser, already signed in, with the Azure CLI installed. |
| Resource Graph Explorer | In the portal: search for Resource Graph Explorer | Query every resource you can see, across subscriptions, with KQL. |
| Microsoft Defender for Cloud | In the portal: search for Defender for Cloud | Secure score, recommendations and security alerts. |
| Azure status | https://azure.status.microsoft | The public page for wide outages. For your own subscriptions, Service Health in the portal is quicker and more precise. |
| Pricing calculator | https://azure.microsoft.com/pricing/calculator | Estimate a monthly cost before you build. |
| Microsoft Learn | https://learn.microsoft.com/azure | Official documentation, limits and quickstarts. |

## Command line cheat sheet

Azure CLI commands for the jobs that come up every week. Add -o table to read the output easily.

| Job | Command |
| --- | --- |
| Sign in (a browser opens and MFA applies) | az login |
| See which subscription you are in | az account show -o table |
| Switch subscription | az account set --subscription "sub-prod" |
| Create a resource group with tags | az group create -n rg-web-prod -l uksouth --tags env=prod owner=web costcentre=FIN01 |
| Find resources by tag | az resource list --tag env=prod -o table |
| Create a locked-down storage account | az storage account create -n stwebprod01 -g rg-web-prod -l uksouth --sku Standard_ZRS --min-tls-version TLS1_2 --allow-blob-public-access false --allow-shared-key-access false |
| Give a group a role on a resource group | az role assignment create --assignee-object-id <group-object-id> --assignee-principal-type Group --role "Reader" --scope /subscriptions/<subscription-id>/resourceGroups/rg-web-prod |
| List everything one person can do | az role assignment list --assignee user@contoso.co.uk --all --include-groups -o table |
| Create a virtual network and subnet | az network vnet create -g rg-net-prod -n vnet-prod-uksouth --address-prefixes 10.10.0.0/16 --subnet-name snet-web --subnet-prefixes 10.10.1.0/24 |
| Allow HTTPS in an NSG | az network nsg rule create -g rg-net-prod --nsg-name nsg-web -n allow-https --priority 200 --direction Inbound --access Allow --protocol Tcp --destination-port-ranges 443 --source-address-prefixes Internet |
| Create a VM with no public IP | az vm create -g rg-web-prod -n vm-web-01 --image Ubuntu2204 --size Standard_B2s --vnet-name vnet-prod-uksouth --subnet snet-web --public-ip-address "" --assign-identity --admin-username azureadmin --generate-ssh-keys |
| Run a command inside a VM without signing in | az vm run-command invoke -g rg-web-prod -n vm-web-01 --command-id RunShellScript --scripts "df -h" |
| Stop a VM and stop paying for compute | az vm deallocate -g rg-web-prod -n vm-web-01 |
| Lock a resource group against deletion | az lock create -n no-delete -g rg-web-prod --lock-type CanNotDelete |
| Preview what a template would change | az deployment group what-if -g rg-web-prod --template-file main.bicep |
| Who changed what in the last week | az monitor activity-log list -g rg-web-prod --offset 7d -o table |
| Query every storage account you can see | az graph query -q "Resources / where type =~ 'microsoft.storage/storageaccounts' / project name, resourceGroup, location" |
| Check policy compliance | az policy state summarize -g rg-web-prod |

## The hierarchy: where things live and where rules attach

Everything you assign at one level flows down to the levels under it.

| Level | What it is | What attaches here |
| --- | --- | --- |
| Tenant (Microsoft Entra ID) | The directory: users, groups and apps. Usually one per organisation. | Conditional Access, PIM, directory roles such as Global Administrator. |
| Root management group | The top of the Azure tree, made for you. | As little as possible: assign at a named management group under it instead. |
| Management groups | Folders for subscriptions, up to six levels below the root. | Azure Policy and role assignments that every subscription inside inherits. |
| Subscription | The billing and quota boundary. One per environment or workload is common. | Budgets, quotas, Defender plans, policies and roles. |
| Resource group | A box for resources that are deployed and deleted together. | Role assignments, locks and policies. Its tags are not copied to the resources inside. |
| Resource | The thing itself: a VM, a storage account, a key vault. | Role assignments, locks, tags, diagnostic settings and private endpoints. |
| Data inside a resource | Blobs, secrets, files. | Data roles such as Storage Blob Data Reader. Account keys and SAS go around roles, so turn them off where you can. |

## Which role for which job

The smallest built-in role that does each job. Assign to groups, at the lowest scope that works.

| Job | Built-in role | Watch out for |
| --- | --- | --- |
| See everything, change nothing | Reader | Does not read blob data or secrets. |
| Build and change resources, no access changes | Contributor | Can list storage account keys, which reach the data. |
| Hand out access to others | Role Based Access Control Administrator | Add a condition that limits which roles they may assign. User Access Administrator has no such limit. |
| Everything, including access | Owner | Keep it eligible in PIM, never standing. |
| Run virtual machines | Virtual Machine Contributor | Does not include signing in to the machines. |
| Sign in to a VM with Microsoft Entra ID | Virtual Machine User Login, or Virtual Machine Administrator Login | The VM needs the Microsoft Entra login extension. |
| Manage networks | Network Contributor | VNets, NSGs, route tables, load balancers and private endpoints. |
| Read files in a storage account | Storage Blob Data Reader | A data role: Reader shows the account but not its files. |
| Write files in a storage account | Storage Blob Data Contributor | Scope it to one container where you can. |
| Read secrets in a vault that uses Azure RBAC | Key Vault Secrets User | Key Vault Secrets Officer can also create and change secrets. |
| Assign Azure Policy | Resource Policy Contributor | Policies with a deploy or modify effect also need a managed identity with its own role. |
| See costs | Cost Management Reader | Cost Management Contributor can also make budgets and exports. |
| Back up and restore | Backup Contributor | Backup Operator cannot stop protection or delete backups. |
| Read metrics and alerts | Monitoring Reader | Monitoring Contributor can create alerts. |

## Network numbers to know

The addresses, sizes and defaults that explain most network surprises.

| What | Value | Why it matters |
| --- | --- | --- |
| Addresses Azure keeps in every subnet | 5: the first four and the last | A /29 leaves 3 usable addresses; a /24 leaves 251. |
| Subnet sizes | /29 is the smallest, /2 the largest | Plan room to grow: resizing a subnet in use is hard. |
| Azure platform address | 168.63.129.16 | Azure DNS, DHCP and load balancer health probes use it. Never block it. |
| Instance metadata service | 169.254.169.254 | A VM reads its settings and managed identity tokens here. |
| AzureBastionSubnet | This exact name, /26 or larger | Azure Bastion will only deploy into a subnet with this name. |
| GatewaySubnet | This exact name, /27 or larger | For VPN and ExpressRoute gateways. NSGs are not supported on it. |
| AzureFirewallSubnet | This exact name, /26 | For Azure Firewall. |
| NSG rule priorities | 100 to 4096: the lowest number is checked first | The default rules sit at 65000 to 65500: allow the VNet, allow the load balancer, deny everything else. |
| Service tags | Internet, VirtualNetwork, AzureLoadBalancer, Storage, AzureCloud | Use them in NSG rules instead of IP lists that go out of date. |
| Common ports | SSH 22, RDP 3389, HTTPS 443, SMB 445 | Never open SSH or RDP to the internet: use Azure Bastion. |
| Outbound internet | New virtual networks use private subnets | A VM needs a NAT gateway, a load balancer outbound rule or a public IP to reach the internet. |

## Storage options

What to pick when you create a storage account, and why.

| Option | Values | When to use |
| --- | --- | --- |
| Redundancy | LRS, ZRS, GRS, GZRS, and RA- versions you can read in the paired region | LRS keeps three copies in one datacentre. ZRS spreads them across zones. GRS and GZRS add copies in the paired region. |
| Access tiers | Hot, Cool, Cold, Archive | Cool expects data to stay 30 days, Cold 90 and Archive 180. Archive must be rehydrated before it can be read, which takes hours. |
| Account type | Standard general-purpose v2, or Premium | Standard for almost everything; Premium for low-latency disks and file shares. |
| Names | 3 to 24 lowercase letters and numbers, unique across Azure | The name becomes part of the address: name.blob.core.windows.net. |
| Sign-in | Microsoft Entra ID with data roles, SAS, or account keys | Prefer Microsoft Entra ID. Turn off Shared Key access so keys stop working. |
| Network | Public endpoint with a firewall, or a private endpoint | A private endpoint and a linked private DNS zone keep traffic inside your VNet. |
| Data protection | Soft delete for blobs and containers, versioning, point-in-time restore | Microsoft recommends at least 7 days of soft delete. |
| Records that must not change | Immutable storage: time-based retention or legal hold | For finance archives and evidence. A locked policy cannot be shortened. |
| Lifecycle management | Rules that move or delete blobs by age | For example: logs to Cool after 30 days, deleted after a year. |

## Where to look: logs and tools

Evidence before guesses. These answer most questions.

| Place | What it tells you | Good to know |
| --- | --- | --- |
| Activity log | Who created, changed or deleted a resource, and whether it worked | Kept for 90 days. Send it to a Log Analytics workspace to keep it longer. |
| Microsoft Entra sign-in logs | Who signed in, from where, and which Conditional Access policies applied | Kept 30 days with Microsoft Entra ID P1 or P2, and 7 days on the free tier. |
| Microsoft Entra audit logs | Changes to users, groups, roles and apps | The same retention as sign-in logs. |
| Resource logs | What happened inside a resource: storage reads, key vault access | Only if a diagnostic setting sends them somewhere. |
| Log Analytics workspace | All of the above in one place, queried with KQL | You choose how long it keeps data. |
| Azure Monitor metrics | CPU, disk, network and transactions over time | Platform metrics are kept for 93 days. |
| Network Watcher | IP flow verify, next hop, connection troubleshoot and VNet flow logs | Answers "which rule or route blocks this?" without guessing. |
| Boot diagnostics and serial console | The VM's screen and console when it will not boot or connect | Turn on boot diagnostics when you build the VM. |
| Resource health and Service Health | Whether Azure itself has a problem with your resource or region | Check here before you start changing things. |
| Azure Policy compliance | Which resources break your rules, and which rule | Evaluated about every 24 hours, or on demand with az policy state trigger-scan. |
| Microsoft Defender for Cloud | Secure score, recommendations and alerts | Fix the high-severity items first. |
| Cost Management | Spend by service, resource group or tag | Budgets alert you before the bill does. |

## Error codes

The codes that come up most. Search for the code you were given.

| Code | What it means | First thing to try |
| --- | --- | --- |
| AuthorizationFailed | No role allows this action at this scope | Access control (IAM) > Check access, at the scope named in the error. |
| AuthorizationPermissionMismatch | Storage 403: you can see the account but have no data role | Add Storage Blob Data Reader or Contributor, then wait a few minutes. |
| KeyBasedAuthenticationNotPermitted | Shared Key access is turned off on the storage account | Sign in with Microsoft Entra ID: add --auth-mode login to az storage commands. |
| AuthorizationFailure | Storage 403: the storage firewall blocked your network | Add your network to the firewall, or use the private endpoint. |
| PublicAccessNotPermitted | Anonymous access is turned off on the account | That is the safe setting. Share with a role or a short SAS instead. |
| RequestDisallowedByPolicy | An Azure Policy assignment denied the deployment | The error names the policy: change the resource to comply, or ask for an exemption. |
| ScopeLocked | A lock stops the change or delete | If the change is planned, remove the lock, make the change and put the lock back. |
| RoleAssignmentLimitExceeded | The subscription has 4,000 role assignments | Assign roles to groups instead of people. The limit cannot be raised. |
| SkuNotAvailable | That VM size is not offered there for your subscription | List what is: az vm list-skus -l uksouth --size Standard_D -o table |
| OperationNotAllowed (quota) | Not enough vCPU quota for that VM family in the region | Request more on the Quotas page, or choose another size. |
| AllocationFailed or ZonalAllocationFailed | Azure has no capacity for that size there right now | Try another size or zone, or try again later. |
| MissingSubscriptionRegistration | The resource provider is not registered | az provider register --namespace Microsoft.Network (use the namespace in the error). |
| StorageAccountAlreadyTaken | Someone, anywhere, already uses that name | Storage names are global: add a suffix. |
| ForbiddenByRbac | Key Vault 403: no data role on the vault | Add Key Vault Secrets User to read secrets. |
| AADSTS50076 | MFA is required for this sign-in | Sign in interactively with az login and complete MFA. Automation should use a managed identity. |
| 429 TooManyRequests | Azure Resource Manager is throttling your requests | Slow the script down and retry with back-off. |

## Limits worth knowing

The ones people hit. Most others can be raised on the Quotas page.

| What | Limit | Note |
| --- | --- | --- |
| Management group depth | Six levels below the root, not counting subscriptions | Up to 10,000 management groups per tenant. |
| Resource groups | 980 per subscription |  |
| Role assignments | 4,000 per subscription | Fixed. Assignments at management group scope do not count. |
| Tags | 50 per resource, resource group or subscription | Not inherited: use Azure Policy to copy tags down. |
| Storage account names | 3 to 24 characters, unique across Azure |  |
| Key vault names | 3 to 24 characters, unique across Azure |  |
| Key Vault soft delete | 7 to 90 days, 90 by default | Turn on purge protection for production vaults. |
| User delegation SAS | 7 days at most |  |
| Rules per NSG | 1,000 |  |
| Subnets per virtual network | 3,000 |  |
| Virtual networks | 1,000 per subscription per region |  |
| Activity log | 90 days |  |
| vCPU quota | Per region and per VM family | Often low on new subscriptions: check before a big build. |

## Troubleshooting playbooks

A first pass for the commonest symptoms. Work down the list.

| Symptom | Check in this order |
| --- | --- |
| Cannot connect to a VM | 1. Is it running? Check Resource health. 2. Network Watcher IP flow verify: which NSG rule decides? 3. Effective routes on the network card. 4. Boot diagnostics and the serial console. 5. Connect through Azure Bastion rather than opening RDP or SSH. |
| 403 from a storage account | 1. Read the code: data role, Shared Key turned off, or firewall? 2. Data roles at the account or container. 3. The storage firewall and private endpoint DNS. 4. Wait a few minutes after a role change. |
| A deployment failed | 1. Open the deployment in the resource group: the first error is usually the real one. 2. RequestDisallowedByPolicy names the policy. 3. Quota and SKU errors name the region. 4. Fix and deploy again. |
| Someone cannot see a resource | 1. Check access at the resource. 2. Are they in the group, and have they signed out and in since? 3. Is the role at the right scope? 4. Is a PIM role eligible but not activated? |
| A VM cannot reach the internet | 1. Is the subnet private? New virtual networks are. 2. Is there a NAT gateway, a load balancer outbound rule or a public IP? 3. NSG outbound rules. 4. A route table sending 0.0.0.0/0 to a firewall. |
| A private endpoint is not used | 1. Look up the name from a VM in the VNet: it should return a private address. 2. Is the private DNS zone linked to the VNet? 3. Custom DNS servers must forward to 168.63.129.16. |
| Key Vault access denied | 1. Does the vault use Azure RBAC or access policies? 2. The data role, such as Key Vault Secrets User. 3. The vault firewall. 4. A soft-deleted secret with the same name. |
| Unexpected cost | 1. Cost analysis by resource for the last 7 days. 2. VMs stopped but not deallocated, unattached disks and unused public IPs. 3. Tags to find the owner. 4. Set a budget alert. |

## Naming and tagging standards

House rules that make an estate readable. Agree yours, write them down and enforce them with Azure Policy.

| Thing | Pattern | Example |
| --- | --- | --- |
| Management group | mg-<purpose> | mg-landingzones-corp |
| Resource group | rg-<workload>-<env> | rg-finance-archive-prod |
| Virtual network | vnet-<env>-<region> | vnet-prod-uksouth |
| Subnet | snet-<purpose> | snet-web |
| Network security group | nsg-<subnet or purpose> | nsg-web |
| Virtual machine | vm-<workload>-<nn> | vm-web-01 (Windows computer names stop at 15 characters) |
| Storage account | st<workload><env><nn>, no dashes | stfinarchprod01 |
| Key vault | kv-<workload>-<env> | kv-finance-prod |
| Tags | env, owner, costcentre, dataclass | env=prod owner=finance costcentre=FIN01 |

## Changes to know

Recent and coming changes that affect how you build. Checked on 22 December 2026.

| What | When | What to do |
| --- | --- | --- |
| New virtual networks use private subnets | After 31 March 2026 | VMs in new VNets cannot reach the internet until you add a NAT gateway, a load balancer outbound rule or a public IP. Existing VNets are unchanged. |
| Basic SKU public IPs and the Basic Load Balancer retired | 30 September 2025 | Upgrade anything left to the Standard SKU. |
| MFA required for the Azure CLI, PowerShell and templates | From October 2025, rolled out in stages | People use MFA; automation uses managed identities or workload identities. |
| MFA required for the Azure portal | Since late 2024 | Every user, admins included. |
| NSG flow logs retiring | No new ones since 30 June 2025; retired 30 September 2027 | Use virtual network flow logs instead. |

## Handy tricks

Small things that save time.

| Trick | How |
| --- | --- |
| See exactly what someone can do | The resource > Access control (IAM) > Check access, then pick the person or group. |
| Find anything fast | The search bar at the top of the portal finds resources, services and documentation. |
| Dry-run a deployment | az deployment group what-if shows what would be created, changed or deleted. |
| Pick columns in the CLI | Add --query, for example: az vm list --query "[].{name:name, rg:resourceGroup}" -o table |
| Reach a VM with a broken network | The serial console, under Help on the VM. |
| Stop paying for an idle VM | Stop it from the portal or with az vm deallocate. Shutting it down from inside keeps it allocated and billed. |
| Avoid an accidental delete | A CanNotDelete lock on production resource groups. |
| Catch runaway spend | A budget with an action group that emails the owner at 80%. |
| Keep the right subscription in view | Portal settings > Directories + subscriptions: filter to the ones you work in. |

## Glossary

The words you will hear in your first month.

| Term | Meaning |
| --- | --- |
| Azure Resource Manager | The front door for every change: the portal, the CLI and templates all go through it. |
| Bicep | Azure's language for infrastructure as code. It compiles to ARM templates. |
| Landing zone | A subscription set up to a standard: networking, policy and access ready before workloads arrive. |
| Management plane and data plane | Changing a resource, as opposed to using what is inside it. |
| Managed identity | An identity Azure gives a resource so it can sign in without a password or key. |
| Service principal | An application's identity in Microsoft Entra ID. |
| PIM | Privileged Identity Management: eligible roles that people activate for a few hours, with a reason. |
| Conditional Access | Rules for how people sign in: MFA, compliant device, location. |
| NSG | Network security group: allow and deny rules on a subnet or a network card. |
| Private endpoint | A private IP address in your VNet for a service such as storage. |
| SAS | Shared access signature: a signed link that grants access until it expires. |
| Availability zone | A separate datacentre, with its own power and cooling, within a region. |
| Region pair | Two regions Azure pairs for geo-redundant storage and staged updates. |
| SKU | The size or tier of a resource, such as Standard_ZRS or Standard_B2s. |
| What-if | A dry run that shows what a deployment would change. |

[Back to the Azure track](README.md).
