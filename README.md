# 8/24 Elite Multi-Cloud Admin Lab

An interactive lab for the administration side of Microsoft Azure, Google Cloud and AWS: create the places resources live, build storage that stays private and recoverable, give people the access they need and nothing more, and sign everyone in with one identity through Microsoft Entra ID single sign-on. Written for IT engineers moving into infrastructure from service desk and 2nd or 3rd line support, from basic to advanced.

It is one self-contained web page: open `index.html` in a browser, host it on GitHub Pages, or run it from a USB stick. Nothing connects to a cloud or a tenant.

**Try it:** [flewis5.github.io/multicloud-admin-lab](https://flewis5.github.io/multicloud-admin-lab/)

![The start page](docs/img/start.png)

## What is inside

| Tab | What you do |
|---|---|
| Start here | Your path through the lab, the building analogy, what you need to practise for real, and the three levels. |
| Basics | Twelve short steps in plain English, each with an analogy and something to try: shared responsibility, regions and zones, the hierarchy, naming, identities, scope, management versus data access, storage types, the five storage locks, how SSO works hop by hop, guardrails and the admin's week. |
| Translate | One idea, three names: a 32-row phrasebook (subscription, project, account; Reader, Viewer, ReadOnlyAccess; SAS, signed URL, presigned URL) and flashcards. |
| Build it | Simulated set-up screens for an Azure resource group, a Google Cloud project and an AWS account: names, tags and labels, location policies, locks and liens, budgets and access. |
| Storage | An Azure storage account, a Cloud Storage bucket and an S3 bucket, using each console's own wizard and setting names. They start on real defaults and some unsafe choices: fix them against the brief, create, then test what you built. |
| Identity & SSO | A new starter, a leaver, and Entra ID single sign-on with SCIM provisioning into AWS IAM Identity Center and Google Cloud, with the mistakes that break them. |
| Access | Assign roles on each cloud's hierarchy, switch guardrails on, and read a matrix of what each person can really do, with the reason for every answer. |
| CLI lab | 27 checked tasks with `az`, `gcloud` and `aws`, from pointing the CLI at the right place to sharing one file safely. |
| Day to day | Ten runbooks for the requests that fill an infrastructure engineer's week, in all three clouds, plus the daily, weekly, monthly and quarterly checks. |
| Missions | Fifty client briefs (19 basic, 17 intermediate, 14 advanced), checked live as you work, with hints and worked solutions, plus twenty fault tickets to diagnose. |
| Academy and Interview prep | Eight short modules with quizzes, and 22 interview questions with model answers. |

Regions, domains, money and names follow the country you pick: **UK** (UK South, London, eu-west-2, contoso.co.uk, pounds) or **US** (East US, us-east1, us-east-1, contoso.com, dollars). There is a background colour setting, the page follows your device's light or dark mode, and it works on a phone.

![The storage console](docs/img/storage.png)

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
  data.js, content.js, missions.js      countries, naming rules, sources, tickets, academy, runbooks, missions
  conprod.js, console.js                the ten simulated set-up screens and the console engine
  access.js                             roles, scopes and guardrails for the access checker
  cli.js                                the command parser and the 27 CLI tasks
  app.js, basics.js, translate.js, daily.js   the views
  styles.css, shell.html
scripts/   real az, gcloud, aws and Microsoft Graph PowerShell scripts and policies (see scripts/README.md)
docs/      the SSO guide, runbooks, missions, fault tickets, phrasebook, academy notes, interview questions, sources
```

![The CLI lab](docs/img/cli.png)

## Documents

- [Single sign-on: Entra ID into AWS and Google Cloud](docs/sso-entra-aws-google-cloud.md)
- [Day-to-day runbooks](docs/runbooks.md), for all three clouds
- [The fifty missions](docs/missions.md) and [the fault tickets, with answers](docs/fault-tickets.md)
- [One idea, three names](docs/phrasebook.md), [academy notes](docs/academy.md) and [interview questions](docs/interview-questions.md)
- [Scripts](scripts/README.md) and [sources and accuracy](docs/sources.md)

## Accuracy

Setting names, defaults, limits and command syntax were checked against Microsoft, Google Cloud and AWS documentation on 11 December 2026: see [docs/sources.md](docs/sources.md). The consoles, the access checker and the terminal are simulations: they use real names and real syntax but do not cover every option, and the access checker is a teaching model of each cloud's rules, not the real policy engine. Clouds change often: check the current documentation before you rely on a detail for a client.

## Licence

Copyright 2026 Pitch & Create Limited, trading as 8/24 Elite IT Services. All rights reserved. See [LICENSE](LICENSE). Microsoft, Azure and Entra are trademarks of Microsoft; Google Cloud is a trademark of Google LLC; AWS and Amazon S3 are trademarks of Amazon.com, Inc. or its affiliates. This project is independent and not affiliated with or endorsed by any of them.
