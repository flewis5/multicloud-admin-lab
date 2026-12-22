# 8/24 Elite Cloud Admin Lab: the Azure track

Everything an infrastructure engineer does in Azure and Microsoft Entra ID: management groups, subscriptions and resource groups, Azure Policy, storage accounts, virtual networks and Bastion, virtual machines, Key Vault, joiners and leavers, Privileged Identity Management, the Azure CLI and the weekly routine.

This track is complete on its own: nothing in it needs another cloud. Names follow the UK version of the lab (UK South, contoso.co.uk). Switch the lab to the US for East US names.

## The five stages

| Stage | By the end you can |
|---|---|
| No experience | Explain regions, subscriptions and resource groups in plain English, and build your first resource group, storage account, network and server by following the steps. |
| Basic | Build each of those again without help, give people the right access, run your first Azure CLI commands and fix simple faults. |
| Intermediate | Choose redundancy, network rules and data roles well, handle joiners and leavers in Entra ID, keep secrets in Key Vault, and do routine jobs from the command line. |
| Advanced | Set guardrails at the top of the hierarchy, use managed identities and customer-managed keys, run PIM for admin roles, and handle incidents. |
| Expert | Deliver builds that span several screens, do the hardest jobs from the command line, design for an audit, and answer senior interview questions about Azure. |

## In this folder

- [The tutorial](tutorial.md): the six guided lessons step by step, then what to read, build, fix and type at each level, up to expert
- [Console guide](console-guide.md): every screen in the lab, setting by setting, with the safe value and why
- [Missions](missions.md): 62 client briefs from basic to expert
- [Fault tickets](fault-tickets.md): 14 support cases with the cause and the fix
- [Command line](cli.md): 14 az tasks with model answers, and a cheat sheet
- [Day-to-day runbooks](runbooks.md): 10 common requests, console steps then commands
- [Academy notes](academy.md): 14 short modules with quiz answers
- [Interview questions](interview-questions.md): 36 questions with model answers
- [Sources](sources.md): the documentation every fact was checked against
- [Troubleshooting lab](troubleshooting.md): 6 cases with the evidence, the cause and the fix
- [Handbook](handbook.md): consoles, commands, the hierarchy, roles, network numbers, storage, logs, error codes, limits, playbooks, standards, recent changes and a glossary
- [Video tutorials](videos.md): 34 videos, with the explainers' transcripts

To practise for real: An Azure free account gives credit for the first 30 days and some services free for 12 months. Set a budget alert on day one. A Microsoft 365 developer or trial tenant gives you Entra ID to practise users, groups and roles without touching production. PIM needs Microsoft Entra ID P2 or Microsoft Entra ID Governance licences: check the admin centre for a trial.
