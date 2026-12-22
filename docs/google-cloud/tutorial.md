# 8/24 Elite Cloud Admin Lab: the Google Cloud tutorial, from no experience to expert

Names follow the UK version of the lab (London, europe-west2, contoso.co.uk). Switch the lab to the US for us-east1 names.

Five stages. Each one says what you will be able to do, then what to read, build, fix and type. In the lab the Tutorial tab ticks things off as you go and always shows the next thing to do. [Back to the Google Cloud track](README.md).

## 1. No experience

Never used a cloud console? Start here: plain-English basics, then six guided lessons that tell you exactly what to click and what to type.

**By the end of this stage you can** explain regions, projects and folders in plain English, and build your first project, bucket, VPC network and VM by following the steps.

### The basics, in twelve steps

**1. What a cloud admin does.** A Google Cloud administrator builds the places workloads live, keeps the data in them safe, decides who gets in, and keeps the bill and the risks in check. If you have done service desk work, you already know half of it: users, groups, permissions and tickets.

> Think of it like this: Moving from support to infrastructure is like going from fixing people's keys to deciding which doors the building has.

- Google runs the hardware; you run identities, access, data and configuration.
- The more managed the service, the more Google does, but identity and data are always yours.
- Your main tools: the Google Cloud console, the gcloud CLI, the Google Admin console for people, and organisation policies.

**2. Regions and zones.** A region is a place on the map, such as London (europe-west2). Inside it, zones such as europe-west2-a are separate failure domains. Where you put data, and how many copies, decides what failures it survives.

> Think of it like this: Spare keys: one in your pocket (one datacentre), one at a neighbour's (another zone), one with family in another city (another region).

- A regional bucket keeps its data across zones in that region.
- Dual-region and multi-region buckets add copies in another region, which may not be in the same country.
- Laws and contracts can limit which regions you may use: check before you build.

**3. The hierarchy.** Google Cloud organises everything in a tree: the organisation, folders and projects. Policies and access set at one level apply to everything below it, so where you create something matters as much as how.

> Think of it like this: Floors, offices and desks: a fire rule for the whole building applies to every office, and a key to a floor opens every office on it.

- Folders organise projects by team or environment, and can nest.
- A project is the boundary for billing, APIs and access: keep production in its own.
- There is no level inside a project: labels do that job.

**4. Naming and tagging.** Many names in Google Cloud are permanent, and some are global and public: project IDs and bucket names. Labels are how billing reports and automation know what something is and who pays.

> Think of it like this: Labelling boxes before you move house: you can do it later, but you will not.

- Use a standard: workload, environment and country, as in fin-archive-prod-uk.
- Never put secrets or personal data in names.
- Label keys and values must be lowercase.

**5. Identities: people, groups and workloads.** Every request in Google Cloud comes from a principal. People have Cloud Identity accounts on your domain, with 2-Step Verification; workloads get service accounts, with no keys to leak.

> Think of it like this: Staff badges from one security desk, team badges for whole departments, and separate badges for the robots that work nights.

- Grant Google groups, not individuals.
- Workloads: attached service accounts or Workload Identity Federation, never key files.
- 2-Step Verification for everyone, and a few super admins kept for emergencies.

**6. Roles and scopes.** Access in Google Cloud is always three things: who, which role, and on what resource. The higher up the hierarchy, the more it reaches, including projects created later.

> Think of it like this: A key (the role) that works on one door, one floor or the whole building (the scope).

- Start narrow: the bucket or project, not the folder or organisation.
- Owner and Editor are for almost nobody: use predefined roles.
- Review and remove access that is no longer needed: IAM Recommender helps.

**7. Managing it versus reading it.** Managing a VM is a different job from reading the data it can reach. Anyone who can act as a VM's service account can use everything that service account can, which quietly bridges the two.

> Think of it like this: The building manager can change the locks without being allowed to read the post. Unless the master key is hanging on the wall.

- Compute Instance Admin manages VMs; Storage Object Viewer reads objects.
- Service Account User lets someone act as the service account, and use all its access.
- Grant Service Account User on one service account, to the few who need it.

**8. Kinds of storage.** Three kinds cover almost everything: Cloud Storage for files and archives, Filestore for shared drives, and Persistent Disk or Hyperdisk for servers.

> Think of it like this: A warehouse of labelled boxes (object), a shared filing cabinet (file share), and the drawer in your own desk (disk).

- Cloud Storage has classes: Standard, Nearline, Coldline and Archive, or Autoclass to pick for you.
- Filestore shares mount over NFS.
- Persistent Disk and Hyperdisk attach to VMs, zonal or regional.

**9. The five locks on storage.** Most cloud data leaks are a setting, not a hacker. Five locks for a Cloud Storage bucket: public access prevention, IAM only, a network perimeter, encryption you control when needed, and a way to undo mistakes.

> Think of it like this: Shutting the window, using badges instead of a key under the mat, a door only from inside, a safe, and photocopies.

- Turn each lock on in the widget and watch who can still reach the data.
- A signed URL shares one file without opening the bucket.
- Soft delete and versioning are your undo button.

**10. Signing in, and admin on demand.** People sign in to Google Cloud with their Google account on your domain: a password, then 2-Step Verification. Admin rights are granted only when needed, with Privileged Access Manager.

> Think of it like this: A staff badge and a signing-out book: the badge gets you into the building; for the vault you sign the book, a supervisor nods, and the key comes back by five.

- 2-Step Verification enforced for every person, with security keys for admins.
- Privileged Access Manager grants roles for a few hours, with a reason and an approver.
- Suspending an account signs it out everywhere.

**11. Guardrails.** Guardrails are rules no role can break: organisation policies, liens and budgets. They catch the mistakes access control cannot.

> Think of it like this: The fire code: it applies to every tenant in the building, whatever their lease says.

- Keep data in the right country with resource locations.
- Block public buckets and service account keys across the organisation.
- Budgets alert you; they do not stop spending.

**12. The admin's week.** Day to day, the job is requests done safely and checks done on time. The Day to day tab has Google Cloud runbooks for the common ones; this is the rhythm around them.

> Think of it like this: A pilot's checklist: not because they forget how to fly, but because the day they skip it is the day it matters.

- Daily: the queue and the alerts.
- Weekly: exposure, costs, old keys.
- Monthly and quarterly: restores, expiries and access reviews.

### Six guided lessons

In the lab each lesson opens the right tab with a lesson bar at the top: the step to do now, a tip, and a "Show me this step" button that fills it in for you.

#### Lesson 1: Create your first project

_In the Build it tab._ In Google Cloud almost everything lives in a project. Create the one Finance's archive will live in, with guardrails from the first minute.

1. New project: name it Finance Archive Prod, with the project ID fin-archive-prod-uk. _The ID is permanent, and can never be reused, even after the project is deleted._
2. Put it in the Finance folder, on the company billing account. _The folder decides which policies and access it inherits._
3. Labels page: remove the bad label and add the three lowercase ones. _Label keys and values must be lowercase._
4. Organisation policies page: resource locations, no service account keys, and uniform bucket-level access.
5. Protection and cost page: a lien against deletion, and a budget alert.
6. Open Review + create and press Create. _If Create is greyed out, a red problem is left: press Fix next to it._

> What you learnt: A project in the right folder, billed and labelled properly, with policies that stop the worst mistakes before anyone makes them.

#### Lesson 2: Create your first bucket

_In the Storage tab._ Cloud Storage keeps files as objects in buckets. Build one for Finance's signed contracts that can never be made public.

1. Get started: name it contoso-fin-archive-prod-uk, and add the labels. _Bucket names are global and public: keep secrets and personal data out of them._
2. Location page: London (europe-west2).
3. Storage class page: Autoclass. _Autoclass moves objects to cheaper classes as they cool, and back when they are read._
4. Access control page: public access prevention, uniform access, and remove the project-wide convenience bindings.
5. Data protection page: soft delete for 14 days, and object versioning.
6. Open Review + create and press Create.

> What you learnt: Never public, readable only by the people with a role on it, and recoverable after a mistake.

#### Lesson 3: Create your first VPC network

_In the Network tab._ A VPC network is global in Google Cloud, with subnets in the regions you choose. Build one where admins come in through IAP and servers have no external addresses.

1. Name it vpc-finance-prod, in custom subnet mode. _Automatic mode creates a subnet in every region, with ranges that clash later._
2. Subnets page: one subnet in London, with Private Google Access and flow logs.
3. Firewall rules page: SSH only from IAP, plus internal traffic. Untick SSH and RDP from the internet.
4. Give admins IAP-secured Tunnel User, not Owner.
5. Routing and NAT page: Cloud NAT, and the policy that blocks external IPs.
6. Open Review + create and press Create.

> What you learnt: No external IPs, SSH through IAP and a controlled way out with Cloud NAT.

#### Lesson 4: Create your first VM

_In the Compute tab._ Build the Finance batch server: right-sized, private, with its own service account, and backed up.

1. Machine configuration: name it vm-finance-batch-01, and pick n2-standard-4.
2. OS and storage page: Ubuntu 24.04 LTS.
3. Networking page: no external IP.
4. Security page: Secure Boot, its own service account, OS Login, and block project-wide SSH keys. _The default service account with full scope lets any process on the VM act for the project._
5. Data protection page: daily snapshots, deletion protection and the labels.
6. Open Review + create and press Create.

> What you learnt: Its own identity, no external IP, SSH through IAM and a snapshot every day.

#### Lesson 5: Give access the right way

_In the Access tab._ In Google Cloud a role binding is who, which role, and on what. Fix a messy estate one binding at a time, and watch the grid change as you go.

1. group:web-developers has Editor on the production project: remove it with the cross. _Editor is a basic role with thousands of permissions._
2. group:platform-engineers has Editor on the whole Finance folder: remove it, and give it Storage Admin on the project instead.
3. group:finance-analysts has Viewer on the project: remove it, and give it Storage Object Viewer on the bucket. _Pick who, the role and the resource in the form under the tree, then press Add._
4. Turn off the bucket's convenience bindings. _Otherwise every Viewer of the project can read the contracts._
5. Enforce the organisation policy that blocks service account keys.
6. Check that nothing red is left in the risk list.

> What you learnt: Predefined roles, not basic ones, granted to groups on the smallest resource that works.

#### Lesson 6: Your first commands

_In the CLI lab tab._ gcloud does the same jobs as the console, faster and the same way every time. Two commands to start: point at the right project, then give a group read access to a bucket.

1. Task "Point gcloud at the project": type the command in the terminal and press Run. _Stuck? Press Hint, or Show the answer and type it in yourself._
2. Pick the task "Let Finance read the bucket", and run it. _Bindings on the bucket reach only that bucket._

> What you learnt: gcloud config set project, then a binding on the bucket itself: the narrowest grant that does the job.

## 2. Basic

You can find your way round. Now do the everyday jobs on your own, with the checks to guide you.

**By the end of this stage you can** build each of those again without help, give people the right access, run your first gcloud commands and fix simple faults.

**Read** ([academy notes](academy.md)): The cloud model, regions and the hierarchy; Identity: people, groups and workload identities; Access control: role, scope and inheritance; Storage services, redundancy and cost; Day-to-day operations.

**Build** ([missions](missions.md)): A project ID you will live with; Labels billing can read; Off the free trial; Know before the money runs out; A bucket that stays in the UK; Pay less for old files; Multi-region is not the answer; Custom mode, not automatic; SSH open to the world; Only the load balancer gets in; Your first Compute Engine VM; Not the default service account; Wake the right person, not everyone; Patch on Wednesday night, not Monday morning; Your first secret in Secret Manager; Developers cannot read production passwords; A safe first day; A service account with a clear job; No key files in the repository; Goodbye, Editor; Key Admin is not a developer role; Finance can read, nothing is lost; Swap Editor for something smaller; First tickets of the shift.

**Fix** ([fault tickets](fault-tickets.md)): Bucket creation refused; A project was deleted by mistake; The batch job cannot reach Cloud Storage; The Cloud Run service cannot read its secret.

**Troubleshoot** ([troubleshooting lab](troubleshooting.md)): The auditor cannot be given access to the bucket; SSH through IAP times out on the batch VM.

**Type** ([command line](cli.md)): Point gcloud at the project; Let Finance read the bucket; Remove a basic role; Keep old versions.

## 3. Intermediate

You can build. Now choose well, and run the day to day.

**By the end of this stage you can** choose locations, firewall rules and roles well, handle joiners and leavers in Cloud Identity, keep secrets in Secret Manager, and do routine jobs from the command line.

**Read** ([academy notes](academy.md)): Storage security: the five locks; Guardrails and cost control; Google Cloud from the top: organisation, folders and projects; VPC networking: firewall rules, IAP, Cloud NAT; Compute Engine and Secret Manager; Troubleshooting in Google Cloud: evidence first.

**Build** ([missions](missions.md)): In the right folder; CVs must never be public; Security wants its own key; Seven years, as cheaply as possible; Owner, just to open a tunnel; Private VMs that can still reach Google; Google APIs on an internal address; SSH access that leaves with the person; Backups and a safety catch; Boot integrity for the batch server; Backups that survive ransomware; A reminder to rotate; Reads on the record; Keys that cannot be phished; A hostile leaver; No standing Owner; Who can act as the job?; Editor for an export job; Admins that phishing cannot fool; The dashboard viewers can read contracts; allUsers on the archive; A protected project from the command line; The database password, kept in London.

**Fix** ([fault tickets](fault-tickets.md)): Cannot make a bucket public for a supplier; A vendor tool wants a service account key; SSH through IAP fails for every VM; The grant request expired, and nobody saw it.

**Troubleshoot** ([troubleshooting lab](troubleshooting.md)): Batch VMs cannot download the vendor's update; The pipeline cannot create a service account key.

**Type** ([command line](cli.md)): Create the project in the Finance folder; Create a private bucket; Protect the project from deletion; Let IAP reach the VMs for SSH; Keep a secret in one region.

**Run the day to day** ([runbooks](runbooks.md)): A new starter needs read access to the Finance archive; A leaver: remove all their access today; Storage was made public: find it and fix it; Restore a deleted file; Share one file with an auditor for three days; Quarterly access review: who has admin?; Create a new environment for a project; A budget alert fired: what is costing money?; Elevate for a change: admin rights just in time; Who deleted it? Find it in the audit log.

## 4. Advanced

You design and defend.

**By the end of this stage you can** set organisation policies, go keyless with Workload Identity Federation, use customer-managed keys, run Privileged Access Manager, and handle incidents.

**Read** ([academy notes](academy.md)): Privileged access: Privileged Access Manager; IAM in Google Cloud: roles, service accounts and federation.

**Build** ([missions](missions.md)): Secure by default, on an older organisation; Data stays in the UK; Two years of evidence; Viewers are not readers; Ready for the data protection audit; Seven years, unalterable; No external IPs, ever; A network the regulator will sign off; Assume the app gets owned; Residency, rollback and least privilege; A key Finance controls; Approval and least privilege; Keyless, and staying that way; No more key files, for anyone; Edit, but never delete; Everything granted at the organisation; A private VM admins can still reach; Share one file, then get one back; The month-end run.

**Fix** ([fault tickets](fault-tickets.md)): A Viewer downloaded a contract; A web server could have deleted the database; A restored account came back as an admin.

**Troubleshoot** ([troubleshooting lab](troubleshooting.md)): The rebuilt batch VM cannot read its secret.

**Type** ([command line](cli.md)): Share one file for three days; Restore a deleted contract; Create a VM with no external IP.

## 5. Expert

You put it all together, and can prove it.

**By the end of this stage you can** deliver builds that span several screens, do the hardest jobs from the command line, design for an audit, and answer senior interview questions about Google Cloud.

**Read** ([academy notes](academy.md)): Expert: build it as if the auditors are watching.

**Build** ([missions](missions.md)): Guardrails first, then the bucket; Guardrails that hold; Capstone: the Finance archive, end to end; A VM nobody can reach from the internet; A secret only the export job can read; Not one service account key; Elevation that leaves with the leaver; Elevation, leavers and recovery, from the command line.

**Fix** ([fault tickets](fault-tickets.md)): Grant approved, SSH still refused.

**Troubleshoot** ([troubleshooting lab](troubleshooting.md)): The export broke when the data perimeter went live.

**Type** ([command line](cli.md)): Create the break-fix entitlement; Find every role a leaver still holds.

**Prove it in an interview** ([questions](interview-questions.md)): How would you design a Google Cloud organisation for twenty application teams? How do you roll out an organisation policy without breaking things? How do you prove to an auditor who had admin access last quarter?

