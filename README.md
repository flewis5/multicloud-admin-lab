# 8/24 Elite Cloud Admin Lab

An interactive lab for the administration side of the cloud, written for IT engineers moving into infrastructure from service desk and 2nd or 3rd line support, and for anyone starting from nothing.

**Pick one cloud and master it.** Azure, Google Cloud and AWS each have their own track, complete on its own: a tutorial from no experience to expert, video tutorials, console screens, privileged access, a troubleshooting lab, missions, fault tickets, the command line, runbooks, a searchable handbook, academy modules and interview questions. Nothing in a track mentions or needs the other two clouds, and there are no cross-cloud integrations to set up: Azure uses Microsoft Entra ID, Google Cloud uses Cloud Identity, and AWS uses IAM Identity Center's own directory. Specialise first and go deep, rather than knowing a little about all three. You can switch track at any time, and your progress in each is kept separately.

It is one self-contained web page: open `index.html` in a browser, host it on GitHub Pages, or run it from a USB stick. Nothing connects to a cloud or a tenant.

**Try it:** [flewis5.github.io/multicloud-admin-lab](https://flewis5.github.io/multicloud-admin-lab/)

![Pick your track](docs/img/start.png)

## From no experience to expert

The Tutorial tab is the guide through each track. It has five stages, says what you will be able to do at the end of each, and always shows the next thing to do.

| Stage | What you do |
|---|---|
| No experience | Twelve plain-English basics, then six guided lessons: your first resource group, project or account, storage, network and server, then access and your first commands. A lesson bar sits on top of the tab you work in, with the step to do now, a tip, and a "Show me this step" button that fills it in for you. |
| Basic | Do the everyday jobs on your own: build, give the right access, first commands, simple faults. |
| Intermediate | Choose well, and run the day to day: joiners and leavers, secrets, network rules, ten runbooks. |
| Advanced | Design and defend: guardrails at the top of the hierarchy, keyless identities, your own keys, privileged access, incidents. |
| Expert | Builds that span several screens, the hardest command-line jobs, designs that pass an audit, and senior interview questions. |

![The tutorial](docs/img/tutorial.png)

![A guided lesson](docs/img/lesson.png)

## The three tracks

| | Azure | Google Cloud | AWS |
|---|---|---|---|
| Guided lessons for beginners | 6 | 6 | 6 |
| Missions (basic, intermediate, advanced, expert) | 74 (24, 23, 19, 8) | 74 (24, 23, 19, 8) | 74 (24, 23, 19, 8) |
| Simulated console screens | 20 | 21 | 21 |
| Fault tickets | 14 | 12 | 12 |
| Troubleshooting lab cases | 6 | 6 | 6 |
| Video tutorials | 46 | 45 | 45 |
| Handbook sections | 14 | 14 | 14 |
| Checked CLI tasks | 14 with `az` | 14 with `gcloud` | 14 with `aws` |
| Academy modules | 14 | 14 | 14 |
| Interview questions | 36 | 36 | 36 |

Each track covers the same day-to-day jobs in its own cloud's terms:

| Area | Azure | Google Cloud | AWS |
|---|---|---|---|
| Build it | Resource group, tags, policy, locks, budget | Project, folder, labels, organisation policies, lien | Account, OU, SCPs, root access, budget |
| Storage | Storage account | Cloud Storage bucket | S3 bucket |
| Network | Virtual network, NSG, Bastion, NAT gateway, private endpoint | VPC, firewall rules, IAP, Cloud NAT, Private Google Access | VPC, subnets, security group, NAT gateway, S3 endpoint |
| Compute | Virtual machine: Trusted launch, backup, Update Manager | Compute Engine: Shielded VM, service account, OS Login, snapshots | EC2: Session Manager, IMDSv2, EBS encryption, AWS Backup |
| Secrets | Key Vault: RBAC, purge protection, logs | Secret Manager: replication, rotation, audit logs | Secrets Manager: KMS key, resource policy, rotation |
| Joiners and leavers | Microsoft Entra ID: new starter, leaver | Cloud Identity in the Google Admin console: new starter, leaver | IAM Identity Center directory: new starter, leaver |
| Privileged access | Privileged Identity Management: eligible Owner, activation, approval | Privileged Access Manager: entitlements, grants, approval | Temporary elevated access with TEAM, AWS's open-source solution |
| Workload identity | Managed identities | Service accounts and Workload Identity Federation | IAM roles |
| Access | Azure RBAC | Google Cloud IAM | AWS IAM and SCPs |

## Video tutorials

The Videos tab plays tutorials right in the page, drawn from the lab's own data, so they follow your track and your country and never go out of date. Nothing is downloaded or streamed.

| Kind | Azure | Google Cloud | AWS | What you see |
|---|---|---|---|---|
| Explainers | 6 | 6 | 6 | An animated diagram for one idea: the hierarchy, access, networking, storage, privileged access, servers. |
| Walkthroughs | 20 | 21 | 21 | Every console screen, set up click by click from its defaults, with why each setting matters. |
| Fix-it videos | 20 | 18 | 18 | Every fault ticket and troubleshooting case: the evidence, the cause, the fix in the console and on the command line. |

Each video has chapters, captions, a transcript, speeds from half to double, and an optional voice-over read by your device's text to speech. Watch buttons sit on every console screen, ticket, case and academy module.

![A video tutorial](docs/img/videos.png)

## Troubleshooting lab

Six real faults per cloud, from Basic to Expert, on a simulated estate. Each case has the user's ticket and a toolkit: logs, the console's settings, network rules and routes, who has access, the output of commands in the cloud shell, and an error lookup. Find the line that explains the fault, name the cause, choose the fixes (and none that would make things worse), then watch the estate prove it with new log lines and changed settings.

| | Azure | Google Cloud | AWS |
|---|---|---|---|
| Logs | Activity log, Microsoft Entra sign-in logs, resource logs, boot diagnostics | Admin Activity and Data Access audit logs, firewall logs, serial port output | CloudTrail, VPC Flow Logs, EC2 system log, SSM Agent log |
| Example cases | A data role missing after a storage move; a deny-all NSG rule that blocks Bastion; private subnets with no NAT gateway; a deny policy on locations; Key Vault moved to Azure RBAC; a private endpoint defeated by DNS | An outside auditor and domain restricted sharing; a missing IAP firewall tag; Cloud NAT not serving a subnet; no service account keys allowed; a VM rebuilt with the default service account; a VPC Service Controls perimeter | An object ARN missing from a policy; Session Manager with no instance profile; a NAT gateway in a private subnet; a region SCP; a KMS key policy; a bucket policy that locks everyone out |

![The troubleshooting lab](docs/img/trouble.png)

## Handbook

A searchable reference for each cloud, to keep open while you work: consoles and addresses, a command-line cheat sheet, the hierarchy and where rules attach, which role for which job, network numbers, storage options, where to look, error codes, limits, troubleshooting playbooks, naming standards, recent changes, handy tricks and a glossary. One search covers the handbook, the fault tickets and the runbooks, and the whole handbook downloads as Markdown.

![The handbook](docs/img/handbook.png)

## Privileged access

Every track teaches admin rights on demand rather than standing admin, with a console screen, missions at intermediate, advanced and expert level, fault tickets, troubleshooting cases, an academy module, interview questions and a runbook:

- **Azure:** Privileged Identity Management. Make a group eligible for Owner instead of active, require MFA or an authentication context, a reason and a ticket on activation, add approvers, set expiry on assignments, notify security, and review who is eligible.
- **Google Cloud:** Privileged Access Manager. An entitlement with a group of requesters, the narrowest roles, a maximum grant time, justification, approvers and notifications, then requesting a grant for a change.
- **AWS:** IAM Identity Center has no built-in just-in-time switch, so the track uses TEAM (temporary elevated access management), the open-source solution from AWS: eligibility and approver policies, a narrow permission set, short windows and an audit trail.

![Privileged Identity Management](docs/img/identity-pim.png)

![Privileged Access Manager](docs/img/identity-pam.png)

## What is inside

| Tab | What you do |
|---|---|
| Start | Pick your track, then follow your path through it, with the building analogy, what you need to practise for real, and the five levels. |
| Tutorial | Five stages from no experience to expert, with the next thing to do always at the top. |
| Videos | Explainers, a walkthrough of every console screen, and a fix-it video for every ticket and troubleshooting case, with captions and an optional voice-over. |
| Basics | Twelve short steps in plain English for your cloud, each with an analogy and something to try: shared responsibility, regions and zones, the hierarchy, naming, identities, scope, managing versus reading data, storage types, the five storage locks, signing in and admin on demand, guardrails and the admin's week. |
| Build it, Storage, Network, Compute, Secrets, Identity & PIM | Simulated set-up screens using the console's own wizard pages and setting names. They start on real defaults and some unsafe choices: fix them against the brief, create, then test what you built against scenarios such as an internet scan, ransomware, a leaver, a phished session or a month-end bill. |
| Access | Assign roles on your cloud's hierarchy, switch guardrails on, and read a matrix of what each person can really do, with the reason for every answer. |
| CLI lab | Fourteen checked tasks, from pointing the CLI at the right place to guardrails and privileged access from the command line. |
| Troubleshooting lab | Six real faults per cloud: read the logs, settings, rules and access, find the evidence, name the cause, fix it and prove it. |
| Handbook | The searchable reference for your cloud, from consoles and commands to error codes, limits and playbooks. |
| Day to day | Ten runbooks for the requests that fill an infrastructure engineer's week, plus the daily, weekly, monthly and quarterly checks. |
| Missions | Sixty-two client briefs, checked live as you work, with hints and worked solutions, plus fault tickets to diagnose: 14 for Azure, 12 each for Google Cloud and AWS. |
| Academy and Interviews | Fourteen modules with quizzes, and thirty-six interview questions with model answers. |

Regions, domains, money and names follow the country you pick: **UK** (UK South, London, eu-west-2, contoso.co.uk, pounds) or **US** (East US, us-east1, us-east-1, contoso.com, dollars). There is a background colour setting, the page follows your device's light or dark mode, and it works on a phone.

![A mission brief](docs/img/missions.png)

![The access checker](docs/img/access.png)

![The CLI lab](docs/img/cli.png)

## Documents

One folder per cloud, each complete on its own:

| | Azure | Google Cloud | AWS |
|---|---|---|---|
| Start here | [README](docs/azure/README.md) | [README](docs/google-cloud/README.md) | [README](docs/aws/README.md) |
| Tutorial, with the lessons step by step | [tutorial](docs/azure/tutorial.md) | [tutorial](docs/google-cloud/tutorial.md) | [tutorial](docs/aws/tutorial.md) |
| Every screen, setting by setting | [console guide](docs/azure/console-guide.md) | [console guide](docs/google-cloud/console-guide.md) | [console guide](docs/aws/console-guide.md) |
| Missions | [missions](docs/azure/missions.md) | [missions](docs/google-cloud/missions.md) | [missions](docs/aws/missions.md) |
| Fault tickets, with answers | [tickets](docs/azure/fault-tickets.md) | [tickets](docs/google-cloud/fault-tickets.md) | [tickets](docs/aws/fault-tickets.md) |
| Troubleshooting lab, with answers | [troubleshooting](docs/azure/troubleshooting.md) | [troubleshooting](docs/google-cloud/troubleshooting.md) | [troubleshooting](docs/aws/troubleshooting.md) |
| Handbook | [handbook](docs/azure/handbook.md) | [handbook](docs/google-cloud/handbook.md) | [handbook](docs/aws/handbook.md) |
| Video tutorials, with transcripts | [videos](docs/azure/videos.md) | [videos](docs/google-cloud/videos.md) | [videos](docs/aws/videos.md) |
| Command line, with model answers | [az](docs/azure/cli.md) | [gcloud](docs/google-cloud/cli.md) | [aws](docs/aws/cli.md) |
| Day-to-day runbooks | [runbooks](docs/azure/runbooks.md) | [runbooks](docs/google-cloud/runbooks.md) | [runbooks](docs/aws/runbooks.md) |
| Academy notes | [academy](docs/azure/academy.md) | [academy](docs/google-cloud/academy.md) | [academy](docs/aws/academy.md) |
| Interview questions | [questions](docs/azure/interview-questions.md) | [questions](docs/google-cloud/interview-questions.md) | [questions](docs/aws/interview-questions.md) |
| Sources | [sources](docs/azure/sources.md) | [sources](docs/google-cloud/sources.md) | [sources](docs/aws/sources.md) |

[Scripts](scripts/README.md): real `az`, `gcloud`, `aws` and Microsoft Graph PowerShell scripts and policies, one folder per cloud, including read-only leaver checks.

## Run it

- **Locally:** download the repo and open `index.html`.
- **GitHub Pages:** Settings > Pages > Deploy from a branch > `main`, folder `/ (root)`.
- **Change it:** edit the files in `src/`, then run `python3 build.py` to rebuild `index.html`.

```
src/
  data.js                                     countries, naming rules, sources
  content.js, content2.js                     fault tickets, academy modules, interview questions, runbooks
  conprod.js to conprod6.js                   the 62 simulated set-up screens
  console.js                                  the console engine and each tab's text
  access.js                                   roles, scopes and guardrails for the access checker
  cli.js, cli2.js                             the command parser and the 42 CLI tasks
  missions.js to missions6.js                 the 216 console missions, the 18 guided lessons and their live checks
  tutorial.js                                 the tutorial stages and the lesson bar
  app.js, tracks.js                           the shell, the track switch and the start page
  basics.js, daily.js                         the basics and the day-to-day views
  handbook.js                                 the handbook for each cloud
  videos.js                                   the video player, the explainers and the video list
  trouble.js, troublecases.js                 the troubleshooting lab and its 18 cases, with 6 missions
  styles.css, shell.html
scripts/   one folder per cloud (see scripts/README.md)
docs/      one folder per cloud (see the table above)
```

## Accuracy

Setting names, defaults, limits and command syntax were checked against Microsoft, Google Cloud and AWS documentation on 13 December 2026, and the handbook's limits, retirements and recent changes on 22 December 2026: see each track's sources page. The troubleshooting lab's logs and messages are simplified from the real services, to teach the method and the words to search for. The consoles, the access checker and the terminal are simulations: they use real names and real syntax but do not cover every option, and the access checker is a teaching model of each cloud's rules, not the real policy engine. Clouds change often: check the current documentation before you rely on a detail for a client.

## Licence

Copyright 2026 Pitch & Create Limited, trading as 8/24 Elite IT Services. All rights reserved. See [LICENSE](LICENSE). Microsoft, Azure and Entra are trademarks of Microsoft; Google Cloud is a trademark of Google LLC; AWS and Amazon S3 are trademarks of Amazon.com, Inc. or its affiliates. This project is independent and not affiliated with or endorsed by any of them.
