# 8/24 Elite Cloud Admin Lab: Google Cloud console guide

Names follow the UK version of the lab (London, europe-west2, contoso.co.uk). Switch the lab to the US for us-east1 names.

Every screen in the Google Cloud track, setting by setting: what the lab expects for the brief, and why. The lab starts each screen on values a busy admin might leave, some of them unsafe; this is the finished answer. [Back to the Google Cloud track](README.md).

## Build it

Create the places everything else goes in, the guardrails above them and the budgets that watch them: a project in the right folder, organisation policies every project inherits, warnings before the money runs out, and audit logs kept where nobody can tamper with them.

### Google Cloud project

_Google Cloud console: IAM & Admin > Manage resources > Create project._

**The brief:** Create the Google Cloud project for the Finance archive, under the Finance production folder, on the company billing account, labelled for cost reporting. Keep resources in the UK, protect the project from deletion, alert on spend over £500 a month, and do not allow service account keys.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| New project | Project name | Finance Archive Prod | A friendly name, 4 to 30 characters. You can change it later. |
| New project | Project ID | fin-archive-prod-uk | The ID is permanent, globally unique and can never be reused, even after the project is deleted. It appears in resource names, so keep it meaningful and free of secrets. |
| New project | Location (parent) | contoso.co.uk > Finance > Production (folder) | The parent decides which organisation policies and IAM roles flow down. Finance's folder already grants Finance's groups and carries its guardrails. |
| New project | Billing account | Contoso company billing account (invoiced) | A personal trial ends, and its costs never reach the company invoice or cost reports. |
| Labels | Labels | env: prod; owner: finance; costcentre: FIN01 | Labels feed billing reports. Keys and values must be lowercase letters, numbers, underscores and hyphens: up to 64 labels per resource. |
| Organisation policies | Resource locations (gcp.resourceLocations) | Allow: in:europe-west2-locations | An organisation policy constraint that refuses to create location-based resources outside the allowed value group. |
| Organisation policies | Service account keys | Ticked: Enforce iam.disableServiceAccountKeyCreation | Service account keys are long-lived passwords that leak and, by default, never expire. Organisations created since May 2024 enforce this by default; older ones often do not. Use attached service accounts or workload identity federation instead. |
| Organisation policies | Bucket access model | Ticked: Enforce storage.uniformBucketLevelAccess | Forces every bucket in the project to use IAM only, with no object ACLs that quietly share single files. |
| Protection and cost | Deletion protection | Ticked: Place a lien that blocks resourcemanager.projects.delete | A lien blocks deletion until an Organisation Administrator or project owner removes it. |
| Protection and cost | Budget | Ticked: Budget of £500 a month, alerts at 50%, 90% and 100% | Billing budgets send alerts. They do not cap spending unless you wire them to automation. |

The tests after you create it: Someone runs gcloud projects delete; A developer creates a bucket in another region; A developer downloads a service account key; Month-end billing report.

### Organisation policy: resource locations

_Google Cloud console: IAM & Admin > Organisation policies > Resource Location Restriction > Manage policy._

**The brief:** Make sure nothing in the Workloads folder, which holds every production and test project, can be created outside the UK, including in projects added later. The Sandbox folder is not part of Workloads and must not be affected.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Resource | Edit the policy on | Folder: Workloads | A policy set on a folder applies to every project in it, including projects created later. |
| Policy | Policy source | Override parent's policy | Inherit keeps whatever the parent says, which here allows every location. |
| Policy | Policy enforcement | Replace | Merge adds your values to the parent's. The parent allows everything, so merging would change nothing. |
| Rules | Policy type | Allow |  |
| Rules | Custom values | in:europe-west2-locations | Value groups such as in:europe-west2-locations cover a set of locations and stay up to date as Google adds them. |

The tests after you create it: A developer creates a bucket in asia-southeast1 (Singapore); A new project is created in the Workloads folder; The data team tries a model in asia-southeast1 in the Sandbox folder; Finance creates a VM in London.

### Budget for the Finance projects

_Google Cloud console: Billing > Budgets & alerts > Create budget._

**The brief:** Finance has approved £2,000 a month for its two projects, fin-archive-prod and fin-batch-prod. Warn the platform team, not just the billing admins, before the money runs out, including when the month is forecast to go over. Budgets never stop spending, so also send updates to the budget-alerts Pub/Sub topic, where the platform team's function scales down the batch VMs.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Scope | Name | fin-prod-monthly |  |
| Scope | Time range | Monthly |  |
| Scope | Projects | fin-archive-prod and fin-batch-prod | All projects means everything on the billing account, every team's spend, not just Finance's. |
| Scope | Credits | Ticked: Include discounts, promotions and other credits in the cost | With credits included, the budget tracks what you will actually pay. |
| Amount | Budget type | Specified amount | Last month's spend follows whatever you spent, so a month of waste becomes next month's normal. |
| Amount | Target amount | 2000 |  |
| Actions | Threshold rules | 50% of budget, actual; 90% of budget, actual; 100% of budget, actual; 100% of budget, forecasted | Each rule sends an alert when the actual or forecasted cost passes that share of the budget. |
| Actions | Billing admins and users | Ticked: Email alerts to billing admins and users | By default, budget emails go only to Billing Account Administrators and Billing Account Users, often people in Finance. |
| Actions | Monitoring email channels | Ticked: Link Monitoring email notification channels to this budget: platform-team@contoso.co.uk | Up to five Cloud Monitoring email channels can get the alerts as well. Use group addresses. |
| Actions | Pub/Sub | Ticked: Connect a Pub/Sub topic to this budget: budget-alerts | Cloud Billing publishes the budget's status to the topic several times a day, threshold or not, so code can act on it. |

The tests after you create it: Day 8: the forecast says the month will end at 140%; A batch job loops and keeps spending past 100%; The data team's project runs up a big bill on the same billing account; Last month a mistake doubled the bill.

### Organisation log sink

_Google Cloud console: Logging > Log Router > Create sink._

**The brief:** Auditors need every project's audit logs kept for two years in sec-logging-prod, the security team's project, where project owners cannot delete them. Admin Activity audit logs are kept 400 days in each project's _Required bucket, which is not long enough. Create a sink at the organisation that includes every child resource and routes only the audit logs to the audit-2y log bucket, then keep them for 730 days and lock that retention.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Sink details | Create the sink in | Organisation: contoso.co.uk | A sink at the organisation can include every folder and project under it, including ones created later. |
| Sink details | Sink name | org-audit-to-sec-logging |  |
| Sink details | Include children | Ticked: Include logs ingested by this organisation and all child resources | Without it, an organisation sink only routes the organisation's own logs. |
| Sink destination | Sink destination | Cloud Logging bucket: sec-logging-prod / audit-2y | A log bucket keeps logs searchable in Logs Explorer. Cloud Storage is cheaper for logs nobody needs to search. |
| Choose logs to include in sink | Inclusion filter | logName:"cloudaudit.googleapis.com" | An empty filter routes every log from every project, and storing logs is charged per GiB. |
| Choose logs to include in sink | Writer identity | Ticked: Grant the sink's writer identity Logs Bucket Writer on sec-logging-prod | A sink writes as its own service account. To write to another project's bucket, that identity needs roles/logging.bucketWriter there. |
| Destination bucket | audit-2y retention (days) | 730 |  |
| Destination bucket | Lock | Ticked: Lock the bucket's retention | Once locked, nobody can shorten the retention or delete the bucket while it holds logs that have not expired. It cannot be undone. |

The tests after you create it: The security team asks who changed a firewall rule in fin-batch-prod yesterday; Audit asks for an IAM change made 18 months ago; An attacker with Owner on fin-batch-prod tries to delete the evidence; Finance asks why Cloud Logging costs tripled.

Other ways to do it: **Terraform**, The usual way to write Google Cloud infrastructure as code, with Google's own provider. **Infrastructure Manager**, Google Cloud's managed service for running Terraform deployments. **Guided foundation setup**, A flow in the Google Cloud console that builds folders, groups, policies and logging for a new organisation. **Cloud Asset Inventory**, Lists every resource and IAM policy in the organisation, with five weeks of history.

## Storage

Keep Finance's data in Cloud Storage buckets that are private, recoverable and in the right location, that cost less as the data ages, and that lock legal records for as long as the law says.

### Cloud Storage bucket

_Google Cloud console: Cloud Storage > Buckets > Create._

**The brief:** Create the bucket for Finance's signed contracts. Keep the data in the UK (europe-west2), never let it be public, control access with IAM only, keep deleted files recoverable for 14 days, roll back overwrites, and cut costs because the files are rarely read after the first month. Only Finance may read it: not every Viewer on the project.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Get started | Bucket name | contoso-fin-archive-prod-uk | Globally unique and public, 3 to 63 lowercase characters. It can never be renamed. |
| Get started | Labels | env: prod; owner: finance; costcentre: FIN01 |  |
| Location | Location | Region: europe-west2 (London) | A regional bucket keeps data in one region, stored redundantly across its zones. Dual-regions and multi-regions copy it further and cost more. With no choice made, buckets default to the US multi-region. |
| Storage class | Default storage class | Autoclass: moves each object by how it is used | Colder classes cost less to store but charge to read, with minimum storage periods. Autoclass moves objects between classes automatically. |
| Access control | Prevent public access | Ticked: Enforce public access prevention on this bucket | Blocks allUsers and allAuthenticatedUsers from ever being granted access, however someone tries. |
| Access control | Access control | Uniform: IAM only (recommended) | With uniform access, one IAM policy controls the whole bucket. Object ACLs can quietly share single files. |
| Access control | Default project bindings | Ticked: After creation, remove the projectViewer convenience binding (Storage Legacy Object Reader) | New buckets give the project's basic roles legacy roles through convenience values: every project Viewer can read objects. Fine for a sandbox, not for contracts. |
| Data protection | Soft delete retention (days) | 14 | Deleted objects stay restorable for this long. 7 days is the default; 0 turns it off. |
| Data protection | Object versioning | Ticked: Keep noncurrent versions when objects are overwritten |  |
| Data protection | Encryption | Google-managed encryption key | Always encrypted at rest. A customer-managed key lets security control and revoke it. |

The tests after you create it: Someone grants allUsers the Storage Object Viewer role; An auditor needs one contract for 3 days; A script deletes last month's contracts; A Viewer from another team opens the bucket.

### Lifecycle rules for invoices

_Google Cloud console: Cloud Storage > Buckets > contoso-fin-archive-prod > Lifecycle > Add a rule._

**The brief:** Finance's scanned invoices live under invoices/ in contoso-fin-archive-prod. They are read often for a month and rarely after that, and must be kept for seven years, then deleted. Object versioning is on, so old versions should not pile up, and failed uploads should not linger. Nothing else in the bucket should be touched.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Objects | Object name matches prefix | Only objects whose names start with a prefix | Without a prefix condition, the rules act on every object in the bucket, contracts included. |
| Objects | Prefix | invoices/ |  |
| Actions | Set storage class to Nearline | Ticked: When age is ... days, set storage class to Nearline | Nearline is cheaper to store and charges for reads, with a 30-day minimum. Right for invoices read rarely after a month. |
| Actions | Age: Nearline | 30 |  |
| Actions | Set storage class to Archive | Ticked: When age is ... days, set storage class to Archive | Archive is the cheapest class, has a 365-day minimum storage duration, and is still read straight away, at a higher price per read. |
| Actions | Age: Archive | 365 |  |
| Actions | Delete object | Ticked: When age is ... days, delete the object |  |
| Actions | Age: delete | 2557 | Seven years is about 2,557 days, counting leap years. |
| Versions and uploads | Delete noncurrent versions | Ticked: When an object has been noncurrent for ... days, delete it | With object versioning, every overwrite or delete keeps a noncurrent version, billed like any other object. |
| Versions and uploads | Days since becoming noncurrent | 90 |  |
| Versions and uploads | Delete incomplete multipart uploads | Ticked: When an upload is ... days old and unfinished, delete it |  |

The tests after you create it: The finance director asks why storage costs keep rising; A tax inspector asks for an invoice from six years ago; Legal opens a signed contract from 2019; A sync tool overwrites 10,000 invoices by mistake.

### Bucket Lock for legal records

_Google Cloud console: Cloud Storage > Buckets > contoso-fin-records > Protection > Retention policy._

**The brief:** The regulator requires Finance's invoices in contoso-fin-records to be kept unaltered for seven years: nobody may delete or replace them before then, Owners included. Set a 7-year retention policy on the bucket, have each invoice's seven years start when it is written, and lock the policy, as testing is finished. Litigation holds on single invoices are handled with object holds.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Retention policy | Where retention is set | Bucket retention policy: every object in the bucket | A bucket policy covers every object, old and new, the same way. Object Retention Lock suits different periods for different objects. |
| Retention policy | Retention period (years) | 7 |  |
| Holds | Default event-based hold | Not ticked: Put new objects on an event-based hold until someone releases it | While an object is on an event-based hold, its retention has not started; the clock starts when the hold is released. Invoices should start their seven years when they are written. |
| Lock | Bucket Lock | Locked | Once locked, the policy can never be removed or shortened, only lengthened, and the bucket cannot be deleted until every object has met it. Locking cannot be undone. |

The tests after you create it: An Owner removes the retention policy, then deletes the invoices; A sync tool tries to replace last year's invoice with a new copy; The regulator asks for a 2019 invoice, seven years later.

Other ways to do it: **gcloud storage**, Uploads, copies and setting changes from the command line. **Storage Transfer Service**, Moves large amounts of data into Cloud Storage, including from on-premises file systems. **Organisation policies**, Enforce public access prevention and uniform bucket-level access in every project. **Security Command Center**, Finds risky settings, such as a public bucket, across the organisation.

## Network

Build the VPC network the servers live in, then open only what each tier needs: ranges that will not clash, servers off the internet, a safe way in for admins, firewall rules that let in exactly the right traffic, and private paths to Google APIs.

### VPC network

_Google Cloud console: VPC network > VPC networks > Create VPC network._

**The brief:** Build the VPC for Finance's batch servers in London. Use custom subnets only, so ranges never clash: subnet-finance in europe-west2, 10.30.1.0/24. No VM gets an external IP, admins connect with SSH through Identity-Aware Proxy, servers reach Cloud Storage privately and the internet only through Cloud NAT, and flow logs are on.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Name and mode | Name | vpc-finance-prod | Lowercase letters, numbers and hyphens. The name cannot be changed later. |
| Name and mode | Subnet creation mode | Custom: only the subnets you create | Automatic mode creates a subnet in every region from 10.128.0.0/9. Those ranges clash as soon as you connect two automatic networks, or your office. |
| Subnets | Subnet region | London |  |
| Subnets | Private Google Access | Ticked: On | VMs without external IPs reach Google APIs such as Cloud Storage only when their subnet has Private Google Access on. |
| Subnets | Flow logs | Ticked: On | Flow logs sample the connections to and from each VM: the first place to look in an investigation. |
| Firewall rules | Firewall rules | allow-iap-ssh: tcp:22 from 35.235.240.0/20; allow-internal: all protocols from 10.30.0.0/16 | Every VPC has implied rules at the lowest priority: deny all ingress, allow all egress. You add allow rules for what is needed. IAP connects from 35.235.240.0/20. |
| Firewall rules | Who can open IAP tunnels | Platform-Admins have IAP-secured Tunnel User | IAP-secured Tunnel User (roles/iap.tunnelResourceAccessor) lets someone open a tunnel and nothing else. Owner is far more than SSH needs. |
| Routing and NAT | Cloud NAT | Ticked: Cloud NAT on Cloud Router cr-finance in europe-west2 | Cloud NAT lets VMs without external IPs start connections to the internet, for updates, while nothing on the internet can start a connection to them. |
| Routing and NAT | Guardrail | Ticked: Organisation policy constraints/compute.vmExternalIpAccess: no VM may have an external IP | Settings can be changed by anyone with the right role. A policy makes the rule stick. |

The tests after you create it: An internet scan looks for open SSH; An admin runs gcloud compute ssh --tunnel-through-iap; A VM runs apt update; The batch job reads from Cloud Storage.

### Firewall rule for the web tier

_Google Cloud console: VPC network > Firewall > Create a firewall rule._

**The brief:** The web VMs in vpc-prod carry the network tag web and sit behind a global external Application Load Balancer. Create the rule that lets only the load balancer and its health checks reach them, on HTTPS, and log what it allows. Admins use IAP, which has its own rule.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Name and network | Name | allow-lb-https-web | Lowercase letters, numbers and hyphens, starting with a letter, and unique in the project. Name it for what it allows. |
| Name and network | Logs | On | Firewall Rules Logging records each connection the rule allows. It costs a little, and answers "what reached this VM?". |
| Name and network | Network | vpc-prod |  |
| Name and network | Priority | 1000 | The lowest number wins. 1000 is the usual value for allow rules; keep low numbers free for urgent denies. |
| Targets and sources | Direction of traffic | Ingress |  |
| Targets and sources | Action on match | Allow |  |
| Targets and sources | Targets | Specified target tags | Which VMs the rule applies to. All instances means every VM in the network, databases included. |
| Targets and sources | Target tags | web |  |
| Targets and sources | Source IPv4 ranges | 35.191.0.0/16, 130.211.0.0/22 | A global external Application Load Balancer reaches its backends, and health-checks them, from 35.191.0.0/16 and 130.211.0.0/22. Nothing else needs in. |
| Protocols and ports | Protocols and ports | Specified protocols and ports |  |
| Protocols and ports | TCP ports | 443 |  |
| Protocols and ports | Enforcement | Enabled |  |

The tests after you create it: A scanner on the internet tries the web VMs on 443 and 22; The load balancer's health checks run; Someone probes a database VM in the same network; Security asks what this rule let in yesterday.

### Private endpoint for Google APIs

_Google Cloud console: Network services > Private Service Connect > Connected endpoints > Connect endpoint._

**The brief:** The batch VMs in snet-batch (vpc-prod) have no external IP addresses and upload to Cloud Storage. The security team wants that traffic sent to an internal address in vpc-prod, so their egress firewall rules can allow one address instead of Google's public ranges. Create a Private Service Connect endpoint for Google APIs, make the usual storage.googleapis.com name use it, and make sure the VMs can reach it.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Target | Target | All Google APIs (all-apis) | VPC-SC reaches only the APIs that VPC Service Controls supports. Choose it when you use service perimeters; otherwise All Google APIs. |
| Endpoint | Endpoint name | finapis | One to 20 lowercase letters or numbers, starting with a letter. It becomes part of the DNS names, such as storage-finapis.p.googleapis.com. |
| Endpoint | Network | vpc-prod | Endpoints for Google APIs cannot be reached through VPC Network Peering: each network that needs one gets its own. |
| Endpoint | IP address | 10.255.255.254 (outside every subnet range) | The endpoint uses a reserved global internal IP address, which must not be in any subnet range of the network. |
| DNS and access | Private Google Access on snet-batch | Ticked: Turn on Private Google Access on snet-batch | VMs without external IP addresses can use an endpoint for Google APIs only from a subnet with Private Google Access on. |
| DNS and access | How apps find the endpoint | Create a private Cloud DNS zone for googleapis.com that sends the usual names to the endpoint | Creating the endpoint adds names such as storage-finapis.p.googleapis.com, but storage.googleapis.com still resolves to public addresses until a private zone says otherwise. |

The tests after you create it: The nightly batch uploads to Cloud Storage; The security team adds egress rules: tcp:443 to the endpoint only, everything else denied; A new VM without an external IP joins snet-batch.

Other ways to do it: **Connectivity Tests**, Traces a path between two endpoints through firewall rules and routes. **VPC Flow Logs**, Record a sample of the traffic to and from each VM. **Firewall Insights**, Shows rules that are never hit, and rules hidden behind others. **Shared VPC**, One host project owns the network; service projects use its subnets.

## Compute

Create Compute Engine VMs that are right-sized, off the internet and encrypted, with their own service account, and patched on a schedule. Back them up where no attacker can delete the backups, and make sure the right person hears when one struggles.

### Compute Engine VM

_Google Cloud console: Compute Engine > VM instances > Create an instance._

**The brief:** Create the Finance batch server in London on Ubuntu 24.04 LTS: 4 vCPUs and 16 GB is plenty. No external IP, Shielded VM with Secure Boot on, SSH through OS Login with project-wide keys blocked, and its own service account with only the roles it needs, not the Compute Engine default one. Snapshot the disk daily and keep 14 days, turn on deletion protection, and label it for Finance.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Machine configuration | Name | vm-finance-batch-01 | Lowercase letters, numbers and hyphens, up to 63 characters, starting with a letter. |
| Machine configuration | Region | London |  |
| Machine configuration | Machine type | n2-standard-4: 4 vCPU, 16 GB | Start with what the job needs. Compute Engine's rightsizing recommendations will tell you if it is too big. |
| OS and storage | Boot disk image | Ubuntu 24.04 LTS | Ubuntu 18.04 left standard support in 2023. An image without security updates is a liability from day one. |
| Networking | External IPv4 address | None | Without an external IP, nothing on the internet can start a connection to the VM. Admins use IAP; updates go out through Cloud NAT. |
| Security | Shielded VM | Ticked: Turn on Secure Boot (vTPM and integrity monitoring are already on) | vTPM and integrity monitoring are on by default. Secure Boot is off by default, because some custom kernels and drivers are not signed. |
| Security | Identity and API access | sa-finance-batch: its own service account, with only its roles | The default service account is shared by every VM in the project, and in organisations created before May 2024 it usually has the Editor role. Give each workload its own service account. |
| Security | OS Login | Ticked: Metadata enable-oslogin = TRUE: SSH access comes from IAM roles | With OS Login, access ends when the person loses the IAM role. Keys pasted into metadata stay until someone deletes them. |
| Security | SSH keys | Ticked: Block project-wide SSH keys |  |
| Data protection | Backups | Snapshot schedule: daily, keep 14 days | A snapshot schedule is a resource policy attached to the disk. Snapshots are incremental, so daily ones cost little. |
| Data protection | Deletion protection | Ticked: Enable deletion protection |  |
| Data protection | Labels | env: prod; owner: finance; costcentre: FIN01 |  |

The tests after you create it: An internet scan looks for open SSH; An attacker runs code on the VM; An engineer with SSH access leaves; The disk is corrupted.

### Alerting policy: VM CPU

_Google Cloud console: Monitoring > Alerting > Create policy._

**The brief:** Page the on-call engineer when vm-batch-01 runs hot: CPU above 85%, averaged over 15 minutes, and email the platform team too. Short spikes from the nightly export must not page anyone. Give the person paged something to go on.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Select a metric | Filter | instance_name = vm-batch-01 | Without a filter, every VM in the project is watched by the same rule. |
| Select a metric | Rolling window | 15 min | The window the function is worked out over. Longer windows ignore short spikes. |
| Select a metric | Rolling window function | mean |  |
| Configure trigger | Threshold position | Above threshold |  |
| Configure trigger | Threshold value (%) | 85 |  |
| Notifications and name | Notification channels | Email: platform-team@contoso.co.uk, and PagerDuty: platform on-call | Without a channel, the incident opens in the console and nobody is told. |
| Notifications and name | Policy severity level | Error |  |
| Notifications and name | Documentation | Runbook rb-cpu-batch: check the export queue first, then the VM's serial output. | Sent with the notification. The person paged at 2am reads it first. |
| Notifications and name | Alert policy name | vm-batch-01 CPU above 85% |  |

The tests after you create it: Month end: CPU sits at 92% for 40 minutes; The nightly export pushes CPU to 99% for 3 minutes; At 02:00 a stuck job holds CPU at 100% for an hour; The load passes and CPU drops to 30%.

### Backup vault and plan for the batch VM

_Google Cloud console: Backup and DR > Backup vaults > Create backup vault, then Backup plans > Create backup plan._

**The brief:** Protect vm-batch-01 in London with Backup and DR Service: a daily backup kept 30 days and a monthly one kept a year. Backups must survive an attacker who gets Owner on the project, so nobody can delete a backup in its first 30 days, and nobody can weaken that rule later. Only workloads in your own organisation may use the vault.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Backup vault | Choose where to store your data | europe-west2 (London) | Backup data is kept in this location. A Compute Engine VM can only be backed up to a vault in its own region. |
| Backup vault | Prevent backup deletion: minimum enforced retention (days) | 30 | Until a backup is this old, nobody can change or delete it, Owner included. Every backup rule must keep backups at least this long. |
| Backup vault | Lock | Ticked: Lock the enforced retention, effective today | Once locked, the minimum cannot be reduced or removed. Unlocked, someone with the right role can lower it for backups taken from then on. |
| Backup vault | Define access to your backup vault | Restrict access to current organisation | Which workloads may store their backups in the vault. If you choose nothing, the vault is restricted to the current organisation. |
| Backup plan | Daily rule: delete backups after (days) | 30 |  |
| Backup plan | Monthly rule | Ticked: Add a monthly rule: the last day of the month |  |
| Backup plan | Monthly rule: delete backups after (days) | 365 |  |

The tests after you create it: The first backup of vm-batch-01 runs; An attacker with Owner on the project tries to delete every backup; A project in another organisation is pointed at the vault; Audit asks for vm-batch-01 as it was eight months ago.

### Patch deployment for the batch VMs

_Google Cloud console: Compute Engine > VM Manager > Patch > New patch deployment._

**The brief:** Patch the Linux batch VMs labelled patchgroup = finance-wed every Wednesday at 02:00, with security updates only, restarting if an update needs it. Roll out one zone at a time with no more than 10% of a zone's VMs disrupted at once, so a bad update stops before it reaches every zone. VM Manager needs the OS Config agent, which only acts when the enable-osconfig metadata is TRUE.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Before you start | Project metadata | Ticked: Set enable-osconfig = TRUE in the project metadata | The OS Config agent comes with most Google images, but it only acts on patch jobs when this metadata is TRUE. |
| Target VMs | Target VMs | Instances with the label patchgroup = finance-wed |  |
| Patch config | Yum | Security updates only (yum update-minimal --security) | Minimal security updates fix vulnerabilities with the smallest change to the packages. |
| Patch config | Reboot options | Default (reboot if required) |  |
| Scheduling | Schedule | Recurring: weekly, Wednesday 02:00 |  |
| Rollout options | Rollout options | Patch one zone at a time | One zone at a time: if failures pass the disruption budget in a zone, the job stops there, before the other zones. |
| Rollout options | Disruption budget | 10% | The most VMs in a zone that can be patching, or have failed, at the same time. |

The tests after you create it: A critical OpenSSL fix is published on Tuesday; An update breaks the batch app on the first VMs patched; The web VMs, which have no patch label, are busy at 02:00 on Wednesday; Tonight's update replaces the kernel.

Other ways to do it: **VM Manager**, Patch jobs, inventory and OS policies for Compute Engine. **Backup and DR Service**, Backs up VMs on a schedule and keeps copies for a set time. **OS Login**, Ties SSH access to IAM roles and the person's own account. **Ops Agent**, Sends logs and metrics from VMs to Cloud Logging and Cloud Monitoring.

## Secrets

Keep passwords and keys out of code. Store an app's database password in Secret Manager, decide who can read it and how it rotates, and encrypt data with a Cloud KMS key Finance controls.

### Secret Manager secret

_Google Cloud console: Security > Secret Manager > Create secret._

**The brief:** Store the Finance app's database password in Secret Manager. Copies stay in London. Only the app's service account can read it, and the platform team manages it. Send a rotation reminder every 90 days to the Pub/Sub topic fin-secret-rotate, disable old versions instead of destroying them until the new password is proven, log every read, and label it for Finance.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Secret details | Name | fin-db-password | Letters, numbers, hyphens and underscores. Name it for what it holds and who owns it. |
| Replication policy | Replication policy | User-managed: London (europe-west2) only | Automatic replication stores copies in regions Google chooses. User-managed replication keeps them in the locations you list. |
| Rotation | Rotation period | Ticked: Every 90 days, notify the Pub/Sub topic fin-secret-rotate | Secret Manager does not change the password itself. On schedule it sends a SECRET_ROTATE message to Pub/Sub, and your function adds the new version. |
| Rotation | Old versions | Disable the previous version; destroy it once the new one is proven | A disabled version can be enabled again in seconds. A destroyed version is gone for good. |
| Permissions | Who has access | sa-finance-app: Secret Manager Secret Accessor on this secret; Platform-Admins: Secret Manager Admin | Secret Accessor reads the value: grant it on the one secret, not the project. Owner and Editor include reading every secret. |
| Audit logs | Data Access audit logs | Ticked: Secret Manager API: Data Read | Admin Activity logs are always on. Data Access logs, which record reads, are off by default. |
| Secret details | Labels | env: prod; owner: finance; costcentre: FIN01 |  |

The tests after you create it: The app starts and reads the password; A developer runs gcloud secrets versions access latest; 90 days pass; The new password breaks the app.

### Customer-managed key for a bucket

_Google Cloud console: Security > Key Management > Create key ring, then Create key._

**The brief:** Audit wants contoso-fin-archive-prod, a bucket in London, encrypted with a key Finance controls and rotated every 90 days. Create the key ring and key, let the bucket's Cloud Storage service agent use the key, and make it the bucket's default key.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Key ring | Key ring location | europe-west2 (London) | A Cloud Storage key must be in the same location as the bucket. Key rings cannot be moved, renamed or deleted. |
| Key ring | Key ring name | kr-fin-prod |  |
| Key | Key name | cmek-fin-archive |  |
| Key | Protection level | Software | HSM keys live in hardware security modules and cost more. Software keys suit most data. |
| Key | Purpose | Symmetric encrypt/decrypt |  |
| Key | Key rotation period | 90 days | Each rotation makes a new primary version. Objects keep the version they were written with, so old versions must stay enabled. |
| Key | Duration of "scheduled for destruction" state (days) | 30 | A destroyed version waits this long before it is gone, so a mistake can be undone. You can only set this when you create the key. |
| Permissions | Who can use the key | Cloud KMS CryptoKey Encrypter/Decrypter for the Cloud Storage service agent | Cloud Storage encrypts as its service agent, service-PROJECT_NUMBER@gs-project-accounts.iam.gserviceaccount.com. Cloud KMS Admin manages keys but cannot encrypt with them. |
| Bucket | Default key on contoso-fin-archive-prod | Ticked: Set the key as the bucket's default encryption key |  |

The tests after you create it: Finance uploads an invoice; 90 days pass; Someone destroys the key's primary version by mistake; An admin tries to delete the key ring to tidy up.

Other ways to do it: **Attached service accounts**, Let workloads call Google APIs with no key file. **Secrets in Cloud Run**, Expose a secret version to a service as a file or an environment variable. **Rotation schedules**, Send a SECRET_ROTATE message to Pub/Sub; your function changes the password and adds a version. **Secret scanning**, GitHub and other code hosts can block pushes that contain keys.

## Identity & PIM

Cloud Identity is the front door to Google Cloud. Create a new starter in the Google Admin console, close every door when someone leaves, give workloads service accounts, make admin roles something people request through Privileged Access Manager, and enforce 2-Step Verification, with security keys for admins.

### New starter

_Google Admin console: Directory > Users > Add new user._

**The brief:** Priya Shah joins Finance on Monday as a Finance Analyst. Everyone signs in to Google Cloud with a Cloud Identity account on contoso.co.uk. Create her account so she can read the Finance archive bucket and nothing else, has no admin rights, and uses 2-Step Verification from her first week.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| User information | Primary email | priya.shah@contoso.co.uk | Her Google account, and her name in every IAM policy. Get it right first time. |
| User information | First and last name | Priya Shah |  |
| User information | Password | Automatically generate a password, and ask for a change at the next sign-in |  |
| Organisational unit | Organisational unit | /Finance | Settings such as 2-Step Verification enforcement and how long a session lasts are applied by organisational unit. |
| Security | 2-Step Verification for /Finance | Enforced, with a new-user enrolment period of one week | Enforcement makes it compulsory. The enrolment period lets a new starter sign in with just her password for a short time while she enrols. |
| Security | Methods | Only security key, after the enrolment week | Codes by text message or voice call can be phished or intercepted. A security key cannot be phished. |
| Groups and access | Groups (copied from the last analyst) | finance-team@contoso.co.uk; gcp-finance-readers@contoso.co.uk (Storage Object Viewer on the archive bucket) | Copying another user copies their mistakes. Give the groups for the role. |
| Groups and access | Google Cloud IAM | Nothing for her directly: the group already has the role | Grant roles to groups, never to people. When she changes team, one group change moves her access. |
| Groups and access | Admin roles | None |  |

The tests after you create it: Priya signs in on Monday; A phishing email steals her password in week 2; She opens the Google Cloud console.

### Leaver

_Google Admin console and Google Cloud console: Directory > Users > Sam Reid  |  IAM & Admin > IAM._

**The brief:** Sam Reid, a cloud engineer with admin access to the production projects, leaves today on bad terms. Close every way back in within the hour, keep anything his manager still needs, and record what you did.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Account | Account status | Suspended | Suspending blocks sign-in and keeps his data. It also resets his sign-in cookies, which signs him out of browsers and phones. |
| Account | Password | Ticked: Reset his password | Changing the password also revokes OAuth tokens used by some Google products, and matters if someone restores the account by mistake. |
| Sign-in and apps | Connected apps and keys | Ticked: Revoke his OAuth tokens, including Google Cloud SDK, plus his app passwords and security keys | gcloud on his laptop holds a refresh token, and each access token it gets lasts up to an hour. Google's own leaver checklist revokes tokens rather than relying on suspension alone. |
| Google Cloud access | IAM | Remove him from gcp-platform-admins@, and remove every role granted to him directly (Policy Analyzer finds them) | A suspended account still sits in IAM policies. Restore it by mistake and every role comes back with it. |
| Google Cloud access | Privileged Access Manager | Ticked: Remove him from the requester and approver groups, and revoke any grant of his that is still active |  |
| Google Cloud access | Keys and secrets he knew | Ticked: Delete any service account keys he created, and rotate the secrets he could read | A service account key does not care that its creator left: it works until it is deleted. |
| Google Cloud access | Server access | OS Login is enforced, so SSH ends with his account; his old key removed from project metadata | With OS Login, SSH follows his Google account and IAM roles. A key in project metadata keeps working without either. |
| Data and records | The account itself | Keep it suspended until his manager confirms nothing else is needed, then delete it | Data owned only by a deleted user goes with the account. A deleted user can be restored for 20 days, then it is gone. |
| Data and records | Record | Ticked: Record each step, with times, in the leaver ticket |  |

The tests after you create it: An hour later Sam opens the Google Cloud app on his phone; gcloud on his own laptop is still signed in; Sam tries the service account key he saved; Next month someone restores his account by mistake.

### PAM entitlement

_Google Cloud console: IAM & Admin > Privileged Access Manager > Entitlements > Create._

**The brief:** The platform engineers hold Owner on the production project fin-archive-prod-uk all the time. Replace it with a Privileged Access Manager entitlement: nobody holds production admin until they ask, with a reason; a team lead approves; the grant ends on its own; and the security team hears about every one. Grant only the roles needed to fix the finance servers.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Entitlement details | Standing access today | Remove the permanent bindings once a test grant works | An entitlement changes nothing while the standing role is still there. |
| Entitlement details | Create the entitlement on | The project fin-archive-prod-uk | A grant gives its roles on the resource the entitlement belongs to, and everything below it. The finance servers live in one project: grant there. |
| Entitlement details | Roles in each grant | Compute Instance Admin (v1) and Service Account User | Grant what the fix needs. Owner can also change IAM, so a grant could hand out more access that outlives it. |
| Entitlement details | Maximum grant duration (hours) | 2 | Requesters pick a duration up to this maximum, which can be anything from 30 minutes to 7 days. When the grant ends, Privileged Access Manager removes the roles itself. |
| Requesters | Eligible requesters | The group gcp-platform-oncall@contoso.co.uk | An entitlement takes up to 20 requesters, so use a group, kept up to date by the joiner and leaver process. |
| Requesters | Requester justification | Ticked: Require a justification with each request |  |
| Approvals | Approval | One approval required | Without approval, a request is only a log entry. With it, an approver must agree first. You cannot approve your own request, and one nobody answers expires after 24 hours. |
| Approvals | Approvers | gcp-platform-leads@contoso.co.uk: two team leads and the on-call manager |  |
| Approvals | Approver justification | Ticked: Approvers must give a reason too |  |
| Notifications | Additional notifications | Ticked: Email security-team@contoso.co.uk when a grant is activated | Requesters and approvers get emails already. Add the security team, so an elevation at 03:00 gets a second look. |

The tests after you create it: At 02:00 a finance VM needs a restart; An engineer's Google session is phished; During a grant, someone tries to add a permanent Owner; The auditor asks who had access during the outage.

### Service account

_Google Cloud console: IAM & Admin > Service accounts > Create service account._

**The brief:** Create the identity for Finance's nightly export job, which runs on Cloud Run and writes files to the bucket fin-exports. A GitHub Actions workflow deploys it. Use a dedicated service account with a clear ID and a description, only the role it needs on that bucket, no service account keys (the workflow uses Workload Identity Federation), and only the platform team allowed to act as it.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Service account details | Service account ID | sa-finance-export | 6 to 30 characters: lowercase letters, numbers and hyphens, starting with a letter. The ID is permanent and becomes the email address. |
| Service account details | Description | Ticked: Owner, purpose and change ticket in the description |  |
| Grant this service account access | Role | Storage Object Creator on the bucket fin-exports | Grant the narrowest role at the smallest scope. Object Creator can add new files but cannot read, overwrite or delete them. |
| Grant users access to this service account | Who can act as it | Platform-Admins: Service Account User | Service Account User lets someone run things as the account; Token Creator lets them mint its tokens. Either is as powerful as the account itself. |
| Keys | How the deploy workflow signs in | No keys: Workload Identity Federation for the GitHub repository | A key is a password that never expires and can be copied anywhere. Federation swaps GitHub's own short-lived token for a Google one, so there is nothing to leak. |
| Keys | Guardrail | Ticked: Organisation policy constraints/iam.disableServiceAccountKeyCreation enforced | Enforced by default in organisations created from 3 May 2024. Older organisations should switch it on. |

The tests after you create it: The GitHub workflow deploys a new version; The repository is made public by mistake; A developer runs a job as the service account; The export job runs at 02:00.

### 2-Step Verification enforcement

_Google Admin console: Security > Authentication > 2-step verification._

**The brief:** The enrolment report shows every user in contoso.co.uk has turned on 2-Step Verification. Enforce it for everyone, give new starters a week to enrol, and stop codes by text or phone call. For the gcp-admins group, which holds the super admins and Organisation Administrators, allow security keys only, with no trusted devices. The break-glass super admin already has two keys, kept in separate safes.

| Page | Setting | Set it to | Why |
|---|---|---|---|
| Top-level organisational unit | Allow users to turn on 2-Step Verification | Ticked: Allow users to turn on 2-Step Verification | Lets users enrol before enforcement starts. |
| Top-level organisational unit | Enforcement | On | Enforce only once everyone has enrolled: anyone who has not is locked out at their next sign-in. |
| Top-level organisational unit | New user enrollment period | 1 week | Gives new starters time to enrol. During the period they can sign in with just a password. |
| Top-level organisational unit | Frequency | Ticked: Allow user to trust the device | A trusted device skips the second step until its cookies are cleared or the device is revoked. Fine for most staff. |
| Top-level organisational unit | Methods | Any except verification codes via text, phone call | Codes by text or call can be intercepted, or stolen with a SIM swap. |
| Group: gcp-admins | gcp-admins: Methods | Only security key | Group settings override organisational units. A security key only answers the real Google sign-in page, so a phishing page gets nothing. Users in this mode cannot make their own backup codes: an admin must. |
| Group: gcp-admins | gcp-admins: Frequency | Not ticked: Allow user to trust the device | For admins, every sign-in should need the key. |

The tests after you create it: An admin types their password and a code into a fake Google sign-in page; A new starter signs in on their first day; An attacker takes over a finance user's phone number; An admin's laptop is stolen, and the password is on a sticky note.

Other ways to do it: **Bulk upload in the Admin console**, Add or update many users from a CSV file. **Admin SDK Directory API**, Create, suspend and update users and groups from scripts. **IAM Recommender**, Suggests removing roles that have not been used for 90 days. **Cloud Audit Logs**, Admin Activity logs record every IAM change, and are always on.

