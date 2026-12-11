# 8/24 Elite Multi-Cloud Admin Lab: the fifty missions

Names follow the UK version of the lab (UK South, London and eu-west-2, contoso.co.uk). Switch the lab to the US for East US, us-east1 and us-east-1 names.

Each mission is a client brief. Start it in the Missions tab, work in the tab it names, and the checklist ticks itself. Hints and worked solutions are in the lab.

## Basic (19)

| # | Mission | Where | Cloud | Client |
|---|---|---|---|---|
| 1 | Your first resource group | Build it | Azure | Accountancy practice, London, 40 staff |
| 2 | A project ID you will live with | Build it | Google Cloud | Marketing agency, Manchester, 60 staff |
| 3 | Labels billing can read | Build it | Google Cloud | Retail chain, London, 900 staff |
| 4 | A new AWS account in the right place | Build it | AWS | Charity, Manchester, 80 staff |
| 5 | A storage account that deploys first time | Storage | Azure | Estate agents, Manchester, 35 staff |
| 6 | Close the public door | Storage | Azure | Dental group, London, 150 staff |
| 7 | A bucket that stays in the UK | Storage | Google Cloud | Architects, London, 45 staff |
| 8 | Pay less for old files | Storage | Google Cloud | Media archive, Manchester, 30 staff |
| 9 | Your first S3 bucket | Storage | AWS | Translation agency, London, 25 staff |
| 10 | A safe first day | Identity & SSO | Entra ID | Finance team, London |
| 11 | Keep what the manager needs | Identity & SSO | Entra ID | Sales team, London |
| 12 | Only the people who need it | Identity & SSO | Entra ID, Google Cloud | Data analytics firm, London |
| 13 | The guest who could grant access | Access | Azure | Law firm, London |
| 14 | Even Owners slip | Access | Azure | Housing association, Manchester |
| 15 | Goodbye, Editor | Access | Google Cloud | Fintech start-up, London |
| 16 | Developers are not admins in production | Access | AWS | Software company, Manchester |
| 17 | Your first az commands | CLI lab | Azure | Accountancy practice, London |
| 18 | Finance can read, nothing is lost | CLI lab | Google Cloud | Recruitment firm, Manchester |
| 19 | Check first, then build | CLI lab | AWS | Translation agency, London |

### Your first resource group

_Basic, Build it, Azure. Accountancy practice, London, 40 staff._

The practice is moving its document archive to Azure. The partner wants it done properly from day one: in production, in UK South, and named so anyone can tell what it is and where it runs.

The brief:

- Use the production subscription
- Create it in UK South
- Name it to the standard: rg-<workload>-<environment>-<region>

### A project ID you will live with

_Basic, Build it, Google Cloud. Marketing agency, Manchester, 60 staff._

The agency's first Google Cloud project is called my-project-61421 and sits on someone's free trial. This time: a meaningful, permanent ID, in Finance's folder, on the company billing account.

The brief:

- A project ID that follows the naming standard
- Inside the Finance production folder
- Company billing, not a trial

### Labels billing can read

_Basic, Build it, Google Cloud. Retail chain, London, 900 staff._

Finance copied their Azure tags straight across: CostCentre with capital letters. The Google Cloud billing report shows the whole archive as unallocated.

The brief:

- No labels with capital letters
- costcentre, env and owner labels

### A new AWS account in the right place

_Basic, Build it, AWS. Charity, Manchester, 80 staff._

The charity is opening its first production AWS account. The trustees want it under the Prod OU's guardrails, owned by a team mailbox rather than one person, and tagged so the grant funders can see the cost.

The brief:

- In the Prod OU
- A team mailbox as the account email
- Tagged with the cost centre

### A storage account that deploys first time

_Basic, Storage, Azure. Estate agents, Manchester, 35 staff._

The deployment keeps failing with "name is invalid". The owner also wants the files to survive a datacentre failure and stay in the UK.

The brief:

- A valid storage account name
- In UK South
- Survives the loss of one datacentre

### Close the public door

_Basic, Storage, Azure. Dental group, London, 150 staff._

A security scan says the patient-letters storage account is reachable from anywhere and could have public containers. The practice manager wants both closed today.

The brief:

- No container can ever be made public
- Only the office and the app network can connect

### A bucket that stays in the UK

_Basic, Storage, Google Cloud. Architects, London, 45 staff._

The architects' drawings must stay in the UK under their contracts. Someone created a test bucket with the defaults and it went to the US multi-region.

The brief:

- A valid bucket name
- Location europe-west2
- IAM-only access control

### Pay less for old files

_Basic, Storage, Google Cloud. Media archive, Manchester, 30 staff._

Most footage is opened in its first month and then hardly ever. The bucket bill has doubled this year.

The brief:

- A storage class that suits rarely read data

### Your first S3 bucket

_Basic, Storage, AWS. Translation agency, London, 25 staff._

The agency needs somewhere for finished translations. The name keeps being rejected, and the owner wants every version of a file kept, because clients change their minds.

The brief:

- A valid bucket name
- In eu-west-2
- Versioning on

### A safe first day

_Basic, Identity & SSO, Entra ID. Finance team, London._

Priya starts on Monday. Last time a new starter had no mailbox for three days, and the time before that someone was copied into the admin group by accident.

The brief:

- No shared starter password
- A licence she can actually receive
- The right groups, without admin rights

### Keep what the manager needs

_Basic, Identity & SSO, Entra ID. Sales team, London._

A leaver's account was deleted on their last day, and six weeks later their manager needed a customer's emails. This time, keep the data and keep a record.

The brief:

- Mailbox kept for the manager
- Every step recorded in the ticket

### Only the people who need it

_Basic, Identity & SSO, Entra ID, Google Cloud. Data analytics firm, London._

Every one of the 900 users in the tenant now has a Cloud Identity account, and provisioning is authorised with the IT manager's own account, who leaves next month.

The brief:

- Only assigned users and groups
- A dedicated provisioning user

### The guest who could grant access

_Basic, Access, Azure. Law firm, London._

A partner auditor was made Owner of the Finance resource group "temporarily" in March. They still need to see the resources, nothing more.

The brief:

- The guest cannot grant access or change anything
- The guest can still see the resource group
- No serious risks in Azure

### Even Owners slip

_Basic, Access, Azure. Housing association, Manchester._

In the old tenant a platform engineer deleted the wrong resource group at 17:55 on a Friday. The engineers need to keep their Owner role, but nobody should be able to delete the Finance group in one click.

The brief:

- The platform team cannot delete the Finance resource group
- They can still see and manage it

### Goodbye, Editor

_Basic, Access, Google Cloud. Fintech start-up, London._

Web developers were given Editor on the Finance project during the migration. The migration finished in spring.

The brief:

- Developers cannot change the Finance project
- Developers cannot read the contracts
- No serious risks in Google Cloud

### Developers are not admins in production

_Basic, Access, AWS. Software company, Manchester._

AWS-Developers have AdministratorAccess in both accounts. They should build freely in web-dev, but without managing IAM, and stay out of finance-archive-prod.

The brief:

- No changes in production
- Full building rights in web-dev
- No IAM management anywhere

### Your first az commands

_Basic, CLI lab, Azure. Accountancy practice, London._

The partner wants the new resource group created the same way every time, so it can go in a script. Start by getting the context right.

The brief:

- Production selected
- The tagged resource group created

### Finance can read, nothing is lost

_Basic, CLI lab, Google Cloud. Recruitment firm, Manchester._

The bucket exists. Finance needs read access, and the directors want overwritten files to be recoverable.

The brief:

- Finance granted object read
- Versioning on

### Check first, then build

_Basic, CLI lab, AWS. Translation agency, London._

Last month someone created a bucket in the wrong account. This time: confirm who you are, create the bucket in eu-west-2, and turn on versioning.

The brief:

- Identity confirmed
- Bucket created in eu-west-2
- Versioning on

## Intermediate (17)

| # | Mission | Where | Cloud | Client |
|---|---|---|---|---|
| 1 | Guardrails before go-live | Build it | Azure | Housing association, Manchester, 300 staff |
| 2 | No more IAM users | Build it | AWS | Insurance broker, London, 260 staff |
| 3 | Entra ID only | Storage | Azure | Logistics firm, Manchester, 500 staff |
| 4 | CVs must never be public | Storage | Google Cloud | Recruitment firm, Manchester, 90 staff |
| 5 | A key security controls | Storage | AWS | Payroll bureau, Manchester, 150 staff |
| 6 | "Just make it public for the supplier" | Storage | AWS | Wholesaler, London, 320 staff |
| 7 | No exclusions "for now" | Identity & SSO | Entra ID | Finance team, Manchester |
| 8 | A hostile leaver | Identity & SSO | Entra ID, AWS, Google Cloud | Platform team |
| 9 | One sign-in for AWS | Identity & SSO | Entra ID, AWS | Software company, Manchester, 180 staff |
| 10 | Google Cloud sign-in through Entra | Identity & SSO | Entra ID, Google Cloud | Data analytics firm, London, 140 staff |
| 11 | Read the files, not the keys | Access | Azure | Accountancy firm, Manchester |
| 12 | Developers out of production | Access | Azure | Online retailer, London |
| 13 | The dashboard viewers can read contracts | Access | Google Cloud | Pharmaceutical lab, London |
| 14 | Auditors see settings, not data | Access | AWS | Insurance broker, London |
| 15 | A secure storage account in two commands | CLI lab | Azure | Logistics firm, Manchester |
| 16 | Why can Priya not open the contracts? | CLI lab | Azure | Finance team, London |
| 17 | A protected project from the command line | CLI lab | Google Cloud | Fintech start-up, London |

### Guardrails before go-live

_Intermediate, Build it, Azure. Housing association, Manchester, 300 staff._

Last quarter a test resource group was deleted by mistake, and a storage account turned up in another country. Before Finance moves anything in, the CTO wants guardrails on the new group: no accidental deletes, the UK regions only, and an alert before the bill surprises anyone.

The brief:

- A lock that stops deletes but not everyday work
- Only UK South and UK West allowed
- An alert on spend

### No more IAM users

_Intermediate, Build it, AWS. Insurance broker, London, 260 staff._

The last audit found fourteen IAM users with access keys over a year old in the old account, and a root password in a shared spreadsheet. In the new account nobody gets an IAM user and there is no root password to lose.

The brief:

- People sign in through IAM Identity Center
- No root credentials in the account

### Entra ID only

_Intermediate, Storage, Azure. Logistics firm, Manchester, 500 staff._

An old connection string with the account key turned up in a supplier's email. Security wants every request to come from a real identity with MFA and Conditional Access, and the portal to stop using keys too.

The brief:

- Account keys no longer work
- The portal uses people's own Entra ID

### CVs must never be public

_Intermediate, Storage, Google Cloud. Recruitment firm, Manchester, 90 staff._

A competitor's bucket of CVs was found online last month. The directors want theirs to be impossible to make public, by anyone, by mistake.

The brief:

- Public access prevention enforced
- No object ACLs

### A key security controls

_Intermediate, Storage, AWS. Payroll bureau, Manchester, 150 staff._

Payslips are encrypted with S3's own keys, and the security team cannot say who decrypted what. They want their own KMS key, every use in CloudTrail, without the KMS bill exploding.

The brief:

- SSE-KMS with the customer managed key
- Bucket Key on

### "Just make it public for the supplier"

_Intermediate, Storage, AWS. Wholesaler, London, 320 staff._

Someone switched off half of Block Public Access and turned ACLs back on so a supplier could download invoices. Put it back: the supplier will get presigned links instead.

The brief:

- All four Block Public Access settings on
- ACLs disabled again

### No exclusions "for now"

_Intermediate, Identity & SSO, Entra ID. Finance team, Manchester._

To "help her settle in", someone excluded the new starter from the MFA policy and made her a User Administrator so she could reset her own team's passwords.

The brief:

- Covered by the MFA policy from day one
- A way to register MFA on her first morning
- No directory roles

### A hostile leaver

_Intermediate, Identity & SSO, Entra ID, AWS, Google Cloud. Platform team._

Sam had admin access to all three clouds and left angry at 15:00. HR wants confirmation by 16:00 that every way back in is closed.

The brief:

- He cannot sign in
- Open sessions are ended
- Secrets he knew are changed
- AWS and Google Cloud confirmed

### One sign-in for AWS

_Intermediate, Identity & SSO, Entra ID, AWS. Software company, Manchester, 180 staff._

Engineers have separate AWS passwords and nobody removes them when people leave. The CTO wants Entra ID to sign everyone in, and users created and removed automatically.

The brief:

- The IAM Identity Center gallery app
- Entra as AWS's identity source, trusted both ways
- Automatic provisioning

### Google Cloud sign-in through Entra

_Intermediate, Identity & SSO, Entra ID, Google Cloud. Data analytics firm, London, 140 staff._

Analysts juggle a second set of Google passwords. The head of IT wants Entra ID for everything, with accounts created and suspended automatically.

The brief:

- Automatic provisioning to Cloud Identity
- A complete SSO profile
- Provisioning never redirected to Entra

### Read the files, not the keys

_Intermediate, Access, Azure. Accountancy firm, Manchester._

Finance-Analysts were given Contributor on the storage account "so they can open the contracts". Security points out that means they can change settings and read everything through the keys.

The brief:

- Analysts can read the files
- They cannot list keys or change the account
- Keys stop working for everyone

### Developers out of production

_Intermediate, Access, Azure. Online retailer, London._

Web-Developers have Contributor on the whole production subscription, from a launch weekend two years ago. They should build freely in sub-dev and not touch production.

The brief:

- Developers cannot change the Finance resources
- Developers can build in rg-web-dev

### The dashboard viewers can read contracts

_Intermediate, Access, Google Cloud. Pharmaceutical lab, London._

Web developers were given Viewer on the Finance project to watch its dashboards. Audit found they can download every contract in the bucket. Keep the dashboards, lose the downloads.

The brief:

- Developers can still see the project
- Developers cannot read the bucket
- Finance still can

### Auditors see settings, not data

_Intermediate, Access, AWS. Insurance broker, London._

External auditors need to review how production is configured. They were given ReadOnlyAccess, which the DPO has just realised lets them download customer files.

The brief:

- Auditors can review the account
- Auditors cannot read objects

### A secure storage account in two commands

_Intermediate, CLI lab, Azure. Logistics firm, Manchester._

The team wants the secure storage settings as code, not clicks: create the account, then switch on recovery.

The brief:

- Account created with the security flags
- Soft delete and versioning on

### Why can Priya not open the contracts?

_Intermediate, CLI lab, Azure. Finance team, London._

Priya can see the storage account but every file says "you do not have permission". Find out why from the command line, then fix it for her whole team.

The brief:

- Her role assignments listed
- Finance-Analysts given the data role at the right scope

### A protected project from the command line

_Intermediate, CLI lab, Google Cloud. Fintech start-up, London._

The platform lead wants the Finance project built with gcloud so it can go in the runbook: created in the right folder with labels, selected, and protected from deletion.

The brief:

- Project created in the Finance folder
- Set as the default project
- A lien in place

## Advanced (14)

| # | Mission | Where | Cloud | Client |
|---|---|---|---|---|
| 1 | Least privilege, and costs that land | Build it | Azure | Law firm, London, 220 staff |
| 2 | Secure by default, on an older organisation | Build it | Google Cloud | Fintech start-up, London, 120 staff |
| 3 | Keep everything in eu-west-2 | Build it | AWS | Healthcare provider, London, 1,400 staff |
| 4 | Survive a regional disaster, keep contracts unaltered | Storage | Azure | Building society, London, 700 staff |
| 5 | Viewers are not readers | Storage | Google Cloud | Pharmaceutical lab, London, 400 staff |
| 6 | Write once, read instantly, pay less | Storage | AWS | Investment manager, London, 260 staff |
| 7 | "User not found" for every new engineer | Identity & SSO | Entra ID, AWS | Software company, Manchester |
| 8 | Nothing expires by surprise | Identity & SSO | Entra ID, AWS | Managed service provider, London |
| 9 | A test that proves something | Identity & SSO | Entra ID, Google Cloud | Data analytics firm, London |
| 10 | No more key files, for anyone | Access | Google Cloud | Fintech start-up, London |
| 11 | Edit, but never delete | Access | Google Cloud | Retail chain, London |
| 12 | Guardrails that beat administrators | Access | AWS | Healthcare provider, London |
| 13 | Public link, the safe way | CLI lab | Azure | Dental group, London |
| 14 | After the incident | CLI lab | AWS | Payroll bureau, Manchester |

### Least privilege, and costs that land

_Advanced, Build it, Azure. Law firm, London, 220 staff._

The app team asked for Owner "to save time", and half the tags went missing in the rush. The managing partner wants the platform team building, analysts reading the contracts and nothing more, and every penny of the archive in Finance's cost report, including the storage account inside the group.

The brief:

- No Owner for the app team
- Platform-Engineers can build; analysts can read the files
- Cost centre tag on the group, copied to resources inside it

### Secure by default, on an older organisation

_Advanced, Build it, Google Cloud. Fintech start-up, London, 120 staff._

The company's Google Cloud organisation was created in 2021, before secure-by-default policies existed. A penetration test found a service account key in a public repository. The new Finance project must not repeat any of it.

The brief:

- No service account keys
- Resources only in the UK
- Uniform bucket access enforced
- The project cannot be deleted by one command

### Keep everything in eu-west-2

_Advanced, Build it, AWS. Healthcare provider, London, 1,400 staff._

Under UK GDPR, the data protection officer has signed off on eu-west-2 only. The new account must make other regions impossible, never expose a bucket to the public, and warn before the budget is blown.

The brief:

- Other regions blocked whatever role someone has
- No public buckets, account-wide
- A spend alert

### Survive a regional disaster, keep contracts unaltered

_Advanced, Storage, Azure. Building society, London, 700 staff._

The regulator wants the archive to survive the loss of the whole UK South region, deleted files recoverable for 30 days, and signed contracts that nobody, not even an administrator, can change or delete during their retention period.

The brief:

- A copy in UK West as well as across zones
- 30 days of blob soft delete
- Version-level immutability support on

### Viewers are not readers

_Advanced, Storage, Google Cloud. Pharmaceutical lab, London, 400 staff._

Forty people have Viewer on the project to watch dashboards. Internal audit discovered every one of them can download the trial contracts. Fix it, and make sure a bad script cannot wipe them either.

The brief:

- Project Viewers cannot read objects
- Overwrites can be rolled back
- 14 days of soft delete

### Write once, read instantly, pay less

_Advanced, Storage, AWS. Investment manager, London, 260 staff._

Compliance needs trade confirmations that cannot be deleted or overwritten during their retention period, readable the same day an auditor asks, at the lowest sensible price. Someone set them to Deep Archive.

The brief:

- Object Lock on (with versioning)
- Moved to a cheaper class that still opens instantly

### "User not found" for every new engineer

_Advanced, Identity & SSO, Entra ID, AWS. Software company, Manchester._

After go-live, new engineers get "user not found" in AWS, while the whole company, including the cleaners' accounts, appears in Identity Center.

The brief:

- Team groups assigned directly
- Only assigned users synced

### Nothing expires by surprise

_Advanced, Identity & SSO, Entra ID, AWS. Managed service provider, London._

At another client, the SAML certificate expired on a Monday morning and nobody could get into AWS. Here, everyone is still an administrator everywhere, with 12-hour sessions.

The brief:

- Certificate and token renewals tracked
- Sessions of 4 hours or less
- No AdministratorAccess for everyone

### A test that proves something

_Advanced, Identity & SSO, Entra ID, Google Cloud. Data analytics firm, London._

The engineer said "SSO tested and working" after signing in as a super admin. On launch day nobody could sign in, and the super admins still have only a password.

The brief:

- Tested with a normal user
- Provisioning and SSO use the same name
- The accounts that bypass SSO have 2-step verification

### No more key files, for anyone

_Advanced, Access, Google Cloud. Fintech start-up, London._

After the leaked key, the CISO wants service account keys impossible to create, including for the platform team, and no basic roles outside it.

The brief:

- Nobody can create service account keys
- Developers have no basic role on Finance
- No serious risks

### Edit, but never delete

_Advanced, Access, Google Cloud. Retail chain, London._

During the data migration the developers need Editor on the Finance project for another month. The finance director will allow it only if nobody but the platform team can delete anything there.

The brief:

- Developers can still change the project
- Developers cannot delete it
- The platform team still can

### Guardrails that beat administrators

_Advanced, Access, AWS. Healthcare provider, London._

After a near miss, the CISO wants three things no permission set can override: no IAM users or keys created in member accounts, the archive bucket deletable only by the platform team, and no way to make it public. Someone has already attached a public bucket policy.

The brief:

- Even administrators cannot create IAM users or keys
- Only the platform team can delete the bucket
- Nobody on the internet can read it

### Public link, the safe way

_Advanced, CLI lab, Azure. Dental group, London._

An old account still allows anonymous access "because the auditor needs a file". Close it, then give the auditor a link that expires, signed with your Entra ID.

The brief:

- Anonymous access off
- A three-day user delegation SAS

### After the incident

_Advanced, CLI lab, AWS. Payroll bureau, Manchester._

A bucket of exports vanished yesterday. Find who deleted it, make sure the archive is encrypted with security's own key, and send the auditor the one file they need without making anything public.

The brief:

- The DeleteBucket event found
- SSE-KMS default encryption
- A three-day presigned URL

