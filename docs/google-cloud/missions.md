# 8/24 Elite Cloud Admin Lab: the Google Cloud missions

Names follow the UK version of the lab (London, europe-west2, contoso.co.uk). Switch the lab to the US for us-east1 names.

74 client briefs for the Google Cloud track. Start a mission in the Missions tab, work in the tab it names, and the checklist ticks itself. Hints and worked solutions are in the lab. [Back to the Google Cloud track](README.md).

| Level | Missions |
|---|---|
| Basic | 24 |
| Intermediate | 23 |
| Advanced | 19 |
| Expert | 8 |

## Basic (24)

| # | Mission | Where | Client |
|---|---|---|---|
| 1 | A project ID you will live with | Build it | Marketing agency, Manchester, 60 staff |
| 2 | Labels billing can read | Build it | Retail chain, London, 900 staff |
| 3 | Off the free trial | Build it | Sports club, Manchester, 30 staff |
| 4 | Know before the money runs out | Build it | Housing charity, London |
| 5 | A bucket that stays in the UK | Storage | Architects, London, 45 staff |
| 6 | Pay less for old files | Storage | Media archive, Manchester, 30 staff |
| 7 | Multi-region is not the answer | Storage | Dental group, Manchester, 60 staff |
| 8 | Custom mode, not automatic | Network | Marketing agency, Manchester, 60 staff |
| 9 | SSH open to the world | Network | Retail chain, London, 900 staff |
| 10 | Only the load balancer gets in | Network | Online retailer, London |
| 11 | Your first Compute Engine VM | Compute | Charity, Manchester, 80 staff |
| 12 | Not the default service account | Compute | Publisher, London, 140 staff |
| 13 | Wake the right person, not everyone | Compute | Accountancy practice, London |
| 14 | Patch on Wednesday night, not Monday morning | Compute | Accountancy practice, London |
| 15 | Your first secret in Secret Manager | Secrets | Recruitment agency, London, 70 staff |
| 16 | Developers cannot read production passwords | Secrets | Gaming studio, Manchester, 90 staff |
| 17 | A safe first day | Identity & PIM | Finance team, London |
| 18 | A service account with a clear job | Identity & PIM | Estate agents, Manchester, 90 staff |
| 19 | No key files in the repository | Identity & PIM | Marketing agency, London, 60 staff |
| 20 | Goodbye, Editor | Access | Fintech start-up, London |
| 21 | Key Admin is not a developer role | Access | Software house, London |
| 22 | Finance can read, nothing is lost | CLI lab | Recruitment firm, Manchester |
| 23 | Swap Editor for something smaller | CLI lab | Accountancy firm, Manchester |
| 24 | First tickets of the shift | Troubleshooting lab | Finance team, London |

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

Finance copied their cost codes straight from a spreadsheet: CostCentre with capital letters. The Google Cloud billing report shows the whole archive as unallocated.

The brief:

- No labels with capital letters
- costcentre, env and owner labels

> Label keys and values are lowercase letters, numbers, underscores and hyphens, and a capital letter is refused outright. Agree the label keys once, in lowercase, and enforce them.

### Off the free trial

_Basic, Build it. Sports club, Manchester, 30 staff._

Production has been running on a manager's personal billing account. When the trial credit ran out, the project nearly stopped, and nobody had set a budget.

The brief:

- The company billing account
- A budget with alerts

> If a project's billing account is closed or disabled, its paid services stop. Production belongs on the company billing account, with budgets and alerts.

### Know before the money runs out

_Basic, Build it. Housing charity, London._

Last quarter a batch job looped all weekend, and only the finance director got the budget email. Set up a budget for the two Finance projects that the platform team hears about, and that code can act on.

The brief:

- Counts the two Finance projects only
- A fixed amount, not last month's spend
- A forecasted threshold
- The platform team and the budget-alerts topic are told

> By default only billing admins get budget emails. Add the people who can act, and a topic for code that acts for you.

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

### Only the load balancer gets in

_Basic, Network. Online retailer, London._

The web VMs are moving behind a global external Application Load Balancer. Add the one firewall rule it needs, for the web VMs only, and log what it allows.

The brief:

- In vpc-prod
- Only VMs tagged web
- Only the load balancer's ranges
- HTTPS only, logged

> Load balancer and health check traffic come from Google's documented ranges: allow those, not the internet.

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

### Wake the right person, not everyone

_Basic, Compute. Accountancy practice, London._

Last month the batch VM ran flat out for a whole evening and nobody knew until the morning. Set up an alerting policy that pages on-call for real problems, with a runbook attached.

The brief:

- vm-batch-01 only
- Mean CPU over 15 minutes
- On-call is paged, with documentation

> The documentation field travels with the page: write the first step of the runbook there.

### Patch on Wednesday night, not Monday morning

_Basic, Compute. Accountancy practice, London._

Last month someone patched every VM in the project at once, at lunchtime, and the batch tier fell over. Set up a proper weekly deployment that stops if things go wrong.

The brief:

- VM Manager turned on
- Only VMs labelled patchgroup = finance-wed
- Wednesday 02:00, security updates, restart if needed
- One zone at a time, 10% disruption budget

> Zone-by-zone rollouts with a disruption budget turn a bad patch into a small incident.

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

### A safe first day

_Basic, Identity & PIM. Finance team, London._

Priya starts on Monday. The last starter got the shared password Welcome123! and was copied into the platform admins group by accident.

The brief:

- Her own account on contoso.co.uk
- No shared starter password
- Read access to the archive through a group
- No admin rights

> Copying another user copies their mistakes. Give the groups for the role.

### A service account with a clear job

_Basic, Identity & PIM. Estate agents, Manchester, 90 staff._

A nightly job exports reports to a bucket. It needs its own service account, named and described so that in a year someone still knows what it is for, with access to that one bucket.

The brief:

- A valid ID that names the job
- A description
- Only creates objects in the export bucket

> A service account is an identity for code. Name it for the job, describe it, and grant roles on the one resource it uses.

### No key files in the repository

_Basic, Identity & PIM. Marketing agency, London, 60 staff._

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

### First tickets of the shift

_Basic, Troubleshooting lab. Finance team, London._

Two tickets from Finance: an auditor who cannot be given access, and a batch VM nobody can SSH to since its rebuild. Close both, with evidence.

The brief:

- For each case: find the evidence
- Name the cause
- Fix it, and let the estate prove it

> FAILED_PRECONDITION points at an organisation policy; DENIED in a firewall log names the rule. Read the words before you reach for roles.

## Intermediate (23)

| # | Mission | Where | Client |
|---|---|---|---|
| 1 | In the right folder | Build it | Housing association, Manchester, 300 staff |
| 2 | CVs must never be public | Storage | Recruitment firm, Manchester, 90 staff |
| 3 | Security wants its own key | Storage | Bank, London, 3,000 staff |
| 4 | Seven years, as cheaply as possible | Storage | Finance team, London |
| 5 | Owner, just to open a tunnel | Network | Fintech start-up, London, 120 staff |
| 6 | Private VMs that can still reach Google | Network | Freight forwarder, Manchester, 300 staff |
| 7 | Google APIs on an internal address | Network | Online retailer, London |
| 8 | SSH access that leaves with the person | Compute | Software house, Manchester, 110 staff |
| 9 | Backups and a safety catch | Compute | Car dealership group, London, 600 staff |
| 10 | Boot integrity for the batch server | Compute | Bank, London, 3,000 staff |
| 11 | Backups that survive ransomware | Compute | Accountancy practice, Manchester |
| 12 | A reminder to rotate | Secrets | Logistics firm, Manchester, 500 staff |
| 13 | Reads on the record | Secrets | Insurance broker, London, 180 staff |
| 14 | Keys that cannot be phished | Identity & PIM | Payroll bureau, Manchester |
| 15 | A hostile leaver | Identity & PIM | Platform team |
| 16 | No standing Owner | Identity & PIM | Insurance broker, London |
| 17 | Who can act as the job? | Identity & PIM | University department, London, 400 staff |
| 18 | Editor for an export job | Identity & PIM | Manufacturer, Manchester, 650 staff |
| 19 | Admins that phishing cannot fool | Identity & PIM | Law firm, London |
| 20 | The dashboard viewers can read contracts | Access | Pharmaceutical lab, London |
| 21 | allUsers on the archive | Access | Museum, Manchester |
| 22 | A protected project from the command line | CLI lab | Fintech start-up, London |
| 23 | The database password, kept in London | CLI lab | Payments company, London |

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

### Seven years, as cheaply as possible

_Intermediate, Storage. Finance team, London._

The storage bill grows every month, and the auditors want proof that invoices are kept for seven years and then removed. Write the lifecycle rules, for invoices only.

The brief:

- Invoices only, not the contracts
- Nearline after a month, Archive later
- Deleted after seven years, not before
- Noncurrent versions and failed uploads tidied

> Lifecycle rules are a delete button too: scope them with a prefix.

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

### Google APIs on an internal address

_Intermediate, Network. Online retailer, London._

The security team wants to lock down egress from the batch VMs to a single internal address. Before they do, give Google APIs that address, or the nightly uploads break.

The brief:

- A valid endpoint in vpc-prod
- An address outside every subnet
- Private Google Access on snet-batch
- storage.googleapis.com resolves to the endpoint

> Endpoints for Google APIs need three things: a free internal address, Private Google Access for VMs without external IPs, and DNS that points the usual names at them.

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

### Backups that survive ransomware

_Intermediate, Compute. Accountancy practice, Manchester._

The cyber insurer's questionnaire asks: could an attacker with Owner on the project delete your backups? For the batch server, make the honest answer no.

The brief:

- A vault in the VM's region
- No deletion in the first 30 days, locked
- Only your organisation's workloads
- 30 days of daily and a year of monthly backups

> A backup vault's minimum enforced retention binds everyone, Owner included. Lock it so nobody can lower it later.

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

### Keys that cannot be phished

_Intermediate, Identity & PIM. Payroll bureau, Manchester._

Two Finance accounts were taken over last year with codes sent by text message. New starters should land in the right unit, use a security key, and get access only through groups.

The brief:

- In the /Finance unit
- 2-Step Verification enforced
- Security keys only
- No roles granted to her directly

> Settings follow the organisational unit, and a security key cannot be phished the way a code can.

### A hostile leaver

_Intermediate, Identity & PIM. Platform team._

Sam had admin access to the production projects and left angry at 15:00. HR wants confirmation by 16:00 that every way back in is closed.

The brief:

- He cannot sign in
- gcloud on his laptop is cut off
- His roles are gone, not just hidden
- Keys he made are deleted

> Suspending keeps his data but leaves his IAM bindings in place: remove them, so restoring the account by mistake brings nothing back.

### No standing Owner

_Intermediate, Identity & PIM. Insurance broker, London._

The auditors found four engineers with permanent Owner on the production project. Replace it with access on request: a reason each time, a short grant, and one group to keep up to date.

The brief:

- The standing Owner bindings go
- A reason with every request
- Grants of four hours or less
- Requesters managed as a group

> Privileged Access Manager grants roles for a while, then removes them itself. A request nobody answers expires after 24 hours.

### Who can act as the job?

_Intermediate, Identity & PIM. University department, London, 400 staff._

Developers have Service Account User on the export job's account, so they can run anything as it. Someone then added the whole domain "to save time".

The brief:

- Not the whole domain
- Not the developers
- Platform-Admins only

> Service Account User is as powerful as the account itself. Grant it on the one service account, to the few people who deploy it.

### Editor for an export job

_Intermediate, Identity & PIM. Manufacturer, Manchester, 650 staff._

The export job only ever writes files to one bucket, but its service account has Editor on the project.

The brief:

- Only creates objects in the export bucket

> The IAM recommender shows permissions a principal has not used in the last 90 days. Use it to shrink broad roles safely.

### Admins that phishing cannot fool

_Intermediate, Identity & PIM. Law firm, London._

A firm down the road lost its Google Cloud organisation to a phishing page that relayed sign-in codes. Everyone here has enrolled in 2-Step Verification. Enforce it, and make the admins use security keys.

The brief:

- Enforced for everyone
- A week for new starters to enrol
- No codes by text or call
- gcp-admins: security keys only, no trusted devices

> Group settings override organisational units. Give admins the strongest method, and give new starters time to enrol.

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

## Advanced (19)

| # | Mission | Where | Client |
|---|---|---|---|
| 1 | Secure by default, on an older organisation | Build it | Fintech start-up, London, 120 staff |
| 2 | Data stays in the UK | Build it | Insurance group, Manchester |
| 3 | Two years of evidence | Build it | Building society, Manchester |
| 4 | Viewers are not readers | Storage | Pharmaceutical lab, London, 400 staff |
| 5 | Ready for the data protection audit | Storage | Law firm, London, 220 staff |
| 6 | Seven years, unalterable | Storage | Investment firm, Manchester |
| 7 | No external IPs, ever | Network | Healthcare provider, London, 2,000 staff |
| 8 | A network the regulator will sign off | Network | Payments company, London, 250 staff |
| 9 | Assume the app gets owned | Compute | E-commerce firm, London, 280 staff |
| 10 | Residency, rollback and least privilege | Secrets | Payments company, London, 250 staff |
| 11 | A key Finance controls | Secrets | Insurance group, Manchester |
| 12 | Approval and least privilege | Identity & PIM | Pharmaceutical company, Manchester |
| 13 | Keyless, and staying that way | Identity & PIM | Fintech start-up, London, 120 staff |
| 14 | No more key files, for anyone | Access | Fintech start-up, London |
| 15 | Edit, but never delete | Access | Retail chain, London |
| 16 | Everything granted at the organisation | Access | Retail group, London |
| 17 | A private VM admins can still reach | CLI lab | Freight forwarder, Manchester |
| 18 | Share one file, then get one back | CLI lab | Law firm, London |
| 19 | The month-end run | Troubleshooting lab | Payments team, Manchester |

### Secure by default, on an older organisation

_Advanced, Build it. Fintech start-up, London, 120 staff._

The company's Google Cloud organisation was created in 2021, before secure-by-default policies existed. A penetration test found a service account key in a public repository. The new Finance project must not repeat any of it.

The brief:

- No service account keys
- Resources only in the UK
- Uniform bucket access enforced
- The project cannot be deleted by one command

> Organisations created since May 2024 get several of these constraints by default. Older ones must set them: check with gcloud resource-manager org-policies list.

### Data stays in the UK

_Advanced, Build it. Insurance group, Manchester._

The regulator has asked how the group stops data leaving the UK. Make it a rule that every workload project inherits, without touching the Sandbox.

The brief:

- Set on the Workloads folder
- Overrides and replaces the parent
- Only locations in the UK

> Set guardrails on folders: projects inherit them the moment they are created.

### Two years of evidence

_Advanced, Build it. Building society, Manchester._

The auditors asked who granted an IAM role 14 months ago, and the project's own logs only go back 400 days. Make sure every project's audit logs are kept for two years where project owners cannot touch them.

The brief:

- A sink at the organisation, children included
- Audit logs only
- Writes to sec-logging-prod
- Two years, locked

> An aggregated sink copies every project's logs as they arrive, including projects created later.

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

### Seven years, unalterable

_Advanced, Storage. Investment firm, Manchester._

The regulator's inspection is next month, and they will ask how you stop an insider, even a project Owner, deleting invoices. Show them a lock nobody can undo.

The brief:

- A bucket retention policy of seven years
- The clock starts when an invoice is written
- The policy locked

> Bucket Lock is permanent: you can lengthen a locked policy, never shorten or remove it.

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

### A key Finance controls

_Advanced, Secrets. Insurance group, Manchester._

The auditors want proof that Finance, not Google, controls the key protecting the invoice archive, and that it rotates every 90 days.

The brief:

- A key ring in the bucket's location
- A symmetric key rotated every 90 days
- The Cloud Storage service agent can use it
- The bucket's default key

> Keys live where the data lives. Grant the service agent, not people, the right to encrypt with them.

### Approval and least privilege

_Advanced, Identity & PIM. Pharmaceutical company, Manchester._

The entitlement grants Owner on the whole Finance folder, and engineers approve each other. The security lead wants a team lead to approve, only the roles a server fix needs, and only on the production project.

The brief:

- Granted on the project only
- Narrow roles, not Owner
- Team leads approve, with a reason

> A grant inherits downwards like any IAM role: create the entitlement as low in the hierarchy as the job allows.

### Keyless, and staying that way

_Advanced, Identity & PIM. Fintech start-up, London, 120 staff._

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

### The month-end run

_Advanced, Troubleshooting lab. Payments team, Manchester._

Month end is close and two parts of the payment run have broken: a rebuilt VM cannot read its secret, and the export is blocked since the data perimeter went live. Fix both without weakening anything.

The brief:

- The VM reads its secret as its own service account
- The export crosses the perimeter, and nothing else does

> The principal in a denial tells you who Google Cloud thinks is calling, and the violation reason tells you why. Both beat guessing.

## Expert (8)

| # | Mission | Where | Client |
|---|---|---|---|
| 1 | Guardrails first, then the bucket | Build it + Storage | Architects, London |
| 2 | Guardrails that hold | Build it + Access | Retail chain, London |
| 3 | Capstone: the Finance archive, end to end | Build it + Storage + Network + Compute | Finance director, London |
| 4 | A VM nobody can reach from the internet | Network + Compute | Accountancy practice, London |
| 5 | A secret only the export job can read | Secrets + Identity & PIM | Payroll bureau, Manchester |
| 6 | Not one service account key | Identity & PIM + Build it | Fintech start-up, Manchester |
| 7 | Elevation that leaves with the leaver | Identity & PIM | Insurance broker, London |
| 8 | Elevation, leavers and recovery, from the command line | CLI lab | Platform team |

### Guardrails first, then the bucket

_Expert, Build it + Storage. Architects, London._

Last time a bucket was made in the wrong country with ACLs nobody understood. This time put the organisation policies on the project first, then build a bucket that passes every check.

The brief:

- Resource locations restricted
- Uniform bucket-level access enforced for the project
- A bucket that passes every check

> A policy turns a good habit into the only option: the next bucket cannot be made in the wrong place, whoever makes it.

### Guardrails that hold

_Expert, Build it + Access. Retail chain, London._

The production project goes live tomorrow. Every guardrail must be on, the access estate must hold nothing dangerous, and only the platform engineers may delete anything in the Finance folder.

The brief:

- Every landing check passes
- Nothing red in the access estate
- The deny policy on the Finance folder

> An IAM deny policy overrides any allow: it is the backstop for the role someone grants by mistake next year.

### Capstone: the Finance archive, end to end

_Expert, Build it + Storage + Network + Compute. Finance director, London._

Everything you have learnt in one build: the project, the bucket for the contracts, the network and the batch server. The auditors will read every check.

The brief:

- Every project check passes
- Every bucket check
- Every network check
- Every server check

> This is the job: four screens, dozens of decisions, and every one of them on the record.

### A VM nobody can reach from the internet

_Expert, Network + Compute. Accountancy practice, London._

A batch server for Finance on a new network. The penetration testers start on Monday and expect to find nothing listening on the internet, yet the VM must still reach Cloud Storage and its updates.

The brief:

- Every server check passes
- SSH only through IAP
- Cloud NAT and Private Google Access

> No external IP, SSH through IAP, Private Google Access for Google APIs and Cloud NAT for everything else.

### A secret only the export job can read

_Expert, Secrets + Identity & PIM. Payroll bureau, Manchester._

The export job's database password must live in Secret Manager, stay in the country, rotate on a schedule, and be readable by the job's own keyless service account and nobody else.

The brief:

- A secret that passes every check
- A service account that passes every check

> Secret Accessor on one secret for one service account: the job reads exactly one value, and so does nobody else.

### Not one service account key

_Expert, Identity & PIM + Build it. Fintech start-up, Manchester._

A key for the export job was found in a public repository. Rebuild the service account so the job needs no key at all, then make sure nobody in the project can ever create one again.

The brief:

- A service account that passes every check
- The organisation policy against service account keys

> Workload Identity Federation swaps the pipeline's own short-lived token for a Google one. With no key, there is nothing to leak.

### Elevation that leaves with the leaver

_Expert, Identity & PIM. Insurance broker, London._

Raj could request production admin, and leaves today. Make the entitlement follow a group, so the leaver process removes it, then close every door Raj had.

The brief:

- Requesters managed as a group
- Nothing red on the entitlement
- Every leaver check passes, including his grants

> Just-in-time access is only as good as the list of who may ask. Keep it in a group that the joiner and leaver process maintains.

### Elevation, leavers and recovery, from the command line

_Expert, CLI lab. Platform team._

The platform team is moving to scripts. Prove three hard ones: create the break-fix entitlement from reviewed YAML, find every role a leaver still holds, and restore a deleted contract.

The brief:

- The entitlement created
- Every binding for the leaver found
- The deleted contract restored

> Entitlements as code, searches across the whole organisation, and soft delete as the undo button.

