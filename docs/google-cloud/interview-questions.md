# 8/24 Elite Cloud Admin Lab: Google Cloud interview questions

Names follow the UK version of the lab (London, europe-west2, contoso.co.uk). Switch the lab to the US for us-east1 names.

Model answers to adapt with your own examples. Say what you did, why, and how you checked it. [Back to the Google Cloud track](README.md).

## Foundations

**Explain the Google Cloud resource hierarchy.**

At the top is the organisation, tied to your Cloud Identity or Google Workspace domain. Folders group projects, for example by environment or team, and can nest. Projects are the boundary for billing, APIs, quotas and IAM, and hold the resources. IAM bindings and organisation policies are inherited downwards, so you set guardrails on the organisation and folders and grant access as low as you can.

**What is the shared responsibility model?**

The provider secures the cloud itself: buildings, hardware, the hypervisor and the inside of its managed services. You secure what you put in it: identities, access, data, configuration, network rules and, for servers, the operating system. The more managed the service, the more the provider does, but identity and data are always yours.

**Regions and availability zones: when do you need each?**

Zones are separate failure domains in one region, so regional resources and VMs spread across zones survive a zone failure. Dual-region and multi-region buckets protect against losing a region, but recent writes may not have reached the second region yet, and data residency rules may rule them out.

## Identity

**How would you set up a new starter so they have the right access on day one?**

Create the user in the Google Admin console with their work email, in the right organisational unit, with a generated password they change at first sign-in. Make sure 2-Step Verification is enforced for that unit, ideally with security keys. Add them to the Google groups for their role, which already hold the IAM roles, rather than granting roles to them directly, and give no admin roles.

**An administrator leaves on bad terms. What do you do?**

Within the hour: suspend the account, which also resets sign-in cookies, reset the password and revoke OAuth tokens, including Google Cloud SDK, app passwords and security keys. Remove them from groups and find any roles granted directly with Cloud Asset Inventory or Policy Analyzer. Revoke any active Privileged Access Manager grant, delete service account keys they created, rotate secrets they knew, and record every step.

**What is a service account, and how should workloads use one?**

An identity for workloads rather than people. Attach a service account to the VM, Cloud Run service or function, and Google provides short-lived credentials, so no key is needed. Give each workload its own service account with narrow roles, never the default one with Editor. For pipelines outside Google Cloud, use Workload Identity Federation, and block key creation with an organisation policy.

**What are break-glass accounts, and how do you look after them?**

Super admin accounts in Cloud Identity can fix almost anything, so keep two or three, with security keys, used only for emergencies and recovery, never for daily work. Give admins separate, less powerful accounts for their normal jobs, alert on super admin sign-ins, and keep the recovery details up to date.

**How do you remove service account keys from CI/CD?**

Workload Identity Federation: a workload identity pool and provider for GitHub, GitLab or another OIDC issuer, mapped to the service account, so the pipeline swaps its own token for short-lived Google credentials. Then enforce iam.disableServiceAccountKeyCreation and delete the old keys.

**Service Account User versus Service Account Token Creator?**

Service Account User lets someone attach the account to resources or run jobs as it. Token Creator lets them mint its access tokens directly, which is impersonation. Both are as powerful as the account itself, so grant them narrowly.

## Access

**What is least privilege, and how do you apply it day to day?**

Give each identity only what it needs, on the smallest resource, for as long as it needs it. Day to day: bind predefined roles, not basic ones, to groups on the bucket or project, give each workload its own service account, use Privileged Access Manager for admin work, and act on IAM Recommender's suggestions to remove unused roles.

**What are Google Cloud basic roles, and why avoid them?**

Owner, Editor and Viewer are legacy roles that span almost every service. Editor can change nearly everything, and through convenience values on new buckets even project Viewers can read objects. Use predefined or custom roles at the narrowest scope, and remove convenience bindings from sensitive buckets.

## Storage

**Design secure storage for confidential contracts in Google Cloud.**

A bucket in the required location with public access prevention and uniform bucket-level access, so only IAM decides who reads. Storage Object Viewer for the Finance group on that bucket, not the project. Soft delete and versioning, a retention policy if they are records, Autoclass for cost, Data Access audit logs for reads, and VPC Service Controls if data must not leave the perimeter.

**How do you share one file with an external auditor safely?**

Never make the bucket public. Create a signed URL for that one object, valid for up to seven days, signed by a service account you control, or give the auditor's own account Storage Object Viewer on it with an IAM condition that ends on a date. Send the link separately and let it expire.

**Soft delete, versioning and immutability: what is the difference?**

Soft delete keeps deleted objects for a retention period, 7 days by default, so you can restore them. Object versioning keeps noncurrent versions when objects are overwritten or deleted. A bucket retention policy, which you can lock, stops objects being deleted or replaced until they reach the retention period. Use all three for records.

**How do you stop storage ever becoming public across the whole organisation?**

Set the storage.publicAccessPrevention organisation policy on the organisation, so no bucket in any project can be made public, and enforce uniform bucket-level access by policy too. Security Command Center shows anything already exposed.

## Privileged access

**What is Privileged Access Manager, and how would you roll it out?**

It grants IAM roles for a limited time, on request. Find who holds Owner, Editor and admin roles; create entitlements on the lowest resource that works, with narrow roles, a short maximum duration, requester groups and justification; add approval by team leads for production; test a grant; then remove the standing bindings. Grants end on their own, and Cloud Audit Logs keep the record.

**An engineer needs admin rights at 02:00 for an outage. Walk me through it.**

They request a grant against the break-fix entitlement in Privileged Access Manager, for two hours, with the incident number as the justification. A team lead approves it. The roles arrive, they fix the outage, the grant ends on its own, and Cloud Audit Logs show who asked, who approved and what was done.

## Governance

**How do you keep data in Google Cloud in one country?**

Set the resource locations organisation policy (gcp.resourceLocations) on the organisation or a folder, with a value group such as in:europe-west2-locations, so buckets, disks and other location-bound resources can only be created there. Prefer regional buckets to multi-region ones, check each product's data residency, and use Assured Workloads where the rules demand more.

**How do you keep cloud costs under control as an admin?**

Label everything with an owner and cost centre, and require it in the project template. Set budgets with alerts on each project, review the billing reports weekly for spikes, act on the recommendations for idle or oversized resources, use Autoclass and lifecycle rules for storage, and switch off or schedule what is not production.

## Operations

**Someone deleted a production resource. How do you find out who, and recover?**

Admin Activity audit logs, which are always on, show the delete and the principal: search Logs Explorer for the method name. Recover from soft delete for objects, snapshots for disks, or restore the project within 30 days if the whole project went. Then add a lien or deletion protection, and review who holds the role.

**How do you make sure you run a command in the right place?**

Check before acting: gcloud config list. Use a named configuration per environment (gcloud config configurations), put --project in the command itself for production, and protect production with liens, deletion protection and deny policies in case you still get it wrong.

## Scenario

**You are moving from support into infrastructure. What would you do in your first 30 days on a new cloud estate?**

Learn the hierarchy, naming and tagging standards. Get read-only access everywhere and map what exists. Review privileged access, public storage, MFA coverage, budgets and the expiry dates of certificates and secrets. Read the runbooks and shadow changes. Then automate one small, repeated task and write down everything you find.

**A bucket should be readable by one team only, but every project Viewer can read it. Why?**

New buckets give project Viewers read access through convenience bindings: projectViewer with the legacy bucket and object reader roles. Remove the projectViewer legacyObjectReader binding from the bucket and grant the team Storage Object Viewer on that bucket only.

## Expert

**How would you design a Google Cloud organisation for twenty application teams?**

Folders for common services, production and non-production, with a folder per team where it helps. Organisation policies at the top: resource locations, no service account keys, no external IPs, public access prevention. Projects created by automation with labels, budgets, a Shared VPC from a host project and groups for access. Aggregated log sinks to a logging project, Privileged Access Manager for admin, everything in Terraform.

**How do you roll out an organisation policy without breaking things?**

Find what already breaks the rule with Cloud Asset Inventory, and fix or exempt it. Try the policy on a test folder first, or in dry-run mode where the constraint supports it, then apply it at the organisation. Override it at folder or project level only for real exceptions, and keep policies in Terraform so every change is reviewed.

**How do you prove to an auditor who had admin access last quarter?**

Show the Privileged Access Manager entitlements (who may ask, the approvers, the maximum durations), the grant history in Cloud Audit Logs with justifications and approvals, and today's IAM policies from Cloud Asset Inventory showing no standing Owner. Keep the logs in a logging project with a locked retention policy, so nobody can change them.

## Organisation

**How would you structure a Google Cloud organisation for a new company?**

Folders for environments or business units (Production, Non-production, Shared), a project per workload and environment, organisation policies at the top for locations, no service account keys and no external IPs, Cloud Identity groups for IAM, a billing account with budgets, and log sinks to a central logging project.

## Networking

**How do admins SSH into VMs that have no external IP?**

Identity-Aware Proxy TCP forwarding: a firewall rule allows tcp:22 from 35.235.240.0/20, admins get IAP-secured Tunnel User, and OS Login ties SSH to their IAM roles. gcloud compute ssh --tunnel-through-iap does the rest.

**Automatic or custom mode VPC?**

Custom mode for anything real: you choose every subnet and range, so nothing clashes with the office, other VPCs or partners. Automatic mode creates a subnet in every region from 10.128.0.0/9, which overlaps between automatic networks.

**What are Cloud NAT and Private Google Access for?**

Both serve VMs without external IPs. Cloud NAT lets them start connections to the internet, for updates. Private Google Access lets them reach Google APIs such as Cloud Storage. Private Google Access is set per subnet; Cloud NAT sits on a Cloud Router in each region.

## Compute

**Why not use the Compute Engine default service account?**

It is shared by every VM in the project, and in organisations created before May 2024 it usually has the Editor role. With the cloud-platform scope, any code on any VM could use that. Each workload should run as its own service account with only its roles.

## Secrets

**How does rotation work in Secret Manager?**

A rotation schedule only sends a SECRET_ROTATE message to the secret's Pub/Sub topics. A subscriber, such as a Cloud Run function, creates the new password, adds a new version and updates the system that uses it. Keep the previous version enabled until the new one is proven, then disable it, and destroy it later.

**How do you restrict who can read a secret?**

Grant Secret Manager Secret Accessor on the individual secret to the workload's service account, not on the project. Remember that Owner on the project can read every secret too (Editor and Viewer cannot). Turn on Data Access audit logs, off by default, to see reads.

## Troubleshooting

**Someone gets 403 opening files in a bucket they can see in the console. How do you work the ticket?**

I read the error and the Data Access log: the message names the missing permission, such as storage.objects.get. Policy Troubleshooter tells me which binding would grant it. Usually the group has a project role that does not include object reads, so I grant Storage Object Viewer on the bucket to the group. If VPC Service Controls or a deny policy is involved, the log says so.

**A VM with no external IP cannot reach the internet. Walk me through it.**

Without an external IP the only way out is Cloud NAT, so I check that a NAT gateway exists for the region and that it serves the VM's subnet. Then egress firewall rules, including any deny at a higher priority, and that the default route is still there. Connectivity Tests checks the path. Private Google Access only covers Google APIs.

**A change fails with FAILED_PRECONDITION and a constraint name. What do you do?**

It is an organisation policy, whatever role the person has. I read the constraint, check the effective policy with gcloud org-policies describe --effective, and change the request to comply. If there is a real need, I ask for an exception at the lowest folder or project, with an end date.

