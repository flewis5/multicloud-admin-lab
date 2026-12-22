# 8/24 Elite Cloud Admin Lab: the Google Cloud handbook

Checked against the Google Cloud documentation on 22 December 2026. Set for the United Kingdom.

## Consoles and addresses

Where each job is done. Bookmark them in a folder for your admin account only.

| Console | Address | What you do there |
| --- | --- | --- |
| Google Cloud console | https://console.cloud.google.com | Projects, IAM, Compute Engine, VPC networks, Cloud Storage, Logging and billing. |
| Google Admin console | https://admin.google.com | Users, groups, 2-Step Verification and security settings for Cloud Identity or Google Workspace. |
| Cloud Shell | https://shell.cloud.google.com | A terminal in the browser with gcloud installed and signed in. |
| Policy Troubleshooter | In the console: IAM > Policy Troubleshooter | Why someone can or cannot do something, and which binding decides it. |
| Security Command Center | In the console: search for Security Command Center | Misconfigurations, vulnerabilities and threats across the organisation. |
| Google Cloud status | https://status.cloud.google.com | The public page for wide outages. Personalized Service Health in the console covers your own projects. |
| Pricing calculator | https://cloud.google.com/products/calculator | Estimate a monthly cost before you build. |
| Documentation | https://cloud.google.com/docs | Official guides, quotas and the gcloud reference. |

## Command line cheat sheet

gcloud commands for the jobs that come up every week. Add --format to shape the output.

| Job | Command |
| --- | --- |
| Sign in | gcloud auth login |
| Sign in for code and tools on your own machine | gcloud auth application-default login |
| See your current account and project | gcloud config list |
| Switch project | gcloud config set project fin-archive-prod |
| Create a project in a folder | gcloud projects create fin-archive-prod --folder=<folder-id> --labels=env=prod,owner=finance |
| Turn on an API | gcloud services enable compute.googleapis.com |
| Give a group a role on a project | gcloud projects add-iam-policy-binding fin-archive-prod --member=group:finance-analysts@contoso.co.uk --role=roles/viewer |
| See who has which role | gcloud projects get-iam-policy fin-archive-prod --flatten="bindings[].members" --format="table(bindings.role, bindings.members)" |
| Create a locked-down bucket | gcloud storage buckets create gs://contoso-fin-archive-prod --location=europe-west2 --uniform-bucket-level-access --public-access-prevention |
| List and copy files | gcloud storage ls gs://contoso-fin-archive-prod/ && gcloud storage cp report.pdf gs://contoso-fin-archive-prod/ |
| Create a custom network and subnet | gcloud compute networks create vpc-prod --subnet-mode=custom && gcloud compute networks subnets create snet-web --network=vpc-prod --region=europe-west2 --range=10.10.1.0/24 --enable-private-ip-google-access |
| Allow SSH only through IAP | gcloud compute firewall-rules create allow-iap-ssh --network=vpc-prod --direction=INGRESS --allow=tcp:22 --source-ranges=35.235.240.0/20 --target-tags=web |
| Create a VM with no external IP | gcloud compute instances create vm-web-01 --zone=europe-west2-a --machine-type=e2-small --subnet=snet-web --no-address --shielded-secure-boot --tags=web --service-account=sa-web@fin-archive-prod.iam.gserviceaccount.com --scopes=cloud-platform |
| SSH through IAP | gcloud compute ssh vm-web-01 --zone=europe-west2-a --tunnel-through-iap |
| Read the Admin Activity audit log | gcloud logging read 'logName:"cloudaudit.googleapis.com%2Factivity"' --freshness=7d --limit=20 |
| Find resources by label across the organisation | gcloud asset search-all-resources --scope=organizations/<org-id> --query="labels.env:prod" |
| See the organisation policy that applies | gcloud org-policies describe iam.disableServiceAccountKeyCreation --project=fin-archive-prod --effective |

## The hierarchy: where things live and where rules attach

Allow policies and organisation policies set at one level flow down to everything under it.

| Level | What it is | What attaches here |
| --- | --- | --- |
| Organisation | The root, tied to your Cloud Identity or Google Workspace domain. | Organisation policies and IAM that apply everywhere. |
| Folders | Groups of projects, such as departments or environments. Up to 10 levels deep. | IAM allow and deny policies, and organisation policies. |
| Project | The unit for APIs, quotas and billing. The project ID can never change. | IAM, enabled APIs, quotas, labels and liens. |
| Resource | A VM, a bucket, a VPC network. | IAM on many resource types, labels and tags. |
| Data | Objects in buckets, secret versions. | Data roles such as Storage Object Viewer. |
| Billing account | Pays for projects. It sits beside the folder tree, not inside it. | Billing roles and budgets. |
| Tags | Keys and values defined at the organisation or project and attached to resources. | Conditional IAM and organisation policies can target them. Labels cannot. |

## Which role for which job

The smallest predefined role that does each job. Grant to groups, on the lowest resource that works.

| Job | Predefined role | Watch out for |
| --- | --- | --- |
| Find projects without seeing inside them | Browser (roles/browser) |  |
| Read everything in a project | Viewer (roles/viewer) | A basic role and very wide. Prefer predefined roles in production. |
| Run VMs | Compute Instance Admin (v1) (roles/compute.instanceAdmin.v1) | Also needs Service Account User if the VMs run as a service account. |
| Manage networks | Compute Network Admin (roles/compute.networkAdmin) | Does not include firewall rules. |
| Manage firewall rules | Compute Security Admin (roles/compute.securityAdmin) |  |
| SSH or RDP through IAP | IAP-secured Tunnel User (roles/iap.tunnelResourceAccessor) | Plus Compute OS Login (roles/compute.osLogin) to sign in to Linux VMs. |
| Sudo on a Linux VM with OS Login | Compute OS Admin Login (roles/compute.osAdminLogin) |  |
| Read files in a bucket | Storage Object Viewer (roles/storage.objectViewer) | Grant it on the bucket, not the project. |
| Add files to a bucket | Storage Object Creator (roles/storage.objectCreator) | Cannot read or overwrite. Storage Object User can read, write and delete. |
| Manage buckets and who can use them | Storage Admin (roles/storage.admin) |  |
| Read one secret | Secret Manager Secret Accessor (roles/secretmanager.secretAccessor) | Grant it on the one secret. |
| Run something as a service account | Service Account User (roles/iam.serviceAccountUser) | Powerful: grant it on the one service account, not the project. |
| Review IAM and security settings | Security Reviewer (roles/iam.securityReviewer) | Read-only, everywhere you grant it. |
| Manage organisation policies | Organization Policy Administrator (roles/orgpolicy.policyAdmin) | Granted at the organisation. |
| Read logs | Logs Viewer (roles/logging.viewer) | Private Logs Viewer adds the Data Access audit logs. |

## Network numbers to know

The addresses, ranges and defaults that explain most network surprises.

| What | Value | Why it matters |
| --- | --- | --- |
| Addresses Google keeps in every subnet | 4: network, default gateway, second-to-last and broadcast | A /29, the smallest subnet, leaves 4 usable addresses. |
| IAP TCP forwarding range | 35.235.240.0/20 | Allow this source in firewall rules for SSH or RDP through IAP. |
| Health check ranges | 35.191.0.0/16 and 130.211.0.0/22 | Load balancer health checks come from here. Block them and backends look down. |
| Metadata server | 169.254.169.254 (metadata.google.internal) | A VM gets its service account token and settings here. |
| Private Google Access ranges | private.googleapis.com 199.36.153.8/30, restricted.googleapis.com 199.36.153.4/30 | Use restricted with VPC Service Controls. |
| Firewall rule priority | 0 to 65535: the lowest number wins; 1000 by default | Two implied rules sit underneath everything: deny all ingress, allow all egress. |
| The default network | Auto mode, with rules allowing SSH, RDP and ICMP from anywhere | Delete it, or stop new projects getting one with the compute.skipDefaultNetworkCreation policy. |
| VPC scope | A VPC network is global; subnets are regional | Routes and firewall rules are global too. |
| Cloud NAT | Outbound internet for VMs without external IPs | Regional, and attached to a Cloud Router. |
| Common ports | SSH 22, RDP 3389, HTTPS 443 | Never open SSH or RDP to 0.0.0.0/0: use IAP. |

## Storage options

What to pick when you create a bucket, and why.

| Option | Values | When to use |
| --- | --- | --- |
| Location type | Region, dual-region, multi-region | A region in the UK for data that must stay there; dual-region or multi-region for higher availability. |
| Storage classes | Standard, Nearline, Coldline, Archive | Minimum storage periods: Nearline 30 days, Coldline 90, Archive 365. Every class is read straight away. |
| Names | 3 to 63 characters, lowercase, unique across Google Cloud | Names are visible to others: never put secrets or customer names in them. |
| Access control | Uniform bucket-level access (IAM only) or fine-grained (IAM and ACLs) | Use uniform. Organisations can enforce it. |
| Public access prevention | Enforced or inherited | Enforced means allUsers and allAuthenticatedUsers can never be granted. |
| Soft delete | On by default for 7 days | Deleted objects can be restored within the window, and are billed while kept. |
| Object versioning | Keeps older versions when objects change or are deleted | Pair it with lifecycle rules that delete old versions. |
| Retention policy and bucket lock | Objects cannot be deleted until they reach an age; a lock makes the policy permanent | For records. A locked policy cannot be removed or shortened. |
| Signed URLs | Time-limited links, 7 days at most |  |
| Encryption | Google-managed keys by default, or customer-managed keys in Cloud KMS |  |

## Where to look: logs and tools

Evidence before guesses. These answer most questions.

| Place | What it tells you | Good to know |
| --- | --- | --- |
| Admin Activity audit logs | Who created, changed or deleted resources and IAM | Always on, free, and kept for 400 days. |
| Data Access audit logs | Who read or changed data, such as objects in a bucket | Off by default except for BigQuery. Turn on per service and watch the cost. |
| Logs Explorer | Every log, searched with the logging query language |  |
| Policy Troubleshooter | Whether a principal has a permission on a resource, and which binding grants or denies it |  |
| Policy Analyzer and the IAM recommender | Who can reach what, and roles bigger than people use |  |
| Connectivity Tests | Traces a path through firewall rules and routes without sending traffic | In Network Intelligence Center. |
| VPC Flow Logs and Firewall Rules Logging | What traffic flowed, and which rule allowed or denied it | Off by default: turn on per subnet or per rule. |
| Serial port output | The VM's boot messages | Useful when SSH will not connect. |
| Cloud Monitoring | Metrics, uptime checks and alerts |  |
| Security Command Center | Misconfigurations and threats across the organisation |  |
| Cloud Asset Inventory | Every resource and IAM policy, searchable, with recent history |  |
| Billing reports and budgets | Spend by project, service and label | Budgets alert you; they do not stop spending. |

## Error codes and messages

The ones that come up most. Search for a word from the message you were given.

| Code or message | What it means | First thing to try |
| --- | --- | --- |
| PERMISSION_DENIED (403) | The caller lacks the permission named in the message, such as storage.objects.get | Policy Troubleshooter with that permission and resource. |
| does not have storage.objects.get access | No object read role on the bucket | Grant Storage Object Viewer on the bucket. |
| SERVICE_DISABLED | The API has not been turned on in the project | gcloud services enable <api>, then wait a minute. |
| Constraint constraints/... violated | An organisation policy blocks the request | Read the constraint name. Change the request, or ask for an exception at the lowest folder or project. |
| One or more users named in the policy do not belong to a permitted customer | Domain restricted sharing blocks identities from outside your organisation | Use a group in your own domain, or ask for an exception. |
| allUsers ... not allowed since public access prevention is enforced | The bucket can never be made public | That is the safe setting. Use signed URLs or IAM instead. |
| Request is prohibited by organization's policy (vpcServiceControlsUniqueIdentifier) | VPC Service Controls blocked a call across the perimeter | Search the identifier in Logs Explorer. Add an ingress or egress rule if the call should happen. |
| QUOTA_EXCEEDED: Quota 'CPUS' exceeded | Not enough quota in that region | Request more on the Quotas page, or use another region or machine type. |
| ZONE_RESOURCE_POOL_EXHAUSTED | The zone has none of that machine type right now | Try another zone or machine type. |
| The requested bucket name is not available (409) | Bucket names are global and someone has it | Add a suffix. |
| BILLING_DISABLED | The project has no billing account linked | Link billing, or ask a Billing Account User to. |
| iam.serviceAccounts.actAs | You need Service Account User on the service account the VM will run as | Grant it on that one service account. |
| 429 RESOURCE_EXHAUSTED | Too many requests | Slow down and retry with back-off. |

## Limits worth knowing

The ones people hit. Most quotas can be raised on the Quotas page.

| What | Limit | Note |
| --- | --- | --- |
| Folder depth | 10 levels | At most 300 folders directly under one parent. |
| Folder names | 3 to 30 characters, unique among siblings |  |
| Project IDs | 6 to 30 characters, permanent | Choose carefully: the ID can never change. |
| Labels | 64 per resource | Keys and values are lowercase. |
| Bucket names | 3 to 63 characters, unique across Google Cloud |  |
| Object size | 5 TiB |  |
| Signed URLs | 7 days at most |  |
| Soft delete | 7 days by default; 7 to 90 days, or off |  |
| Admin Activity audit logs | 400 days |  |
| Custom roles | 300 per organisation and 300 per project |  |
| Service account keys | 10 per service account | Better still, none: use attached service accounts or Workload Identity Federation. |
| Projects | A quota per organisation and per user | Request more when the console warns you. |

## Troubleshooting playbooks

A first pass for the commonest symptoms. Work down the list.

| Symptom | Check in this order |
| --- | --- |
| Cannot SSH to a VM | 1. A firewall rule allowing 35.235.240.0/20 on tcp:22 to the VM's network tag? 2. IAP-secured Tunnel User and OS Login roles? 3. Connectivity Tests. 4. Serial port output for boot errors. 5. Is the guest environment running? |
| 403 from a bucket | 1. Read the permission in the error. 2. Policy Troubleshooter. 3. Bucket IAM: with uniform access there are no ACLs. 4. VPC Service Controls? 5. A deny policy on a folder? |
| SERVICE_DISABLED errors | 1. Enable the API in the project. 2. Check which project gcloud is using: gcloud config list. 3. Wait a minute and try again. |
| An organisation policy blocks a change | 1. Read the constraint in the error. 2. gcloud org-policies describe with --effective. 3. Ask for an exception at the lowest folder or project, with an end date. |
| A VM cannot reach the internet | 1. It should have no external IP. 2. Is there Cloud NAT for that region and subnet? 3. Egress firewall rules: a deny at a higher priority? 4. Is the default route to the internet gateway still there? |
| Cannot reach Google APIs privately | 1. Private Google Access on the subnet. 2. DNS for private.googleapis.com or restricted.googleapis.com. 3. A route for 199.36.153.8/30 or 199.36.153.4/30. |
| Someone cannot see a project | 1. Are they in the group? Membership changes can take a few minutes. 2. Browser or Viewer on the project or folder. 3. Have they picked the right organisation in the console? |
| Unexpected cost | 1. Billing reports by project and SKU. 2. Idle VMs, unattached disks and unused external IPs. 3. Labels to find the owner. 4. Budgets with alerts. |

## Naming and labelling standards

House rules that make an organisation readable. Agree yours and enforce what you can with organisation policies.

| Thing | Pattern | Example |
| --- | --- | --- |
| Folder | By department, then environment | Finance / Prod |
| Project ID | <dept>-<workload>-<env>, lowercase | fin-archive-prod |
| VPC network | vpc-<env> | vpc-prod |
| Subnet | snet-<purpose> | snet-web |
| Firewall rule | <allow or deny>-<what>-<from> | allow-iap-ssh |
| VM | vm-<workload>-<nn> | vm-web-01 |
| Bucket | <org>-<workload>-<env> | contoso-fin-archive-prod |
| Service account | sa-<workload> | sa-web@fin-archive-prod.iam.gserviceaccount.com |
| Group | <team>-<purpose>@ your domain | finance-analysts@contoso.co.uk |
| Labels | env, owner, costcentre, dataclass (lowercase) | env=prod, owner=finance, costcentre=fin01 |

## Changes to know

Recent changes that affect how you build. Checked on 22 December 2026.

| What | When | What to do |
| --- | --- | --- |
| 2-Step Verification required for Google Cloud | Rolled out during 2025 | People need 2SV for the console and gcloud. Service accounts are not affected. Users who sign in through another identity provider rely on that provider's MFA. |
| Container Registry shut down | No new images since 18 March 2025 | Use Artifact Registry. gcr.io addresses are now served by Artifact Registry. |
| Secure-by-default organisation policies | Organisations created on or after 3 May 2024 | New organisations block service account keys and enforce uniform bucket access, among others. Set the same on older organisations. |
| Soft delete on by default for buckets | Since 2024 | Deleted objects are kept 7 days and billed while kept. Shorten or turn it off only for scratch data. |

## Handy tricks

Small things that save time.

| Trick | How |
| --- | --- |
| Find out why access is denied | IAM > Policy Troubleshooter: enter the principal, the resource and the permission. |
| Get the command for a console form | Most create pages have an Equivalent code or Equivalent command line link at the bottom. |
| Switch between projects quickly | gcloud config configurations create prod, then gcloud config configurations activate prod. |
| Shape the output | --format="value(name)" for scripts, or --format="table(name,zone,status)" to read. |
| Filter long lists | --filter="labels.env=prod AND status=RUNNING" |
| Test a firewall change first | Connectivity Tests in Network Intelligence Center. |
| Stop a project being deleted | gcloud resource-manager liens create --project=fin-archive-prod --restrictions=resourcemanager.projects.delete --reason="Production" |
| Use Cloud Shell for one-off jobs | It is signed in already and keeps 5 GB in your home folder. |

## Glossary

The words you will hear in your first month.

| Term | Meaning |
| --- | --- |
| Organisation | The root of the hierarchy, tied to your domain. |
| Project | Where resources live, with its own APIs, quotas and billing link. |
| Principal | Who gets a role: a user, a group, a service account or a domain. |
| Allow policy | The role bindings on a resource. Often called the IAM policy. |
| Deny policy | Rules that block permissions whatever the allow policies say. |
| Basic roles | Owner, Editor and Viewer: very wide. Avoid them in production. |
| Predefined roles | Roles Google maintains for one job, such as roles/storage.objectViewer. |
| Service account | An identity for workloads. Prefer attached service accounts to key files. |
| Workload Identity Federation | Lets workloads outside Google Cloud get short-lived tokens without keys. |
| Organisation policy | A rule that limits what can be configured, whatever role someone has. |
| VPC Service Controls | A perimeter around projects that stops data leaving through Google APIs. |
| IAP | Identity-Aware Proxy: SSH, RDP and web access checked against identity, with no public IP. |
| OS Login | Ties Linux sign-in to IAM roles instead of SSH keys in metadata. |
| Shared VPC | One host project owns the network; service projects use its subnets. |
| Lien | A lock that stops a project being deleted. |
| PAM | Privileged Access Manager: roles that people request for a limited time. |

[Back to the Google Cloud track](README.md).
