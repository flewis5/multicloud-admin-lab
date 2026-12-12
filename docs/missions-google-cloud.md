# 8/24 Elite Multi-Cloud Admin Lab: the Google Cloud missions

Names follow the UK version of the lab (UK South, London and eu-west-2, contoso.co.uk). Switch the lab to the US for East US, us-east1 and us-east-1 names.

Fifty briefs for the Google Cloud administrator track. [All tracks](missions.md).

## Basic (19)

| # | Mission | Where | Client |
|---|---|---|---|
| 1 | A project ID you will live with | Build it | Marketing agency, Manchester, 60 staff |
| 2 | Labels billing can read | Build it | Retail chain, London, 900 staff |
| 3 | Off the free trial | Build it | Sports club, Manchester, 30 staff |
| 4 | A bucket that stays in the UK | Storage | Architects, London, 45 staff |
| 5 | Pay less for old files | Storage | Media archive, Manchester, 30 staff |
| 6 | Multi-region is not the answer | Storage | Dental group, Manchester, 60 staff |
| 7 | Custom mode, not automatic | Network | Marketing agency, Manchester, 60 staff |
| 8 | SSH open to the world | Network | Retail chain, London, 900 staff |
| 9 | Your first Compute Engine VM | Compute | Charity, Manchester, 80 staff |
| 10 | Not the default service account | Compute | Publisher, London, 140 staff |
| 11 | Your first secret in Secret Manager | Secrets | Recruitment agency, London, 70 staff |
| 12 | Developers cannot read production passwords | Secrets | Gaming studio, Manchester, 90 staff |
| 13 | Only the people who need it | Identity & SSO | Data analytics firm, London |
| 14 | A service account with a clear job | Identity & SSO | Estate agents, Manchester, 90 staff |
| 15 | No key files in the repository | Identity & SSO | Marketing agency, London, 60 staff |
| 16 | Goodbye, Editor | Access | Fintech start-up, London |
| 17 | Key Admin is not a developer role | Access | Software house, London |
| 18 | Finance can read, nothing is lost | CLI lab | Recruitment firm, Manchester |
| 19 | Swap Editor for something smaller | CLI lab | Accountancy firm, Manchester |

### A project ID you will live with

_Basic, Build it. Marketing agency, Manchester, 60 staff._

The agency's first Google Cloud project is called my-project-61421 and sits on someone's free trial. This time: a meaningful, permanent ID, in Finance's folder, on the company billing account.

The brief:

- A project ID that follows the naming standard
- Inside the Finance production folder
- Company billing, not a trial

> Project IDs are permanent and never reusable, even after deletion. The friendly name can change any time.

### Labels billing can read

_Basic, Build it. Retail chain, London, 900 staff._

Finance copied their Azure tags straight across: CostCentre with capital letters. The Google Cloud billing report shows the whole archive as unallocated.

The brief:

- No labels with capital letters
- costcentre, env and owner labels

> Label keys and values are lowercase letters, numbers, underscores and hyphens. Azure tags are not case sensitive; Google Cloud labels and AWS tags are.

### Off the free trial

_Basic, Build it. Sports club, Manchester, 30 staff._

Production has been running on a manager's personal billing account. When the trial credit ran out, the project nearly stopped, and nobody had set a budget.

The brief:

- The company billing account
- A budget with alerts

> If a project's billing account is closed or disabled, its paid services stop. Production belongs on the company billing account, with budgets and alerts.

### A bucket that stays in the UK

_Basic, Storage. Architects, London, 45 staff._

The architects' drawings must stay in the UK under their contracts. Someone created a test bucket with the defaults and it went to the US multi-region.

The brief:

- A valid bucket name
- Location europe-west2
- IAM-only access control

> With no location given, buckets land in the US multi-region.

### Pay less for old files

_Basic, Storage. Media archive, Manchester, 30 staff._

Most footage is opened in its first month and then hardly ever. The bucket bill has doubled this year.

The brief:

- A storage class that suits rarely read data

> Colder classes charge for reads and have minimum storage periods: 30, 90 and 365 days for Nearline, Coldline and Archive.

### Multi-region is not the answer

_Basic, Storage. Dental group, Manchester, 60 staff._

A developer picked the EU multi-region "for resilience". The patient letters must stay in the UK, in one region.

The brief:

- A single region in the UK
- No problems left

> A bucket's location cannot be changed. Moving means creating a new bucket and copying the data, for example with Storage Transfer Service.

### Custom mode, not automatic

_Basic, Network. Marketing agency, Manchester, 60 staff._

The first VPC was created in automatic mode: a subnet in every region, with ranges that clash with the office. The Finance network must have only the subnet it needs, in London.

The brief:

- Custom subnet mode
- The subnet in London
- Named to the standard

> Automatic mode creates a subnet in every region from 10.128.0.0/9, so two automatic networks always overlap. Custom mode creates only what you ask for.

### SSH open to the world

_Basic, Network. Retail chain, London, 900 staff._

Every VM in the project answers SSH and RDP from the internet, because someone copied the default network's allow rules into the new VPC.

The brief:

- No SSH or RDP from 0.0.0.0/0
- Admins can still SSH through IAP

> The default network comes with rules allowing SSH, RDP and ICMP from anywhere. A custom network has only the implied rules: deny ingress, allow egress.

### Your first Compute Engine VM

_Basic, Compute. Charity, Manchester, 80 staff._

The batch job needs a Linux server. The last one was called instance-1, ran Ubuntu 18.04 and had an external IP. Build this one properly.

The brief:

- A supported Ubuntu release
- No external IP
- Named to the standard

> Ubuntu 18.04 left standard support in 2023. Use a current LTS image and keep it patched with OS patch management.

### Not the default service account

_Basic, Compute. Publisher, London, 140 staff._

Every VM in the project runs as the Compute Engine default service account with full API access. In this older organisation, that account has Editor on the project.

The brief:

- The VM runs as its own service account

> Organisations created since May 2024 stop the default service account getting Editor. Older ones should enforce iam.automaticIamGrantsForDefaultServiceAccounts and give each workload its own account.

### Your first secret in Secret Manager

_Basic, Secrets. Recruitment agency, London, 70 staff._

The app's database password lives in an environment variable on the VM. It is moving to Secret Manager, named for what it is, stored in the UK only and labelled for Finance.

The brief:

- Named for what it holds
- Copies stored only in London
- A costcentre label

> Automatic replication lets Google choose where copies live. User-managed replication keeps them in the regions you list, which data residency rules usually need.

### Developers cannot read production passwords

_Basic, Secrets. Gaming studio, Manchester, 90 staff._

Developers were given Secret Accessor on the production secret for a migration two years ago. Nobody took it away.

The brief:

- No developer access
- The app can still read it
- The platform team can still manage it

> Grant Secret Accessor on the individual secret, not the project. Owner on the project can read every secret too, so keep Owner rare.

### Only the people who need it

_Basic, Identity & SSO. Data analytics firm, London._

Every one of the 900 users in the tenant now has a Cloud Identity account, and provisioning is authorised with the IT manager's own account, who leaves next month.

The brief:

- Only assigned users and groups
- A dedicated provisioning user

> Provisioning runs as whoever authorised it: use an account that does not leave.

### A service account with a clear job

_Basic, Identity & SSO. Estate agents, Manchester, 90 staff._

A nightly job exports reports to a bucket. It needs its own service account, named and described so that in a year someone still knows what it is for, with access to that one bucket.

The brief:

- A valid ID that names the job
- A description
- Only creates objects in the export bucket

> A service account is an identity for code. Name it for the job, describe it, and grant roles on the one resource it uses.

### No key files in the repository

_Basic, Identity & SSO. Marketing agency, London, 60 staff._

The deploy workflow signs in with a JSON key stored in GitHub secrets. Last year a contractor copied it into a public repository.

The brief:

- The workflow signs in with no key
- No problems left

> Federation swaps GitHub's own short-lived token for a Google one. There is nothing to copy, rotate or leak.

### Goodbye, Editor

_Basic, Access. Fintech start-up, London._

Web developers were given Editor on the Finance project during the migration. The migration finished in spring.

The brief:

- Developers cannot change the Finance project
- Developers cannot read the contracts
- No serious risks in Google Cloud

> Basic roles grant thousands of permissions across every service. Use predefined roles, and remove access when the job is done.

### Key Admin is not a developer role

_Basic, Access. Software house, London._

Developers were given Service Account Key Admin on the Finance project so they could "test something locally". They can now create keys for any service account in it.

The brief:

- Developers cannot create service account keys
- The role is gone
- No serious risks

> For local testing, developers can impersonate a service account with short-lived tokens, using Service Account Token Creator on that one account.

### Finance can read, nothing is lost

_Basic, CLI lab. Recruitment firm, Manchester._

The bucket exists. Finance needs read access, and the directors want overwritten files to be recoverable.

The brief:

- Finance granted object read
- Versioning on

### Swap Editor for something smaller

_Basic, CLI lab. Accountancy firm, Manchester._

A contractor still has Editor on the Finance project months after leaving, and Finance only ever needed to read the archive. Remove the basic role, then grant the narrow one.

The brief:

- Editor removed from the contractor
- Finance can read the bucket

> gcloud projects get-iam-policy shows every binding on a project. Filter it with --flatten and --filter to find one person.

## Intermediate (17)

| # | Mission | Where | Client |
|---|---|---|---|
| 1 | In the right folder | Build it | Housing association, Manchester, 300 staff |
| 2 | CVs must never be public | Storage | Recruitment firm, Manchester, 90 staff |
| 3 | Security wants its own key | Storage | Bank, London, 3,000 staff |
| 4 | Owner, just to open a tunnel | Network | Fintech start-up, London, 120 staff |
| 5 | Private VMs that can still reach Google | Network | Freight forwarder, Manchester, 300 staff |
| 6 | SSH access that leaves with the person | Compute | Software house, Manchester, 110 staff |
| 7 | Backups and a safety catch | Compute | Car dealership group, London, 600 staff |
| 8 | Boot integrity for the batch server | Compute | Bank, London, 3,000 staff |
| 9 | A reminder to rotate | Secrets | Logistics firm, Manchester, 500 staff |
| 10 | Reads on the record | Secrets | Insurance broker, London, 180 staff |
| 11 | Google Cloud sign-in through Entra | Identity & SSO | Data analytics firm, London, 140 staff |
| 12 | Who can act as the job? | Identity & SSO | University department, London, 400 staff |
| 13 | Editor for an export job | Identity & SSO | Manufacturer, Manchester, 650 staff |
| 14 | The dashboard viewers can read contracts | Access | Pharmaceutical lab, London |
| 15 | allUsers on the archive | Access | Museum, Manchester |
| 16 | A protected project from the command line | CLI lab | Fintech start-up, London |
| 17 | The database password, kept in London | CLI lab | Payments company, London |

### In the right folder

_Intermediate, Build it. Housing association, Manchester, 300 staff._

The project was created at the organisation root, so none of Finance's folder policies or access apply. And one command could delete the whole thing.

The brief:

- Inside Finance > Production
- Protected from deletion

> Folders carry IAM and organisation policies down to every project in them. A project can be moved later, but its access and policies change the moment it moves.

### CVs must never be public

_Intermediate, Storage. Recruitment firm, Manchester, 90 staff._

A competitor's bucket of CVs was found online last month. The directors want theirs to be impossible to make public, by anyone, by mistake.

The brief:

- Public access prevention enforced
- No object ACLs

> Public access prevention blocks allUsers and allAuthenticatedUsers whatever IAM says. The organisation policy storage.publicAccessPrevention enforces it everywhere.

### Security wants its own key

_Intermediate, Storage. Bank, London, 3,000 staff._

The bank's policy says confidential data is encrypted with a key the security team controls and can disable. The bucket uses Google-managed keys.

The brief:

- A Cloud KMS key the security team controls
- No problems left

> With CMEK, the key lives in Cloud KMS. Grant the Cloud Storage service agent the CryptoKey Encrypter/Decrypter role on it, or writes will fail.

### Owner, just to open a tunnel

_Intermediate, Network. Fintech start-up, London, 120 staff._

Admins were given Owner on the project because IAP said "permission denied". Security wants them to have exactly what a tunnel needs, and nothing else.

The brief:

- IAP-secured Tunnel User instead of Owner
- The firewall still allows the IAP range

> An IAP tunnel needs two things: a firewall rule from 35.235.240.0/20 and the IAP-secured Tunnel User role on the project or the instances.

### Private VMs that can still reach Google

_Intermediate, Network. Freight forwarder, Manchester, 300 staff._

Security removed every external IP. Since then the batch job cannot read Cloud Storage, and apt update times out on every VM.

The brief:

- VMs reach Google APIs without external IPs
- VMs can download updates

> Private Google Access is set per subnet and covers Google APIs only. For anything else on the internet, a VM without an external IP needs Cloud NAT.

### SSH access that leaves with the person

_Intermediate, Compute. Software house, Manchester, 110 staff._

An engineer left last week, and his SSH key is still in the project metadata. It works on every VM in the project.

The brief:

- SSH controlled by IAM
- Project-wide keys no longer work on this VM

> With OS Login, SSH access comes from IAM roles such as Compute OS Login, so removing someone from the group removes their access.

### Backups and a safety catch

_Intermediate, Compute. Car dealership group, London, 600 staff._

A failed upgrade corrupted a disk and there was no snapshot to go back to. The same week, someone deleted the wrong VM.

The brief:

- Daily snapshots
- The VM cannot be deleted by mistake

> After the first full snapshot, scheduled snapshots are incremental. Deletion protection must be turned off before the VM can be deleted.

### Boot integrity for the batch server

_Intermediate, Compute. Bank, London, 3,000 staff._

The security baseline says every Linux server runs a supported image with Secure Boot on. The template uses Ubuntu 18.04, and the console leaves Secure Boot off.

The brief:

- Secure Boot on
- A supported image

> vTPM and integrity monitoring are on by default for Shielded VM images. Secure Boot is off by default, because unsigned drivers would stop the VM booting.

### A reminder to rotate

_Intermediate, Secrets. Logistics firm, Manchester, 500 staff._

The database password has not changed in three years. The last time it did, the old version was destroyed straight away and the app went down for an evening.

The brief:

- A rotation schedule
- A safe way back if the new password fails

> A rotation schedule only publishes a message to Pub/Sub: you build the function that changes the password. Disable old versions first, and destroy them later.

### Reads on the record

_Intermediate, Secrets. Insurance broker, London, 180 staff._

The auditors want to see who read the payment API key last month. Data Access audit logs were never turned on, and the secret has only one label.

The brief:

- Every read logged
- env, owner and costcentre labels

> Data Access audit logs are off by default for most services, BigQuery being the exception. Turn on DATA_READ for Secret Manager to log every access.

### Google Cloud sign-in through Entra

_Intermediate, Identity & SSO. Data analytics firm, London, 140 staff._

Analysts juggle a second set of Google passwords. The head of IT wants Entra ID for everything, with accounts created and suspended automatically.

The brief:

- Automatic provisioning to Cloud Identity
- A complete SSO profile
- Provisioning never redirected to Entra

> The gallery app is added twice: one copy provisions, the other signs people in.

### Who can act as the job?

_Intermediate, Identity & SSO. University department, London, 400 staff._

Developers have Service Account User on the export job's account, so they can run anything as it. Someone then added the whole domain "to save time".

The brief:

- Not the whole domain
- Not the developers
- Platform-Admins only

> Service Account User is as powerful as the account itself. Grant it on the one service account, to the few people who deploy it.

### Editor for an export job

_Intermediate, Identity & SSO. Manufacturer, Manchester, 650 staff._

The export job only ever writes files to one bucket, but its service account has Editor on the project.

The brief:

- Only creates objects in the export bucket

> The IAM recommender shows permissions a principal has not used in the last 90 days. Use it to shrink broad roles safely.

### The dashboard viewers can read contracts

_Intermediate, Access. Pharmaceutical lab, London._

Web developers were given Viewer on the Finance project to watch its dashboards. Audit found they can download every contract in the bucket. Keep the dashboards, lose the downloads.

The brief:

- Developers can still see the project
- Developers cannot read the bucket
- Finance still can

> Convenience values give project Viewers legacy read access to objects in new buckets.

### allUsers on the archive

_Intermediate, Access. Museum, Manchester._

To share a press pack, someone granted allUsers Storage Object Viewer on the archive bucket and turned off public access prevention when it got in the way.

The brief:

- Nobody on the internet can read it
- allUsers removed
- Public access prevention back on

> Public access prevention overrides any allUsers or allAuthenticatedUsers binding. Share single files with signed URLs instead.

### A protected project from the command line

_Intermediate, CLI lab. Fintech start-up, London._

The platform lead wants the Finance project built with gcloud so it can go in the runbook: created in the right folder with labels, selected, and protected from deletion.

The brief:

- Project created in the Finance folder
- Set as the default project
- A lien in place

### The database password, kept in London

_Intermediate, CLI lab. Payments company, London._

The team scripts every change. Point gcloud at the right project, then create the secret with its copies in London only.

The brief:

- Default project set
- Secret created in London only

> Add the value from stdin (--data-file=-), so the password never lands in your shell history.

## Advanced (14)

| # | Mission | Where | Client |
|---|---|---|---|
| 1 | Secure by default, on an older organisation | Build it | Fintech start-up, London, 120 staff |
| 2 | Viewers are not readers | Storage | Pharmaceutical lab, London, 400 staff |
| 3 | Ready for the data protection audit | Storage | Law firm, London, 220 staff |
| 4 | No external IPs, ever | Network | Healthcare provider, London, 2,000 staff |
| 5 | A network the regulator will sign off | Network | Payments company, London, 250 staff |
| 6 | Assume the app gets owned | Compute | E-commerce firm, London, 280 staff |
| 7 | Residency, rollback and least privilege | Secrets | Payments company, London, 250 staff |
| 8 | A test that proves something | Identity & SSO | Data analytics firm, London |
| 9 | Keyless, and staying that way | Identity & SSO | Fintech start-up, London, 120 staff |
| 10 | No more key files, for anyone | Access | Fintech start-up, London |
| 11 | Edit, but never delete | Access | Retail chain, London |
| 12 | Everything granted at the organisation | Access | Retail group, London |
| 13 | A private VM admins can still reach | CLI lab | Freight forwarder, Manchester |
| 14 | Share one file, then get one back | CLI lab | Law firm, London |

### Secure by default, on an older organisation

_Advanced, Build it. Fintech start-up, London, 120 staff._

The company's Google Cloud organisation was created in 2021, before secure-by-default policies existed. A penetration test found a service account key in a public repository. The new Finance project must not repeat any of it.

The brief:

- No service account keys
- Resources only in the UK
- Uniform bucket access enforced
- The project cannot be deleted by one command

> Organisations created since May 2024 get several of these constraints by default. Older ones must set them: check with gcloud resource-manager org-policies list.

### Viewers are not readers

_Advanced, Storage. Pharmaceutical lab, London, 400 staff._

Forty people have Viewer on the project to watch dashboards. Internal audit discovered every one of them can download the trial contracts. Fix it, and make sure a bad script cannot wipe them either.

The brief:

- Project Viewers cannot read objects
- Overwrites can be rolled back
- 14 days of soft delete

> New buckets grant project Viewers Storage Legacy Object Reader through a convenience value. Remove it for sensitive buckets.

### Ready for the data protection audit

_Advanced, Storage. Law firm, London, 220 staff._

The auditors arrive next week. The archive bucket must be impossible to make public, use IAM only, keep deletes recoverable for 14 days and be readable only by Finance.

The brief:

- Public access prevention enforced
- Uniform access
- Convenience bindings removed
- 14 days of soft delete
- Every bucket check passes

> Uniform bucket-level access turns off object ACLs, so IAM is the only place to check who can read what.

### No external IPs, ever

_Advanced, Network. Healthcare provider, London, 2,000 staff._

Last month a developer added an external IP to a VM "for a quick test". The CISO wants that to be impossible, with admin access only through IAP and a log of every connection.

The brief:

- Organisation policy blocks external IPs
- IAP access without Owner
- Flow logs on
- Every network check passes

> The organisation policy constraint compute.vmExternalIpAccess, set to deny all, stops anyone giving a VM an external IP, whatever their role.

### A network the regulator will sign off

_Advanced, Network. Payments company, London, 250 staff._

The payments team is moving to Google Cloud. Their regulator wants a network in one region, with no admin access from the internet, private access to Google APIs, controlled outbound traffic and logs.

The brief:

- One custom subnet in London
- Private Google Access and Cloud NAT
- Flow logs on
- Every network check passes

> Write the design down as you build: which ranges, which rules and why. Regulators ask for the reasoning, not just the settings.

### Assume the app gets owned

_Advanced, Compute. E-commerce firm, London, 280 staff._

A penetration test got code running on a batch VM within an hour. The CISO wants to know what the attacker could have done next, and wants the answer to be "very little".

The brief:

- Its own narrow service account
- No external IP
- SSH controlled by IAM
- Every VM check passes

> Limit the blast radius: what the VM's service account can reach is what an attacker can reach. Keep its roles narrow and its network private.

### Residency, rollback and least privilege

_Advanced, Secrets. Payments company, London, 250 staff._

The regulator asks where the payment secrets are stored, who can read them and how a bad rotation is undone. Today the honest answers are "anywhere", "lots of people" and "it can't be".

The brief:

- Stored in London only
- No developers or project Owners reading it
- Old versions disabled, not destroyed
- Every secret check passes

> IAM Conditions can narrow access further, for example to a secret name prefix or until an expiry date.

### A test that proves something

_Advanced, Identity & SSO. Data analytics firm, London._

The engineer said "SSO tested and working" after signing in as a super admin. On launch day nobody could sign in, and the super admins still have only a password.

The brief:

- Tested with a normal user
- Provisioning and SSO use the same name
- The accounts that bypass SSO have 2-step verification

> Super admins always use Google credentials, never SSO: test with a normal user in a pilot OU.

### Keyless, and staying that way

_Advanced, Identity & SSO. Fintech start-up, London, 120 staff._

The service account was set up in a hurry: Editor, a JSON key, developers acting as it and no description. Security wants it narrow, keyless, documented, and kept that way.

The brief:

- Workload Identity Federation
- Key creation blocked by organisation policy
- Storage Object Creator only
- Every service account check passes

> Policies beat good intentions: iam.disableServiceAccountKeyCreation stops a key being created next time someone is in a hurry.

### No more key files, for anyone

_Advanced, Access. Fintech start-up, London._

After the leaked key, the CISO wants service account keys impossible to create, including for the platform team, and no basic roles outside it.

The brief:

- Nobody can create service account keys
- Developers have no basic role on Finance
- No serious risks

> Roles decide who may act; organisation policies decide what may be configured at all.

### Edit, but never delete

_Advanced, Access. Retail chain, London._

During the data migration the developers need Editor on the Finance project for another month. The finance director will allow it only if nobody but the platform team can delete anything there.

The brief:

- Developers can still change the project
- Developers cannot delete it
- The platform team still can

> IAM deny policies sit above allow policies: a temporary broad role can be made safer without editing it.

### Everything granted at the organisation

_Advanced, Access. Retail group, London._

Years ago everything was granted at the organisation: the platform team as Editor, Finance as Storage Object Viewer, and an external auditor as Viewer. Every new project inherits all of it, and the auditor can read the contracts.

The brief:

- Finance can read the archive
- The auditor can see the Finance project, but not read the contracts
- The platform team no longer reaches Engineering's projects
- No warnings at all

> Grant at the lowest level that works. A binding at the organisation is inherited by every folder, project and bucket, including ones created next year.

### A private VM admins can still reach

_Advanced, CLI lab. Freight forwarder, Manchester._

Build the batch VM with no external IP, Secure Boot and OS Login, running as its own service account. Then open the IAP path so admins can SSH in.

The brief:

- VM created privately
- SSH allowed from IAP only

> gcloud compute ssh falls back to IAP tunnelling automatically when a VM has no external IP; --tunnel-through-iap makes it explicit.

### Share one file, then get one back

_Advanced, CLI lab. Law firm, London._

Two tickets before lunch: an auditor needs one contract for three days without anyone creating a key, and a deleted contract must be restored from soft delete.

The brief:

- Signed URL without a key file
- Deleted contract restored

> Signed URLs can be signed by impersonating a service account, so no key file ever exists. Soft-deleted objects keep their generation number, which is how you pick the version to restore.

