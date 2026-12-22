# 8/24 Elite Cloud Admin Lab: Azure console guide

Names follow the UK version of the lab (UK South, contoso.co.uk). Switch the lab to the US for East US names.

Every screen in the Azure track, setting by setting: what the lab expects for the brief, and why. The lab starts each screen on values a busy admin might leave, some of them unsafe; this is the finished answer. [Back to the Azure track](README.md).

## Build it

Create the places everything else goes in, the guardrails above them and the budgets that watch them: a resource group in the right subscription, policy every subscription inherits, warnings before the money runs out, and audit logs kept where nobody can tamper with them.

### Azure resource group

_Microsoft Azure portal: Resource groups > Create._

**The brief:** Finance is moving its archive of signed contracts to Azure. Create the resource group for it in the production subscription, in UK South. Costs must land on Finance (cost centre FIN01), nobody may delete it by accident, only the UK regions may be used, the team must hear about spending over £500 a month, and access must follow least privilege.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Basics | Subscription | sub-prod (Production) | The subscription decides which management group, policies, budgets and access the resource group inherits. Production data belongs under Production. |
| Basics | Resource group name | rg-finance-archive-prod-uksouth | Renaming means moving every resource to a new group, so get it right first time. A convention such as rg-<workload>-<environment>-<region> tells anyone what it is and where it runs. |
| Basics | Region | UK South | The group's region is where its metadata is kept. Resources inside it can still be created in other regions, which is why an allowed locations policy matters. |
| Tags | Tags | env = prod; owner = finance; costcentre = FIN01; dataclass = confidential | Tags are name and value pairs that cost reports and automation read: up to 50 per resource. They are not inherited, so resources created in this group do not get them unless a policy copies them down. |
| Tags | Tag inheritance | Ticked: Assign the built-in policy "Inherit a tag from the resource group if missing" for costcentre | Without it, a storage account created in this group has no cost centre tag and its cost goes unallocated. |
| Guardrails | Allowed locations policy | Allowed locations: UK South and UK West | An Azure Policy assignment with the Deny effect stops anyone creating resources outside the listed regions, whatever their role. |
| Guardrails | Resource lock | Delete (CanNotDelete) | A delete lock stops anyone, even an Owner, deleting the group or anything in it until the lock is removed. A read-only lock also blocks POST operations such as listing storage keys, which breaks everyday use. |
| Guardrails | Budget | Ticked: Monthly budget of £500 with alerts at 80% and 100% to finance-it@contoso.co.uk | Budgets alert. They never stop spending on their own: an action group or automation must do that. |
| Access control (IAM) | Role assignments on this group | Platform-Engineers: Contributor; Finance-Analysts: Reader; Finance-Analysts: Storage Blob Data Reader | Owner can grant access to anyone. Contributor builds and changes resources but cannot grant access. Reader sees resources; reading the files needs a data role. |

The tests after you create it: Someone deletes the resource group; A developer deploys to West Europe; A test server is left running all month; Month-end cost report.

### Policy: allowed locations

_Microsoft Azure portal: Policy > Assignments > Assign policy._

**The brief:** Make sure nothing in the landing zones can be created outside UK South and UK West, including in subscriptions added later. People who hit the rule should be told why and where to read the standard. The sandbox management group is not part of the landing zones and must not be affected.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Basics | Scope | Management group: mg-landingzones | An assignment applies to the scope and everything under it, including subscriptions moved in later. |
| Basics | Policy definition | Allowed locations | Allowed locations denies resources outside the list. The resource group version only checks resource groups, and the audit one only reports. |
| Basics | Assignment name | Allowed locations: landing zones |  |
| Basics | Policy enforcement | Enabled | Disabled still evaluates and reports compliance, but never blocks anything. |
| Parameters | Allowed locations | UK South; UK West | Resources whose location is global, such as some DNS and identity resources, are not checked by this definition. |
| Non-compliance messages | Non-compliance message | Resources must be in UK South or UK West. See the cloud standard, section 4. | Shown in the error when the policy blocks someone, so they know why and what to do. |

The tests after you create it: A developer deploys a VM to West Europe in sub-prod; A new subscription is added under mg-landingzones; A developer tries a preview service in the sandbox; Finance creates a storage account in UK South.

### Budget for sub-prod

_Microsoft Azure portal: Cost Management > Budgets > Add._

**The brief:** Finance has approved £2,000 a month for everything in sub-prod. Warn the platform team when actual spend passes 80%, warn them early if the month is forecast to go over, and run the FinOps action group on that forecast. Budgets never stop anything, so the alerts must reach people who can act.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Create a budget | Scope | Subscription: sub-prod | The budget counts the cost of everything under its scope, and nothing outside it. |
| Create a budget | Name | budget-sub-prod-monthly |  |
| Create a budget | Reset period | Monthly |  |
| Create a budget | Amount | 2000 | In the billing currency. Costs are compared with the budget about once a day, so an alert can come a day after the spend. |
| Set alerts | Alert condition: Actual, % of budget | 80 | Fires when the spend so far passes this share of the budget. At 100%, the money has already gone. |
| Set alerts | Alert condition: Forecasted | Ticked: Add a Forecasted alert at 100% of budget | Fires when the month is on course to go over, often weeks before the actual spend does. |
| Set alerts | Action group (forecasted alert) | ag-finops: email FinOps and post to their Teams channel | An action group can email, text, call a webhook or start an automation runbook, for example one that shuts down dev VMs. |
| Set alerts | Alert recipients (email) | platform-team@contoso.co.uk | Use a team mailbox, so alerts still arrive when someone is away or leaves. |

The tests after you create it: Day 8: the forecast says the month will end at 140%; Day 12: a forgotten load test pushes actual spend to 85%; A developer builds VMs in a new resource group in sub-prod; The person who gets the alerts leaves the company.

### Activity log to the security workspace

_Microsoft Azure portal: Monitor > Activity log > Export Activity Logs > Add diagnostic setting._

**The brief:** Auditors need every change to sub-prod kept for two years and searchable by the security team. On its own, the Activity log keeps 90 days. Send all of sub-prod's Activity log categories to law-security-prod, the workspace in the security subscription that workload admins cannot change, and keep that data for two years. New subscriptions under mg-landingzones must get the same, automatically.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Diagnostic setting | Diagnostic setting name | diag-activity-to-law-security |  |
| Diagnostic setting | Logs: categories | Administrative; Security; ServiceHealth; Alert; Recommendation; Policy; Autoscale; ResourceHealth | Administrative is every create, update and delete. Policy shows what Azure Policy allowed or denied, and Security what Defender for Cloud raised. |
| Destination details | Destination | Send to Log Analytics workspace: law-security-prod (security subscription) | Keep audit logs where the people being audited cannot reach them. One subscription can send its Activity log to up to five workspaces. |
| Workspace retention | Data retention on law-security-prod (days) | 730 | Interactive retention runs from 30 days to 730, which is two years. Long-term retention can keep data for up to 12 years at a lower price. |
| At scale | Azure Policy | Ticked: Assign the built-in policy that adds this diagnostic setting to every subscription under mg-landingzones | The policy deploys the setting to new subscriptions as they arrive, and a remediation task fixes the existing ones. |

The tests after you create it: The security team asks who deleted a virtual network peering last Tuesday; Audit asks for a role assignment change made 18 months ago; An attacker with Owner on sub-prod tries to delete the evidence; A new subscription is created under mg-landingzones.

Other ways to do it: **Bicep**, Azure's own infrastructure as code: the same resource group, tags, locks and policy assignments every time. **Azure landing zones**, Microsoft's reference designs for management groups, policies, logging and networking. **Azure Resource Graph**, Queries every resource in every subscription in seconds, with KQL. **Terraform**, Infrastructure as code from HashiCorp, with a provider for Azure.

## Storage

Keep Finance's data in storage accounts that are private, recoverable and in the right region, that cost less as the data ages, and that lock legal records for as long as the law says.

### Azure storage account

_Microsoft Azure portal: Storage accounts > Create a storage account._

**The brief:** Create the storage account for Finance's signed contracts in UK South. It must survive the loss of one datacentre, though a copy in a second region is not needed. Nobody outside may read it, people and apps sign in with Entra ID only (no account keys), traffic comes only from the office (203.0.113.0/24) and the app's network, deleted files can be recovered for 14 days, and the contracts are rarely read after the first month.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Basics | Storage account name | stfinarchproduk01 | 3 to 24 lowercase letters and numbers, unique across all of Azure, because it becomes part of the web address. |
| Basics | Region | UK South |  |
| Basics | Performance | Standard | Premium is for low-latency workloads and costs more. An archive is Standard. |
| Basics | Redundancy | Zone-redundant storage (ZRS) | LRS keeps three copies in one datacentre. ZRS spreads them across three availability zones in the region. GRS and GZRS add an asynchronous copy in the paired region (UK West). |
| Advanced | Require secure transfer for REST API operations | Ticked: Enabled | Refuses plain HTTP. On by default; Azure Storage also requires TLS 1.2 or later. |
| Advanced | Allow enabling anonymous access on individual containers | Not ticked: Allowed | If allowed, anyone with rights to change a container can make it public. Turned off, no container can be made public at all. |
| Advanced | Enable storage account key access | Not ticked: Enabled | Account keys give full access to all data and bypass Entra ID, MFA and Conditional Access. Turn it off and every request must use Entra ID (check that every app can first). |
| Advanced | Default to Microsoft Entra authorization in the Azure portal | Ticked: Enabled | Makes the portal use people's own identities and data roles when they browse files. |
| Advanced | Access tier | Cool: infrequently accessed data | Cool is cheaper to store and dearer to read. Contracts read rarely after the first month suit Cool; a lifecycle rule can move older ones further. |
| Advanced | Permitted scope for copy operations | From storage accounts in the same Microsoft Entra tenant | Limits copy operations to accounts you control. |
| Networking | Public network access | Enable from selected virtual networks and IP addresses | Even with identity checks, an endpoint open to the whole internet invites password spraying and leaks through stolen tokens. Allow only the networks that need it. |
| Networking | Address range (firewall) | 203.0.113.0/24 | The office's public IP range in CIDR notation. |
| Networking | Virtual networks | Ticked: Add vnet-finance-prod / snet-app (service endpoint for Microsoft.Storage) |  |
| Data protection | Soft delete for blobs | Ticked: Enable soft delete for blobs | Deleted blobs are kept for the retention period and can be undeleted. Microsoft recommends at least 7 days. |
| Data protection | Days to retain deleted blobs | 14 |  |
| Data protection | Soft delete for containers | Ticked: Enable soft delete for containers |  |
| Data protection | Versioning for blobs | Ticked: Enable versioning for blobs | Keeps previous versions when a blob is overwritten, so an accidental overwrite can be rolled back. |
| Data protection | Version-level immutability support | Not ticked: Enable version-level immutability support | Lets you set time-based retention or legal holds so nobody, not even an admin, can change or delete a version until it expires. |
| Encryption | Encryption type | Microsoft-managed keys (MMK) | Data is always encrypted at rest. Customer-managed keys let you control, rotate and revoke the key yourself, at the cost of running Key Vault well. |
| Encryption | Infrastructure encryption | Not ticked: Enable infrastructure encryption (a second layer, set at creation only) |  |
| Tags | Tags | env = prod; owner = finance; costcentre = FIN01 |  |

The tests after you create it: A datacentre in UK South loses power; Someone sets a container to public read; An old script connects with the account key; Someone at home without the VPN tries it; A user deletes the contracts folder.

### Lifecycle rule for invoices

_Microsoft Azure portal: Storage accounts > stfinarchprod01 > Lifecycle management > Add a rule._

**The brief:** Finance's scanned invoices live in the invoices container of stfinarchprod01. They are read often for a month and rarely after that, and must be kept for seven years, then deleted. Versioning is on, so old versions should not pile up. Nothing else in the account should be touched by this rule.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Details | Rule name | invoices-tiering |  |
| Details | Rule scope | Limit blobs with filters | A rule for all blobs would also tier and delete the contracts and the app's live files. |
| Details | Blob subtype | Base blobs; Versions | With versioning on, every overwrite keeps the old version, billed like any other data. Include versions so the rule can tidy them. |
| Filter set | Blob prefix | invoices/ | A prefix starts with the container name, so invoices/ matches every blob in the invoices container and nothing else. |
| Base blobs | Move to cool storage | Ticked: If last modified more than ... days ago, move to cool storage | Cool is cheaper to store and dearer to read, and expects data to stay at least 30 days. Right for invoices read rarely after their first month. |
| Base blobs | Days after last modification: cool | 30 |  |
| Base blobs | Move to archive storage | Ticked: If last modified more than ... days ago, move to archive storage | Archive is the cheapest tier, but a blob must be rehydrated before it can be read, which takes hours, and moving it out within 180 days costs an early deletion fee. Fine for old invoices if people know to ask early. |
| Base blobs | Days after last modification: archive | 180 |  |
| Base blobs | Delete the blob | Ticked: If last modified more than ... days ago, delete the blob |  |
| Base blobs | Days after last modification: delete | 2557 | Seven years is about 2,557 days, counting leap years. |
| Versions | Delete previous versions | Ticked: If the version is older than ... days, delete it |  |
| Versions | Days after the version was created | 90 |  |

The tests after you create it: The finance director asks why storage costs keep rising; A tax inspector asks for an invoice from six years ago; Legal opens a signed contract from 2019; An app overwrites 10,000 invoices by mistake, twice.

### Immutable storage for legal records

_Microsoft Azure portal: Storage accounts > stfinarchprod01 > Containers > invoices > Access policy > Add policy._

**The brief:** The regulator requires Finance's invoices to be kept unaltered for seven years: nobody may change or delete them before then, admins included. Add a time-based retention policy of 2,557 days to the invoices container, allow nothing to be added to existing invoices, and lock the policy, as testing is finished. Litigation holds on single invoices are handled separately, with legal holds.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Time-based retention | Policy type | Time-based retention | A legal hold lasts until someone removes it. A time-based policy keeps every blob for a set number of days after it was written. |
| Time-based retention | Set retention period for (days) | 2557 |  |
| Time-based retention | Allow protected append writes to | None | Append writes let apps add data to existing blobs, which suits logs. Invoices are written once and never added to. |
| Lock | Policy state | Locked | An unlocked policy can be shortened or deleted, which is right while you test. Once locked, it can only be lengthened. Locking cannot be undone. |

The tests after you create it: A storage admin removes the retention policy, then deletes the invoices; A sync tool tries to add pages to last year's invoice; The regulator asks for a 2019 invoice, seven years later.

Other ways to do it: **Azure Storage Explorer**, A free desktop app to browse and manage blobs, files and queues. **AzCopy**, A command-line tool for fast copies into, out of and between storage accounts. **Azure Policy**, Enforces settings such as no anonymous access in every subscription. **Microsoft Defender for Storage**, Alerts on unusual access, and can scan uploads for malware.

## Network

Build the virtual network the servers live in, then open only what each tier needs: ranges that will not clash, servers off the internet, a safe way in for admins, rules that let in exactly the right traffic, and private paths to the services the apps use.

### Azure virtual network

_Microsoft Azure portal: Virtual networks > Create virtual network._

**The brief:** Build the network for Finance's servers in UK South. The office already uses 10.0.0.0/16, so pick a range that will not clash when the VPN goes in. Servers and private endpoints get their own subnets, no server is reachable from the internet, admins connect through Azure Bastion, servers get a controlled way out for updates, storage traffic stays private, and traffic is logged.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Basics | Virtual network name | vnet-finance-prod-uksouth | A name cannot be changed later. A standard such as vnet-<workload>-<environment>-<region> tells everyone what it is and where it runs. |
| Basics | Region | UK South |  |
| IP addresses | IPv4 address space | 10.20.0.0/16 (reserved for Finance in the IP plan) | Ranges must not overlap with anything you will connect to: the office, networks you peer with, partners. Overlaps cannot be routed, and changing the range later means rebuilding. |
| IP addresses | Subnets | snet-servers 10.20.1.0/24; snet-private-endpoints 10.20.2.0/24; AzureBastionSubnet 10.20.3.0/26 | Separate subnets let you filter traffic between tiers. Azure Bastion needs a subnet named exactly AzureBastionSubnet, /26 or larger. |
| Security | Network security group on snet-servers | Allow RDP and SSH only from AzureBastionSubnet; the default rules block the rest | NSG rules run from priority 100 to 4096, lowest number first. The default rules allow traffic inside the virtual network and deny all other inbound traffic at priority 65500. |
| Security | How admins reach the servers | Azure Bastion: RDP and SSH in the browser over TLS | With Bastion, servers need no public IP and no RDP or SSH port open to the internet. Admins sign in to the portal with Entra ID and MFA first. |
| Outbound and logs | Outbound internet access | Private subnet with a NAT gateway | Virtual networks created after 31 March 2026 get private subnets by default: servers cannot reach the internet until you add an explicit way out, such as a NAT gateway with a static IP that partners can allow-list. |
| Outbound and logs | Private endpoint | Ticked: Private endpoint for the storage account in snet-private-endpoints, with the privatelink.blob.core.windows.net DNS zone | A private endpoint gives the storage account an address inside your network. The private DNS zone makes its normal name resolve to that address. |
| Outbound and logs | Flow logs | Ticked: Virtual network flow logs to a storage account, with traffic analytics | Flow logs record which addresses talked to which, on which port, allowed or denied. Investigations start there. |

The tests after you create it: An internet scan looks for open RDP; A server runs Windows Update; The office VPN connects; An admin signs in to a server.

### NSG rule for the web tier

_Microsoft Azure portal: Network security groups > nsg-web-prod > Inbound security rules > Add._

**The brief:** The web servers in snet-web (10.20.1.0/24) sit behind an application gateway in snet-agw (10.20.0.0/24). Add the inbound rule that lets only the application gateway reach them, on HTTPS. Admins already have their own rule for Azure Bastion, so this rule is only for the gateway. nsg-web-prod already has deny-all-inbound at priority 4000.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Source | Source | IP Addresses | Who the rule lets in. Any means anyone who can route to the servers, including the internet if they ever get a public IP. |
| Source | Source IP addresses/CIDR ranges | 10.20.0.0/24 | The application gateway's subnet. Its instances talk to the servers from addresses in that range. |
| Source | Source port ranges | * | Clients pick a random source port for every connection, so this stays *. Filter on the destination port instead. |
| Destination and service | Destination | IP Addresses | Name the web subnet, so the rule can never apply to anything else that shares the NSG. |
| Destination and service | Destination IP addresses/CIDR ranges | 10.20.1.0/24 |  |
| Destination and service | Service | HTTPS | Picking a service fills in the protocol and port. The gateway talks to the servers over HTTPS only. |
| Action and priority | Action | Allow |  |
| Action and priority | Priority | 200 | Rules are checked from the lowest number up, and the first match wins. It must come before deny-all-inbound at 4000. Leave gaps so later rules can fit in between. |
| Action and priority | Name | allow-https-from-agw | The portal suggests a name from the settings. Name it for what it does, so the next person can read the list. |
| Action and priority | Description | HTTPS from the application gateway only. CHG-4521. |  |

The tests after you create it: An internet scanner tries the servers on 443 and 3389; The application gateway's health probe checks the servers; A compromised VM in snet-data tries the web servers; An auditor asks why the rule exists.

### Private endpoint for storage

_Microsoft Azure portal: Private Link Center > Private endpoints > Create, then stfinarchprod01 > Networking._

**The brief:** The finance app in vnet-prod reads invoices from the blob service of stfinarchprod01. Give the account a private address in vnet-prod, make its usual name resolve to that address inside the network, then turn off public network access so it cannot be reached from the internet at all.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Basics | Name | pe-stfinarchprod01-blob |  |
| Basics | Region | UK South | A private endpoint must be in the same region as its virtual network. |
| Resource | Target sub-resource | blob | Each storage service has its own endpoint and its own DNS name. The app reads blobs, so it needs blob; dfs is the Data Lake endpoint. |
| Virtual Network | Virtual network and subnet | vnet-prod / snet-pe | The endpoint takes an address from this subnet. Many teams keep endpoints in a subnet of their own, which keeps addresses and rules tidy. |
| DNS | Integrate with private DNS zone | Yes: privatelink.blob.core.windows.net, linked to vnet-prod | The zone holds a record for the endpoint, so stfinarchprod01.blob.core.windows.net resolves to the private address inside vnet-prod. Without it, the name still resolves to the public address. |
| Storage account networking | Public network access | Disabled | Disabled means only private endpoints can reach the account. Admins browsing it in the portal need a private path too. |

The tests after you create it: On the app VM, someone runs nslookup stfinarchprod01.blob.core.windows.net; The finance app reads an invoice; Someone on the internet tries the account with a leaked SAS token; An admin browses the container in the portal from home.

Other ways to do it: **Azure Network Watcher**, IP flow verify, next hop and connection troubleshoot: why a packet was allowed or blocked. **Virtual network flow logs**, Record allowed and denied traffic through the network. **Azure Virtual Network Manager**, Manages connectivity and security admin rules across many virtual networks.

## Compute

Create virtual machines that are right-sized, off the internet and encrypted, with a managed identity, and patched on a schedule. Back them up where no attacker can delete the backups, and make sure the right person hears when one struggles.

### Azure virtual machine

_Microsoft Azure portal: Virtual machines > Create a virtual machine._

**The brief:** Create Finance's report server in UK South on Windows Server 2025, sized for four people running reports: 4 vCPUs and 16 GiB is plenty, on Premium SSD. It must not be reachable from the internet, because admins use Bastion. Keep Trusted launch, encrypt at host, back it up every night for 30 days, let Azure Update Manager patch it on a schedule, and tag it for Finance.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Basics | Virtual machine name | vm-finrep-prd01 | The Windows computer name is limited to 15 characters, so keep the VM name short and to the standard. |
| Basics | Region | UK South |  |
| Basics | Image | Windows Server 2025 Datacenter: Azure Edition - x64 Gen2 | Windows Server 2016 leaves extended support on 12 January 2027, and Gen1 images cannot use Trusted launch. |
| Basics | Security type | Trusted launch virtual machines: Secure Boot and vTPM | Trusted launch is the default for new Gen2 VMs. It protects the boot process against bootkits and rootkits at no extra cost. |
| Basics | Size | Standard_D4s_v5: 4 vCPUs, 16 GiB | Start with the size the workload needs: a VM can be resized later with a restart. Oversizing is the most common waste on a cloud bill. |
| Disks | OS disk type | Premium SSD | A single VM gets Azure's 99.9% connectivity SLA only when its OS disk is Premium SSD and every data disk is Premium SSD, Premium SSD v2 or Ultra Disk. |
| Disks | Encryption at host | Ticked: Encryption at host: the temp disk and disk caches are encrypted too | Managed disks are always encrypted at rest. Encryption at host also encrypts the temp disk and caches, on the host itself. |
| Networking | Public IP | None | The portal adds a public IP by default. With Bastion in the network, servers do not need one. |
| Networking | Public inbound ports | None |  |
| Management | Backup | Recovery Services vault, Enhanced policy: daily, 30 days | In the portal, Trusted launch VMs are backed up with the Enhanced policy, which also allows several backups a day. Recent Azure CLI and PowerShell versions can use the Standard policy too. |
| Management | Patch orchestration | Azure Update Manager: periodic assessment and a maintenance schedule | Update Manager checks for missing patches every day and installs them in the maintenance window you set. |
| Tags | Tags | env = prod; owner = finance; costcentre = FIN01 |  |

The tests after you create it: An internet scan looks for open RDP; Ransomware encrypts the server; Patch Tuesday arrives; Month-end bill.

### Alert rule: VM CPU

_Microsoft Azure portal: Monitor > Alerts > Create an alert rule._

**The brief:** Page the on-call engineer when vm-finance-01 runs hot: CPU above 85% on average over 15 minutes, checked every 5 minutes, and email the platform team too. Short spikes from the nightly backup must not page anyone. The alert should close by itself when the CPU drops.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Condition | Aggregation type | Average | Maximum fires on a single busy minute. Average over the window shows sustained load. |
| Condition | Operator | Greater than |  |
| Condition | Threshold value (%) | 85 |  |
| Condition | Lookback period | 15 minutes | The window the aggregation is worked out over. Longer windows ignore short spikes. |
| Condition | Check every | 5 minutes |  |
| Actions | Action group | ag-platform-oncall: page the on-call phone and email the platform team | An alert with no action group fires silently in the portal, where nobody is looking at 2am. |
| Details | Severity | 1 - Error |  |
| Details | Alert rule name | vm-finance-01 CPU above 85% |  |
| Details | Automatically resolve alerts | Ticked: Automatically resolve alerts |  |
| Details | Enable upon creation | Ticked: Enable upon creation |  |

The tests after you create it: Month end: CPU sits at 92% for 40 minutes; The nightly backup pushes CPU to 99% for 3 minutes; At 02:00 a runaway process holds CPU at 100% for an hour; The load passes and CPU drops to 30%.

### Backup for the Finance server

_Microsoft Azure portal: Recovery Services vaults > rsv-fin-prod > Properties and Backup policies > Add._

**The brief:** Protect vm-finrep-prd01. Finance needs a restore point every 4 hours, daily points kept 30 days and month-end points kept a year. Attackers who steal a backup admin's account must not be able to delete the backups, and you must be able to restore in UK West whenever UK South is down.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Vault properties | Backup storage redundancy | Geo-redundant | Set it before the first item is protected: it cannot be changed afterwards. Only a geo-redundant vault keeps a copy in the paired region. |
| Vault properties | Cross Region Restore | Ticked: Enable Cross Region Restore | Without it, you can use the copy in the paired region only after Microsoft declares an outage. With it, whenever you choose. |
| Vault properties | Soft delete | Enabled and always-on, 14 days | Deleted backups are kept for 14 to 180 days. Always-on means nobody, not even a Global Administrator, can turn it off or shorten it. |
| Vault properties | Immutability | Enabled and locked | An immutable vault refuses anything that would lose recovery points before they expire. Locking it is irreversible. |
| Vault properties | Multi-user authorisation | Ticked: Protect with a Resource Guard owned by the security team | Critical operations, such as disabling soft delete or cutting retention, then need approval from the Resource Guard's owner. |
| Policy | Policy sub type | Enhanced: several times a day | The Enhanced policy can back up as often as every 4 hours and keeps instant restore snapshots in zone-redundant storage. |
| Policy | Schedule | Every 4 hours |  |
| Policy | Retain instant recovery snapshots (days) | 7 | Restores from these snapshots take minutes; older points come from the vault and take longer. Standard keeps 1 to 5 days, Enhanced 1 to 30. |
| Retention | Retention of daily backup point (days) | 30 |  |
| Retention | Retention of monthly backup point | Ticked: Keep the last backup of each month |  |
| Retention | Monthly points kept (months) | 12 |  |

The tests after you create it: Attackers with a stolen backup admin account try to delete every backup; UK South has a regional outage; Finance asks how much work they could lose at most; Audit asks for the server as it was at the end of March, nine months ago.

### Patching schedule for Finance VMs

_Microsoft Azure portal: Azure Update Manager > Machines > Schedule updates > Create new maintenance configuration._

**The brief:** Patch the Finance VMs every Wednesday at 02:00, critical and security updates only, restarting if an update needs it, inside a 3-hour window. Include every VM tagged patchgroup = finance-wed, including VMs built later. Scheduled patching only runs on VMs whose patch orchestration is Customer Managed Schedules, and periodic assessment should check for missing updates every day.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Basics | Start on (weekly) | Wednesday 02:00 |  |
| Basics | Maintenance window | 3 hours | For VMs the window runs from 1 hour 30 minutes to 3 hours 55 minutes. Updates not finished by the end wait for the next window. |
| Resources | Resources | Dynamic scope: sub-prod, tag patchgroup = finance-wed | A dynamic scope finds machines by subscription, resource group, location or tag each time the schedule runs. |
| Updates | Update classifications (Windows) | Critical; Security | Feature packs and service packs can change how applications behave: test them before they reach production. |
| Updates | Reboot setting | Reboot if required | Most security updates only take effect after a restart. |
| VM update settings | Patch orchestration on the VMs | Customer Managed Schedules | Customer Managed Schedules sets the patch mode to Azure-orchestrated with the BypassPlatformSafetyChecksOnUserSchedule flag, so your schedule decides when, not Windows or Azure. |
| VM update settings | Periodic assessment | Ticked: Check for missing updates automatically every 24 hours |  |

The tests after you create it: Patch Tuesday: Microsoft releases a critical security update; A new Finance VM is built with the tag patchgroup = finance-wed; Tonight's security update needs a restart; Security asks which VMs are missing updates today.

Other ways to do it: **Azure Update Manager**, Assesses missing patches every day and installs them in maintenance windows. **Azure Backup**, Backs up VMs on a schedule and keeps copies for a set time. **Microsoft Defender for Servers**, Vulnerability assessment and endpoint protection for servers.

## Secrets

Keep passwords and keys out of code. Store an app's database password in Key Vault, decide who can read it and how it rotates, and encrypt data with a key Finance controls.

### Azure Key Vault

_Microsoft Azure portal: Key vaults > Create a key vault._

**The brief:** Create the key vault for the Finance app's secrets in UK South. The app reads its database password with its managed identity. The platform team manages the secrets and nobody else can read them. Deleted secrets must be recoverable for 90 days, and nobody, not even an administrator, may purge them early. Only the app's subnet and the office (203.0.113.0/24) can reach the vault, every read is logged, and secrets carry expiry dates.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Basics | Key vault name | kv-finance-prod-uk01 | 3 to 24 letters, numbers and hyphens, starting with a letter, unique across Azure: it becomes https://<name>.vault.azure.net. |
| Basics | Region | UK South |  |
| Basics | Pricing tier | Standard | Premium adds keys protected by hardware security modules. Passwords and connection strings do not need it. |
| Basics | Days to retain deleted vaults | 90 | Soft delete is always on. The retention period, 7 to 90 days, is set when the vault is created and cannot be changed afterwards. |
| Basics | Purge protection | Ticked: Enable purge protection (enforce a mandatory retention period for deleted vaults and vault objects) | Without it, anyone with enough permission can delete a secret and purge it at once. Once on, nobody can turn it off, not even Microsoft. |
| Access configuration | Permission model | Azure role-based access control (recommended) | Azure RBAC is the default for new vaults. Access policies cannot use Privileged Identity Management, and anyone who can edit the vault can grant themselves access. |
| Access configuration | Role assignments on the vault | Platform-Admins: Key Vault Secrets Officer; app-finance managed identity: Key Vault Secrets User | Key Vault Secrets User reads secret values. Secrets Officer manages secrets. Key Vault Reader sees names and metadata, never values. |
| Networking | Public network access | Allow public access from specific virtual networks and IP addresses: snet-app and 203.0.113.0/24 | The firewall decides which networks may connect at all. Identity still decides who may read once they connect. |
| Networking | Exception | Ticked: Allow trusted Microsoft services to bypass this firewall |  |
| Monitoring | Diagnostic setting | Ticked: AuditEvent logs to the Log Analytics workspace | Key Vault records every read, write and failed attempt, but only if a diagnostic setting sends the logs somewhere. |
| Monitoring | Expiry | Ticked: Azure Policy: secrets must have an expiration date; alert 30 days before | An expiry date is a reminder built into the secret. Event Grid can alert before it arrives. |

The tests after you create it: The app starts and reads its password; A developer tries to read the production password; A compromised admin deletes and purges the vault; Auditors ask who read the password last month.

### Customer-managed key for storage

_Microsoft Azure portal: Key vaults > kv-fin-prod > Keys > Generate/Import, then stfinarchprod01 > Encryption._

**The brief:** Audit wants stfinarchprod01 encrypted with a key Finance controls, rotated at least every year, with no way for the key to be purged by mistake. Create the key in kv-fin-prod and point the storage account at it through its managed identity, with no more access than encryption needs.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Key vault | Purge protection on kv-fin-prod | Ticked: Enable purge protection | Azure Storage only accepts a key from a vault with soft delete and purge protection on. Once on, purge protection cannot be turned off. |
| Create a key | Name | cmk-stfinarchprod01 |  |
| Create a key | Key type | RSA |  |
| Create a key | RSA key size | 3072 | Azure Storage supports all three sizes. |
| Rotation policy | Automatic rotation | Ticked: Enable auto rotation | Key Vault creates a new version of the key on a schedule you set. |
| Rotation policy | Rotation time: days after creation | 365 |  |
| Storage account encryption | Identity type | System-assigned: stfinarchprod01 | The storage account uses this managed identity to reach the key. A user-assigned identity is needed when you set the key while creating the account. |
| Storage account encryption | Role for the identity on kv-fin-prod | Key Vault Crypto Service Encryption User | Key Vault Crypto Service Encryption User lets it read the key and wrap and unwrap with it, and nothing else. |
| Storage account encryption | Key version | Automatically update the key version | With automatic updates, Azure Storage checks the vault once a day and moves to the newest version. Wait 24 hours before disabling an old version. |

The tests after you create it: A year later, the key rotates; An attacker with admin rights deletes the key and tries to purge it; The auditor asks who can use the key.

Other ways to do it: **Managed identities**, Let apps sign in to Azure services with no secret at all. **Key Vault references**, App Service and Azure Functions read secrets straight from Key Vault. **Key Vault events**, A SecretNearExpiry event in Event Grid can start a function that rotates the password. **Secret scanning**, GitHub and Azure DevOps can block pushes that contain keys.

## Identity & PIM

Microsoft Entra ID is the front door to Azure. Create a new starter properly, close every door when someone leaves, and make Owner on production something people activate in PIM, not something they keep. Then make admin sign-ins phishing-resistant with Conditional Access.

### New starter

_Microsoft Entra admin center: Identity > Users > All users > New user > Create new user._

**The brief:** Priya Shah joins Finance on Monday as a Finance Analyst, reporting to Tom Reid. Create her account so she gets Microsoft 365 and read access to Finance's data in Azure, has no admin rights, and must use MFA from her very first sign-in.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Basics | User principal name | priya.shah@contoso.co.uk | The sign-in name, usually matching the email address. Role assignments, audit logs and every app show it, so get it right first time. |
| Basics | Display name | Priya Shah |  |
| Basics | Password | Auto-generate password | A shared, guessable starter password is the first thing attackers try. Better still, give her a Temporary Access Pass and no password at all on day one. |
| Properties | Usage location | United Kingdom | Some services are not offered in every country, so licences follow the usage location. Assigned directly, a licence fails without one; through a group, she inherits the tenant's country, which may not be hers. Set it for every new starter. |
| Properties | Department | Finance | Dynamic groups, Conditional Access and lifecycle workflows often key off the department. |
| Properties | Job title | Finance Analyst |  |
| Properties | Manager | Tom Reid | Access reviews and approvals go to the manager. |
| Assignments | Groups (copied from the last analyst) | Finance-Users; Licence-M365-E3 (group-based licensing); Finance-Azure-Readers (Reader on the finance resource group, Storage Blob Data Reader on the archive) | Copying another user copies their mistakes. Give the groups for the role, not the groups the last person collected. |
| Assignments | Microsoft Entra roles | None |  |
| Authentication | Conditional Access | Covered by "Require MFA for all users" | Exclusions "for now" become permanent. New starters are a favourite target precisely because they have not set up MFA yet. |
| Authentication | First sign-in | Ticked: Issue a one-time Temporary Access Pass for Monday morning, so she registers MFA at her first sign-in |  |

The tests after you create it: Priya signs in on Monday; A phishing email steals her password in week 2; She clicks around the Azure portal.

### Leaver

_Microsoft Entra admin center: Identity > Users > All users > Sam Reid._

**The brief:** Sam Reid, a cloud engineer with Owner on the production subscription, leaves today on bad terms. Remove every way back in within the hour, keep the mailbox and files his manager needs, and leave a record of what was done.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Account | Account enabled | Off: block sign-in | Blocking sign-in stops new sign-ins. It does not end sessions that are already open. |
| Account | Reset password | Ticked: Reset the password (if synced from Active Directory: disable him there and reset it twice) |  |
| Sessions and devices | Revoke sessions | Ticked: Revoke sessions: invalidates his refresh tokens and browser session cookies everywhere | Revoke-MgUserSignInSession resets his sign-in sessions. Apps that support continuous access evaluation cut him off within minutes; others when their access token expires. |
| Sessions and devices | Devices | Ticked: Disable his registered devices and retire his laptop in Intune |  |
| Azure access | Group memberships | Remove him from admin and cloud access groups | Role assignments and app access given through groups go the moment he leaves the groups. |
| Azure access | Privileged roles | Ticked: Remove his Entra roles and eligible PIM assignments, and his Owner role assignments in Azure |  |
| Azure access | Direct assignments and apps | Ticked: Check every subscription for role assignments made to him directly, and remove app registrations and secrets he owns | Leaving a group does nothing about a role given to his own account, or to an app registration he created with its own secret. Look at each scope's Access control (IAM) page, or query Azure Resource Graph. |
| Azure access | Shared secrets | Ticked: Rotate secrets he knew: storage account keys (which also kills links signed with them), Key Vault secrets and break-glass passwords | Identity controls do nothing about a key he copied to a notebook. |
| Data and records | Mailbox and files | Convert the mailbox to shared for his manager, move his OneDrive files, then remove licences | Deleting the user starts a 30-day restore window, then the mailbox and OneDrive go. His manager needs them first. |
| Data and records | Record | Ticked: Record each step, with times, in the leaver ticket |  |

The tests after you create it: An hour later Sam opens Outlook on his personal phone; A script runs with the app secret Sam created last year; Sam tries the storage key he saved; His manager needs last month's emails.

### PIM: Owner on production

_Microsoft Entra admin center: ID Governance > Privileged Identity Management > Azure resources > sub-prod > Settings > Owner._

**The brief:** Four platform engineers hold Owner on the production subscription sub-prod all day, every day. Move them to just-in-time access with Privileged Identity Management: eligible instead of active, MFA, a reason and a ticket number at every activation, a second person to approve, short activations, assignments that end, and the security team told each time. Keep two break-glass accounts outside it, so nobody is ever locked out.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Assignments | Assignment type for the four engineers | Eligible: they activate Owner when they need it | An active assignment is standing access: a stolen session is an Owner session. Eligible means the role is off until they activate it, with MFA and a reason, for a few hours. |
| Assignments | Who the assignment is for | The Azure-Platform-Admins group | Make the group eligible once. Each member still activates for themselves, and the joiner and leaver process keeps the members right. |
| Assignments | Emergency access | Ticked: Two cloud-only break-glass accounts keep a permanent Global Administrator assignment, sign in with FIDO2 security keys kept in a safe, and alert the security team whenever they are used | If MFA, PIM or Conditional Access breaks, someone must still get in. Microsoft recommends two emergency access accounts that are not tied to one person. |
| Activation | Activation maximum duration (hours) | 2 | The slider runs from 1 to 24 hours. Most fixes take an hour or two, and they can activate again if they need longer. |
| Activation | On activation, require | Microsoft Entra Conditional Access authentication context: a fresh phishing-resistant sign-in | Activation is the moment to prove it is really them. Azure MFA can be satisfied by an MFA sign-in earlier in the same session; an authentication context lets a Conditional Access policy demand a fresh passkey or FIDO2 sign-in for this role. |
| Activation | Justification | Ticked: Require justification on activation |  |
| Activation | Ticket information | Ticked: Require ticket information on activation |  |
| Approval | Require approval to activate | Yes | For Owner on production, a second person agrees before each activation. Approvers cannot approve their own requests. |
| Approval | Approvers | Platform-Leads: two named team leads and the on-call manager | There are no default approvers for Azure resource roles: name them. Pick at least two people, so one holiday or one flat phone does not block a fix at 02:00. |
| Assignment duration | Eligible assignments | Expire eligible assignments after 1 year | Permanent eligibility means nobody decides again. An end date, renewed through an access review, keeps the list honest. |
| Assignment duration | Active assignments | Expire active assignments after 1 month | While permanent active assignments are allowed, anyone who manages PIM can quietly put a standing Owner back. |
| Notifications and reviews | Notifications | Ticked: When members activate this role: email the security team as an additional recipient | PIM emails admins, approvers and the person activating. Add the security team so an activation at 03:00 on a Sunday gets a second look. |
| Notifications and reviews | Access review | Ticked: A quarterly access review of who is eligible, sent to each engineer's manager, removing anyone not approved |  |
| Notifications and reviews | Licences | Ticked: Microsoft Entra ID P2 or Microsoft Entra ID Governance licences for the engineers, approvers and reviewers | PIM needs P2 or Governance licences assigned to the people who use it, not just one in the tenant. |

The tests after you create it: Raj needs Owner at 02:00 to fix an outage; An attacker steals Raj's signed-in browser session; The auditor asks who was Owner last Tuesday, and why; A year later Raj moves to the data team.

### Conditional Access for admins

_Microsoft Entra admin center: Entra ID > Conditional Access > Policies > New policy._

**The brief:** After a phishing attack on another firm, the board wants admins protected with phishing-resistant MFA: passkeys, Windows Hello for Business or FIDO2 security keys. Every admin has registered one, and the policy has run in report-only mode for two weeks with no surprises. Create it for the admin roles, covering every resource, keep the two emergency access accounts out of it, and switch it on.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Users | Name | CA001-Admins-PhishingResistantMFA |  |
| Users | Include | Select users and groups: Directory roles (Global Administrator, Privileged Role Administrator, Security Administrator and the other admin roles) | Admin roles are what attackers want most. Everyone else is covered by their own MFA policy. |
| Users | Exclude | Ticked: Exclude users and groups: CA-Exclude-BreakGlass (the two emergency access accounts) | If a policy goes wrong, the emergency access accounts are the way back in. Watch their sign-ins closely instead. |
| Target resources | Target resources | All resources (formerly All cloud apps) | Microsoft Admin Portals covers the portals only. Admins also reach Microsoft Graph and PowerShell, so cover everything. |
| Grant | Grant | Grant access: Require authentication strength: Phishing-resistant MFA | Push approvals, texts and one-time codes can be relayed by a phishing site. Passkeys and security keys only work with the real sign-in page. |
| Enable policy | Enable policy | On | Report-only logs what the policy would have done without enforcing it. Use it first, then switch to On. |

The tests after you create it: An admin enters their password on a phishing page that relays to the real sign-in; A later change to the policy locks out every admin; An admin runs Connect-MgGraph from a script on their laptop; A finance user with no security key signs in to Outlook.

Other ways to do it: **Microsoft Graph PowerShell**, Create, update and offboard users in bulk, for example with Revoke-MgUserSignInSession. **Lifecycle workflows**, Run joiner, mover and leaver tasks on HR dates (Microsoft Entra ID Governance). **Access reviews**, Managers or owners confirm who still needs each group, app or role. **Sign-in logs**, Every sign-in, with its MFA and Conditional Access result.

