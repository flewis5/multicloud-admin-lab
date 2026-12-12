# 8/24 Elite Multi-Cloud Admin Lab

An interactive lab for the administration side of Microsoft Azure, Google Cloud and AWS, written for IT engineers moving into infrastructure from service desk and 2nd or 3rd line support, from basic to advanced.

**Pick your cloud, then master it.** Choose Azure, Google Cloud or AWS and the whole lab becomes that cloud's administrator track: every screen, mission, fault ticket, CLI task, academy module and interview question is about that cloud only. Specialise first and go deep, rather than knowing a little about all three. You can switch track at any time, your progress in each is kept, and an "All three" view compares the clouds side by side once you know one well.

It is one self-contained web page: open `index.html` in a browser, host it on GitHub Pages, or run it from a USB stick. Nothing connects to a cloud or a tenant.

**Try it:** [flewis5.github.io/multicloud-admin-lab](https://flewis5.github.io/multicloud-admin-lab/)

![Pick your track](docs/img/start.png)

## The three tracks

| | Azure | Google Cloud | AWS |
|---|---|---|---|
| Missions (basic, intermediate, advanced) | 50 (19, 18, 13) | 50 (19, 17, 14) | 50 (18, 18, 14) |
| Simulated console screens | 7 | 7 | 7 |
| Fault tickets | 10 | 10 | 10 |
| Checked CLI tasks | 12 with `az` | 12 with `gcloud` | 12 with `aws` |
| Academy modules | 8 shared + 4 | 8 shared + 4 | 8 shared + 4 |
| Interview questions | 22 shared + 10 | 22 shared + 10 | 22 shared + 10 |

Each track covers the same day-to-day jobs in its own cloud's terms:

| Area | Azure | Google Cloud | AWS |
|---|---|---|---|
| Build it | Resource group, tags, policy, locks, budget | Project, folder, labels, organisation policies, lien | Account, OU, SCPs, root access, budget |
| Storage | Storage account | Cloud Storage bucket | S3 bucket |
| Network | Virtual network, NSG, Bastion, NAT gateway, private endpoint | VPC, firewall rules, IAP, Cloud NAT, Private Google Access | VPC, subnets, security group, NAT gateway, S3 endpoint |
| Compute | Virtual machine: Trusted launch, backup, Update Manager | Compute Engine: Shielded VM, service account, OS Login, snapshots | EC2: Session Manager, IMDSv2, EBS encryption, AWS Backup |
| Secrets | Key Vault: RBAC, purge protection, logs | Secret Manager: replication, rotation, audit logs | Secrets Manager: KMS key, resource policy, rotation |
| Identity | Entra ID starters and leavers | Entra ID SSO and SCIM, service accounts and federation | Entra ID SSO and SCIM to IAM Identity Center, IAM roles |
| Access | Azure RBAC | Google Cloud IAM | AWS IAM and SCPs |

![The network screen](docs/img/network.png)

## What is inside

| Tab | What you do |
|---|---|
| Start | Pick your track, then follow your path through the lab, with the building analogy, what you need to practise for real, and the three levels. |
| Basics | Twelve short steps in plain English, each with an analogy and something to try: shared responsibility, regions and zones, the hierarchy, naming, identities, scope, management versus data access, storage types, the five storage locks, how SSO works hop by hop, guardrails and the admin's week. |
| Translate | In the "All three" view: one idea, three names, a 32-row phrasebook (subscription, project, account; Reader, Viewer, ReadOnlyAccess) and flashcards. |
| Build it, Storage, Network, Compute, Secrets, Identity & SSO | Simulated set-up screens using each console's own wizard pages and setting names. They start on real defaults and some unsafe choices: fix them against the brief, create, then test what you built against scenarios such as an internet scan, ransomware, a leaver or a month-end bill. |
| Access | Assign roles on your cloud's hierarchy, switch guardrails on, and read a matrix of what each person can really do, with the reason for every answer. |
| CLI lab | Twelve checked tasks per cloud, from pointing the CLI at the right place to building a private VM or a vault from the command line. |
| Day to day | Ten runbooks for the requests that fill an infrastructure engineer's week, plus the daily, weekly, monthly and quarterly checks. |
| Missions | Fifty client briefs per track, checked live as you work, with hints and worked solutions, plus ten fault tickets per track to diagnose. |
| Academy and Interviews | Short modules with quizzes, and interview questions with model answers, for your track. |

Regions, domains, money and names follow the country you pick: **UK** (UK South, London, eu-west-2, contoso.co.uk, pounds) or **US** (East US, us-east1, us-east-1, contoso.com, dollars). There is a background colour setting, the page follows your device's light or dark mode, and it works on a phone.

![A mission brief](docs/img/missions.png)

![The access checker](docs/img/access.png)

## Single sign-on

SSO has its own screens, missions and tickets, and a written guide: [Entra ID into AWS and Google Cloud](docs/sso-entra-aws-google-cloud.md). It covers the gallery apps, the SAML exchange, SCIM provisioning, why nested groups do not reach AWS, matching the Name ID in Google, keeping the provisioning user out of SSO, certificate and token renewals, and closing an AWS session for a leaver the same day.

![Single sign-on to AWS](docs/img/identity-sso.png)

## Run it

- **Locally:** download the repo and open `index.html`.
- **GitHub Pages:** Settings > Pages > Deploy from a branch > `main`, folder `/ (root)`.
- **Change it:** edit the files in `src/`, then run `python3 build.py` to rebuild `index.html`.

```
src/
  data.js                               countries, naming rules, sources
  content.js, content2.js               fault tickets, academy modules, interview questions, runbooks
  conprod.js, conprod2.js, console.js   the 21 simulated set-up screens and the console engine
  access.js                             roles, scopes and guardrails for the access checker
  cli.js, cli2.js                       the command parser and the 36 CLI tasks
  missions.js, missions2.js             the 150 missions and their live checks
  app.js, tracks.js                     the shell, the track switch and the start page
  basics.js, translate.js, daily.js     the other views
  styles.css, shell.html
scripts/   real az, gcloud, aws and Microsoft Graph PowerShell scripts and policies (see scripts/README.md)
docs/      the SSO guide, runbooks, missions, fault tickets, phrasebook, academy notes, interview questions, sources
```

![The CLI lab](docs/img/cli.png)

## Documents

- [Single sign-on: Entra ID into AWS and Google Cloud](docs/sso-entra-aws-google-cloud.md)
- Missions by track: [Azure](docs/missions-azure.md), [Google Cloud](docs/missions-google-cloud.md) and [AWS](docs/missions-aws.md) ([overview](docs/missions.md))
- [Fault tickets, with answers](docs/fault-tickets.md) and [day-to-day runbooks](docs/runbooks.md)
- [Academy notes](docs/academy.md), [interview questions](docs/interview-questions.md) and [one idea, three names](docs/phrasebook.md)
- [Scripts](scripts/README.md) and [sources and accuracy](docs/sources.md)

## Accuracy

Setting names, defaults, limits and command syntax were checked against Microsoft, Google Cloud and AWS documentation on 12 December 2026: see [docs/sources.md](docs/sources.md). The consoles, the access checker and the terminal are simulations: they use real names and real syntax but do not cover every option, and the access checker is a teaching model of each cloud's rules, not the real policy engine. Clouds change often: check the current documentation before you rely on a detail for a client.

## Licence

Copyright 2026 Pitch & Create Limited, trading as 8/24 Elite IT Services. All rights reserved. See [LICENSE](LICENSE). Microsoft, Azure and Entra are trademarks of Microsoft; Google Cloud is a trademark of Google LLC; AWS and Amazon S3 are trademarks of Amazon.com, Inc. or its affiliates. This project is independent and not affiliated with or endorsed by any of them.
