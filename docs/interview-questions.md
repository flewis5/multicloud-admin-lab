# 8/24 Elite Multi-Cloud Admin Lab: interview questions

Names follow the UK version of the lab (UK South, London and eu-west-2, contoso.co.uk). Switch the lab to the US for East US, us-east1 and us-east-1 names.

Model answers to adapt with your own examples. Say what you did, why, and how you checked it.

## Foundations

### Explain the resource hierarchy in Azure, Google Cloud and AWS.

Azure: an Entra tenant with a root management group, then management groups, subscriptions, resource groups and resources. Google Cloud: an organisation, folders, projects and resources. AWS: an organisation with a management account, organisational units, member accounts and resources. Policies and access flow downwards, and subscriptions, projects and accounts are the billing and isolation boundaries.

### What is the shared responsibility model?

The provider secures the cloud itself: buildings, hardware, the hypervisor and the inside of its managed services. You secure what you put in it: identities, access, data, configuration, network rules and, for servers, the operating system. The more managed the service, the more the provider does, but identity and data are always yours.

### Regions and availability zones: when do you need each?

Zones are separate datacentres in one region, so zone-redundant services survive a datacentre failure with no data loss. A second region protects against a regional disaster, but copies are usually asynchronous, failover takes planning, and data residency rules may limit which regions you can use.

## Identity

### How would you set up a new starter so they have the right cloud access on day one?

Create them from HR data or a standard process with department, manager and usage location set. Add them to role-based groups for licences, their team and cloud access. Keep them in the MFA policy and give them a Temporary Access Pass for the first sign-in. Let SCIM provision them into AWS and Google Cloud, give no admin roles, and check with them on day one.

### An administrator leaves on bad terms. What do you do?

Disable the account and revoke sessions in Entra. Remove privileged roles and group memberships. Confirm SCIM has disabled them in AWS and Google Cloud, and end any AWS role session they already have with the prepared deny policy and by deleting their Identity Center session. Rotate keys and passwords they knew, check the audit logs for recent changes, keep the mailbox and files for the manager, and record every step with times.

### Managed identity, service account, IAM role: what are they and why use them?

They are identities for workloads rather than people: a managed identity in Azure, a service account in Google Cloud and an IAM role in AWS. Attached to a server, function or container, they get short-lived tokens automatically, so there is no password or key to store, rotate or leak. Grant them roles like any other identity, as narrowly as possible.

## Access

### What is least privilege, and how do you apply it day to day?

Give the narrowest role, at the narrowest scope, for the shortest time that does the job. In practice: grant groups, not people; prefer data roles and predefined roles over Owner, Editor or AdministratorAccess; use just-in-time elevation such as Entra PIM for admin rights; and review access regularly, removing what nobody uses.

### In Azure, why might someone with Contributor be able to read data in a storage account?

Contributor can list the storage account keys, and an account key gives full access to all the data, bypassing Entra ID. Close that path by turning off storage account key access and granting data roles such as Storage Blob Data Reader instead.

### How does AWS decide whether a request is allowed?

It starts from deny. An explicit deny anywhere, in an identity policy, a resource policy, an SCP, an RCP, a permissions boundary or a session policy, ends it. Otherwise the limits that apply, such as SCPs, must allow it, and an identity-based or resource-based policy must allow it.

### What are Google Cloud basic roles, and why avoid them?

Owner, Editor and Viewer are legacy roles that span almost every service. Editor can change nearly everything, and through convenience values on new buckets even project Viewers can read objects. Use predefined or custom roles at the narrowest scope, and remove convenience bindings from sensitive buckets.

## Storage

### Design secure storage for confidential contracts in one cloud of your choice.

In the right region with zone redundancy; no public access; identity-only access with data roles for a Finance group and key access off; network limited to the office and the app; encryption with a customer-managed key if security needs control; soft delete, versioning and, for signed records, immutability or Object Lock; tags for cost; and alerts and logs for access.

### How do you share one file with an external auditor safely?

Use a time-limited link rather than opening the storage: a user delegation SAS in Azure, a signed URL in Google Cloud or a presigned URL in AWS. Read-only, HTTPS only, as short as practical and never more than 7 days. Remember that an AWS presigned URL dies with the credentials that signed it.

### Soft delete, versioning and immutability: what is the difference?

Soft delete keeps deleted data for a retention period so you can undelete it. Versioning keeps previous versions whenever data is overwritten. Immutability, or Object Lock in AWS, stops anyone, even an administrator, changing or deleting data until a retention date, for records that must not change.

### How do you stop storage ever becoming public across the whole organisation?

Enforce it centrally: in Azure, the built-in policy "Storage account public access should be disallowed" with a deny effect; in Google Cloud, the storage.publicAccessPrevention organisation policy; in AWS, account-level Block Public Access, with an SCP that stops anyone turning it off. Then monitor with Defender for Cloud, Security Command Center or IAM Access Analyzer.

## SSO

### Explain how SAML single sign-on works.

The user goes to the service provider, such as the AWS access portal. It redirects them to the identity provider, Entra ID, which signs them in with MFA and Conditional Access, then sends back a signed assertion naming the user. The service provider checks the signature against the certificate it was given and lets them in. No password ever reaches the service provider.

### What is SCIM, and what problems does it solve?

SCIM is a standard API that the identity provider uses to create, update and disable accounts in another system. It means new starters exist in AWS or Google Cloud before they first sign in, changes such as name or department flow through, and leavers are disabled automatically instead of being forgotten.

### SSO into AWS suddenly fails for everyone. What do you check?

Start with what changed and what expired: the SAML signing certificate in Entra, the metadata AWS holds, the identity source setting in IAM Identity Center, and recent changes to the app or Conditional Access. Look at the Entra sign-in logs for the app and the exact AWS error. Keep a break-glass path into AWS while you fix it.

## Governance

### How do you keep data in one country across three clouds?

With guardrails rather than good intentions: the Allowed locations policy in Azure, the gcp.resourceLocations organisation policy in Google Cloud and a region-deny SCP in AWS, applied at the top of each hierarchy. Choose storage redundancy that stays in the country, and check backups and logs land there too.

### How do you keep cloud costs under control as an admin?

Tag or label everything for an owner and cost centre, enforced by policy. Set budgets with alerts per subscription, project or account. Review cost reports weekly for spikes, act on recommendations for idle or oversized resources, choose storage tiers and lifecycle rules well, and switch off or schedule non-production resources.

## Operations

### Someone deleted a production resource. How do you find out who, and recover?

Check the management audit log: the Azure Activity log, Google Cloud Admin Activity logs or CloudTrail, filtered on delete operations and the time. Then recover: undelete projects within 30 days, restore from soft delete or versions, or from backup. Afterwards add the protection that was missing, such as a lock, a lien or a deny policy.

### How do you make sure you run a command in the right place?

Check before acting: az account show, gcloud config list, aws sts get-caller-identity. Use named configurations or profiles for each environment, put the subscription, project or profile in the command itself for production, and protect production with locks, liens and deny policies in case you still get it wrong.

## Scenario

### You are moving from support into infrastructure. What would you do in your first 30 days on a new cloud estate?

Learn the hierarchy, naming and tagging standards. Get read-only access everywhere and map what exists. Review privileged access, public storage, MFA coverage, budgets and the expiry dates of certificates and tokens. Read the runbooks and shadow changes. Then automate one small, repeated task and write down everything you find.

