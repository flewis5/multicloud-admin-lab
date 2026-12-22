# 8/24 Elite Cloud Admin Lab: the Google Cloud troubleshooting lab, with answers

Names follow the UK version of the lab (London, europe-west2, contoso.co.uk). Switch the lab to the US for us-east1 names.

6 real faults on a simulated Google Cloud estate. In the lab (the Troubleshooting lab tab) you read the logs, the console's settings, the network rules, who has access and the output of commands, then pin the evidence, name the cause and choose the fixes. Try them there first: this file gives the answers. [Back to the Google Cloud track](README.md).

## The method

1. Read the whole error, and note the time, the resource and the identity in it.
2. Check whether the platform itself has a problem before you change anything.
3. Find the log that recorded the failure, and the line that explains it, not only the line that says it failed.
4. Compare what is set with what should be set: the setting, the rule, the role or the route.
5. Change one thing, then prove it worked with the same evidence that showed the fault.

| Question | Look here |
|---|---|
| Who did what, and did it fail? | Admin Activity audit log |
| Who read or changed data? | Data Access audit log, where turned on |
| Why is access denied? | Policy Troubleshooter |
| Which firewall rule decided? | Firewall Rules Logging and Connectivity Tests |
| Why will the VM not boot or connect? | Serial port output |
| What does the organisation policy say? | gcloud org-policies describe --effective |

The full list of error codes and playbooks is in the [handbook](handbook.md).

## Basic

### The auditor cannot be given access to the bucket

_Access, Basic. Grace Lee, Finance._ The audit starts on Monday. The auditor works for Partner Audit LLP and has a Google account at partner.example.

> "The external auditor needs to read the year-end files in contoso-fin-archive-prod. When I add auditor@partner.example in the bucket's permissions, the console refuses with a message about a permitted customer. Can you add him for me?"

The evidence:

```
Admin Activity audit log: 10:02:41  One or more users named in the policy do not belong to a permitted customer. Member: user:auditor@partner.example. Constraint: constraints/iam.allowedPolicyMemberDomains.
Cloud console: Policy enforcement: Allow only the listed values
Cloud console: Allowed values: Your Cloud Identity customer ID, C03xk2p9q
```

**Why will the console not add the auditor?** Domain restricted sharing only allows identities from your own organisation, and auditor@partner.example belongs to another.

The audit log shows FAILED_PRECONDITION from constraints/iam.allowedPolicyMemberDomains, not PERMISSION_DENIED: Grace has Storage Admin on the bucket, so her role is fine. The organisation policy allows only principals from your own Cloud Identity customer, and the auditor's account is at partner.example. Public access prevention is about allUsers, not named outside accounts.

**The fix:** Add the auditor to a group in your own domain that allows outside members, partner-auditors@contoso.co.uk, and grant the group Storage Object Viewer on the bucket. The binding names a group your organisation owns, so the policy allows it.

**Also worth doing:** Set a date to take him out of the group when the audit ends. Good practice: outside access should end when the work does.

**Not these:**

- Turn off domain restricted sharing for the organisation. It protects every project. Turning it off lets anyone grant access to any outside account.
- Give the auditor Viewer on the project instead. The same policy blocks it, and Viewer would show him far more than the year-end files.

The steps:

1. Read the audit log: FAILED_PRECONDITION from constraints/iam.allowedPolicyMemberDomains, not a missing role.
2. Read the organisation policy: only your own customer ID is allowed.
3. In the Google Admin console, add auditor@partner.example to partner-auditors@contoso.co.uk, a group that allows outside members.
4. Grant partner-auditors@contoso.co.uk Storage Object Viewer on the bucket, and set a date to remove him.

```
gcloud identity groups memberships add --group-email=partner-auditors@contoso.co.uk --member-email=auditor@partner.example
gcloud storage buckets add-iam-policy-binding gs://contoso-fin-archive-prod --member=group:partner-auditors@contoso.co.uk --role=roles/storage.objectViewer
```

> Domain restricted sharing checks who is named in a binding. Name a group your organisation owns, put the outside person in it, and set a date to remove them.

### SSH through IAP times out on the batch VM

_Compute, Basic. Raj Patel, Finance systems._ vm-batch-01 was rebuilt yesterday from a new instance template, tpl-batch-v7. It has no external IP. Firewall Rules Logging is on for the deny rule.

> "I cannot SSH to vm-batch-01 any more. The SSH button through IAP spins and then says it failed to connect to the backend. vm-web-01 works fine, and I have the same roles on both."

The evidence:

```
Cloud console: Network tags: batch
Firewall rules: vpc-prod: 1000, allow-iap-ssh, Ingress, Tag: ssh-iap, 35.235.240.0/20, tcp:22, Allow
gcloud compute ssh vm-batch-01 --zone=europe-west2-a --tunnel-through-iap --troubleshoot: Connectivity test result: UNREACHABLE. No firewall rule allows ingress from 35.235.240.0/20 to vm-batch-01 on tcp:22.
```

**Why does IAP fail to reach vm-batch-01?** The rebuilt VM does not carry the ssh-iap network tag, so the rule that allows IAP on port 22 does not apply to it.

Firewall rules apply to VMs by their targets: allow-iap-ssh targets the network tag ssh-iap. The new instance template only sets the tag batch, so no rule allows IAP's range 35.235.240.0/20 to vm-batch-01 on 22, and deny-all-ingress drops it. Raj's roles are fine: the troubleshooter checks them, and he reaches vm-web-01, which has the tag.

**The fix:** Add the ssh-iap network tag to vm-batch-01, and to a new instance template, tpl-batch-v8. allow-iap-ssh applies to the VM again, and the next rebuild keeps the tag. Instance templates cannot be edited, so a new one is made.

**Not these:**

- Give vm-batch-01 an external IP and allow 22 from 0.0.0.0/0. It puts SSH on the internet. IAP exists so that you never need to.
- Give Raj Owner on the project. His roles already pass the checks. A firewall rule decides this, and Owner would give him far too much.
- Delete deny-all-ingress. The implied rule underneath denies the same traffic, so nothing improves, and you lose the log of what is denied.

The steps:

1. Read the firewall log: IAP's address is DENIED on 22 by deny-all-ingress.
2. Run the SSH troubleshooter: no rule allows IAP's range to vm-batch-01, and permissions are fine.
3. Compare the tags: vm-batch-01 has batch; allow-iap-ssh targets ssh-iap.
4. Add ssh-iap to vm-batch-01, and create tpl-batch-v8 with the tag.
5. SSH through IAP again: the log shows ALLOWED by allow-iap-ssh.

```
gcloud compute instances add-tags vm-batch-01 --zone=europe-west2-a --tags=ssh-iap
gcloud compute ssh vm-batch-01 --zone=europe-west2-a --tunnel-through-iap
```

> A VPC firewall rule only applies to the VMs it targets. Put the tags you rely on in the instance template, so a rebuild cannot drop them, and log your deny rules so you can see what they stop.

## Intermediate

### Batch VMs cannot download the vendor's update

_Network, Intermediate. Ana Costa, Data team._ VMs in vpc-prod have no external IPs. The Cloud NAT gateway nat-prod, on the router cr-prod, gives them outbound access. snet-batch was added last month.

> "The nightly job on vm-batch-02 failed because it could not download the vendor's update from packages.ledgerworks.example. The web servers in the same project reach the internet fine. Nothing changed on our side."

The evidence:

```
Cloud console: Subnets this gateway serves: Custom: snet-web (primary range)
gcloud compute routers nats describe nat-prod --router=cr-prod --region=europe-west2: sourceSubnetworkIpRangesToNat: LIST_OF_SUBNETWORKS
gcloud compute routers nats describe nat-prod --router=cr-prod --region=europe-west2: - name: projects/fin-batch-prod/regions/europe-west2/subnetworks/snet-web
```

**Why can vm-batch-02 not reach the vendor?** nat-prod only serves snet-web, so VMs in snet-batch have no way out to the internet.

A VM without an external IP reaches the internet only through Cloud NAT, and a NAT gateway only translates the subnets it is set to serve. nat-prod lists snet-web alone, because snet-batch was added later. The default route exists and egress is allowed by the implied rule, so the packets have a route but nothing translates them.

**The fix:** Add snet-batch to the subnets nat-prod serves. VMs in snet-batch go out through the same NAT addresses as the web servers.

**Not these:**

- Give vm-batch-02 an external IP. It breaks the no-external-IP standard, exposes the VM, and the next batch VM would fail the same way.
- Add an egress firewall rule allowing tcp:443 to 0.0.0.0/0. Egress is already allowed by the implied rule. The firewall is not the problem.
- Turn on Private Google Access for snet-batch. It reaches Google APIs only, not a vendor's servers on the internet.

The steps:

1. Read the serial output: the download times out.
2. Rule out the firewall and routes: egress is allowed and the default route exists.
3. Read nat-prod: it serves snet-web only, and vm-batch-02 is in snet-batch.
4. Add snet-batch to nat-prod.
5. Run the job again: the download completes.

```
gcloud compute routers nats update nat-prod --router=cr-prod --region=europe-west2 --nat-custom-subnet-ip-ranges=snet-web,snet-batch
```

> Cloud NAT serves the subnets you list. When you add a subnet, add it to the NAT gateway too, or set the gateway to serve every subnet in the region if that is your standard.

### The pipeline cannot create a service account key

_Governance and cost, Intermediate. Leo Martin, Web team._ The pipeline runs in the team's hosted CI service, outside Google Cloud. The organisation was created in 2025.

> "Our new deployment pipeline needs a key for sa-deploy so it can run Terraform. Creating the key fails with a precondition error, even though I am Owner on the project. Can you create the key and send it to me?"

The evidence:

```
Admin Activity audit log: 11:02:15  Key creation is not allowed on this service account. Constraint: constraints/iam.disableServiceAccountKeyCreation.
Cloud console: Source: Organisation contoso.co.uk: the Google Cloud security baseline, set when the organisation was created
Cloud console: Enforcement: Enforced
```

**Why can Leo not create a key for sa-deploy?** The organisation policy that disables service account key creation is enforced for the whole organisation.

FAILED_PRECONDITION with constraints/iam.disableServiceAccountKeyCreation means an organisation policy stopped it, whatever role Leo has. Organisations created since May 2024 get this policy by default, because key files leak and do not expire on their own.

**The fix:** Set up Workload Identity Federation for the CI service, and let the pipeline impersonate sa-deploy. The pipeline gets short-lived tokens, with no key file to leak.

**Also worth doing:** Swap sa-deploy's Editor role for the narrower roles its Terraform needs. Optional but worth it: the pipeline only needs what it deploys.

**Not these:**

- Ask for a policy exception on web-prod so a key can be created. A long-lived key in a CI service is the risk the policy exists to stop, and federation does the job without it.
- Create the key on your own laptop and send it to Leo. The same policy blocks it everywhere, and sending keys around is how they leak.

The steps:

1. Read the audit log: FAILED_PRECONDITION from constraints/iam.disableServiceAccountKeyCreation.
2. Read the policy: enforced at the organisation, part of the security baseline.
3. Create a workload identity pool and an OIDC provider that trusts only your CI organisation.
4. Let the pipeline's identity impersonate sa-deploy with Workload Identity User.
5. Run the pipeline: it gets a short-lived token, with no key.

```
gcloud iam workload-identity-pools create ci-pool --location=global
gcloud iam workload-identity-pools providers create-oidc ci-oidc --location=global --workload-identity-pool=ci-pool --issuer-uri=https://token.ci.example --attribute-mapping="google.subject=assertion.sub,attribute.repository=assertion.repository" --attribute-condition="assertion.repository_owner=='contoso'"
gcloud iam service-accounts add-iam-policy-binding sa-deploy@web-prod.iam.gserviceaccount.com --role=roles/iam.workloadIdentityUser --member="principalSet://iam.googleapis.com/projects/<project-number>/locations/global/workloadIdentityPools/ci-pool/attribute.repository/contoso/web-infra"
```

> Treat a request for a service account key as a design question. For pipelines outside Google Cloud, Workload Identity Federation gives short-lived tokens, and the secure-by-default policy can stay on.

## Advanced

### The rebuilt batch VM cannot read its secret

_Secrets, Advanced. Tom Reid, Finance systems._ The batch VMs run as their own service account, sa-batch, which holds Secret Manager Secret Accessor on db-password. Data Access audit logs are on for Secret Manager.

> "Since vm-batch-03 was rebuilt last night, the payment export fails at the first step: it cannot read db-password from Secret Manager. The code has not changed and the secret is still there."

The evidence:

```
Admin Activity audit log: 22:14:30  compute.instances.insert: OK. vm-batch-03 in europe-west2-a, with the default service account. Principal: raj.patel@contoso.co.uk.
Data Access audit log: 02:00:05  Principal: 123456789012-compute@developer.gserviceaccount.com. Permission secretmanager.versions.access denied.
Cloud console: Service account: Compute Engine default service account (123456789012-compute@developer.gserviceaccount.com)
```

**Why does the export fail on the rebuilt VM?** vm-batch-03 was rebuilt with the Compute Engine default service account instead of sa-batch, and only sa-batch can read the secret.

The denied principal is the Compute Engine default service account, and the VM's settings confirm it: the rebuild did not attach sa-batch. Access to db-password is granted to sa-batch only. The access scopes allow all Cloud APIs, so they are not the limit.

**The fix:** Stop vm-batch-03, set its service account to sa-batch, and start it again. The job runs as the identity that can read the secret. A VM's service account can only be changed while it is stopped.

**Also worth doing:** Set sa-batch in the way the VM is built, so the next rebuild keeps it. Optional, and the real fix for next time.

**Not these:**

- Grant Secret Manager Secret Accessor to the default compute service account. Every VM in the project that uses the default account could then read the finance database password.
- Create a key for sa-batch and copy it onto the VM. Key files leak, and the organisation policy blocks key creation anyway. Attach the service account instead.

The steps:

1. Read the Data Access log: PERMISSION_DENIED for the Compute Engine default service account.
2. Read the VM: it runs as the default account, not sa-batch.
3. Check the secret's permissions: only sa-batch can read it.
4. Stop vm-batch-03, set its service account to sa-batch, and start it.
5. Run the export again: AccessSecretVersion OK for sa-batch.

```
gcloud compute instances stop vm-batch-03 --zone=europe-west2-a
gcloud compute instances set-service-account vm-batch-03 --zone=europe-west2-a --service-account=sa-batch@fin-batch-prod.iam.gserviceaccount.com --scopes=cloud-platform
gcloud compute instances start vm-batch-03 --zone=europe-west2-a
```

> Grant access to a workload's own service account, and make sure every way of building the VM attaches it. The default compute account is shared by everything that forgets.

## Expert

### The export broke when the data perimeter went live

_Network, Expert. Grace Lee, Finance._ Security turned on a VPC Service Controls perimeter, sp-finance, yesterday at 18:00. The batch project fin-batch-prod is shared with the analytics team.

> "The month-end export from the batch project to the archive bucket failed last night with an error about the organisation's policy. It ran fine last month, and neither the bucket nor the service account has changed."

The evidence:

```
Policy denied audit logs: 02:00:09  Violation reason: RESOURCES_NOT_IN_SAME_SERVICE_PERIMETER. Caller sa-batch@fin-batch-prod.iam.gserviceaccount.com, from project fin-batch-prod, outside the perimeter. Target bucket contoso-fin-archive-prod, in project fin-archive-prod, inside sp-finance.
Cloud console: Protected projects: fin-archive-prod
Cloud console: Ingress rules: None
```

**Why was the export blocked?** fin-batch-prod is outside sp-finance and no ingress rule lets sa-batch write to the archive bucket, so the perimeter blocks the call.

VPC Service Controls checks where a call comes from, not just who makes it. sa-batch still has its role, but it calls from fin-batch-prod, outside the perimeter, into fin-archive-prod, inside it. With no ingress rule, the call is refused with RESOURCES_NOT_IN_SAME_SERVICE_PERIMETER.

**The fix:** Add an ingress rule to sp-finance: from sa-batch in fin-batch-prod, to storage.googleapis.com in fin-archive-prod, for creating objects only. The one flow the business needs crosses the perimeter, and nothing else does.

**Also worth doing:** Try the rule in the perimeter's dry-run configuration first. Optional and wise: the dry-run log shows whether the rule matches before you enforce it.

**Not these:**

- Add fin-batch-prod to the perimeter. The analytics team's workloads in that project could then reach finance data too. A narrow ingress rule keeps the perimeter tight.
- Switch the perimeter to dry-run mode. Dry run only logs, so it would switch off the protection for all finance data to fix one job.

The steps:

1. Read the denial: RESOURCES_NOT_IN_SAME_SERVICE_PERIMETER, from fin-batch-prod into fin-archive-prod.
2. Read the perimeter: fin-archive-prod is inside, fin-batch-prod is not, and there are no ingress rules.
3. Write an ingress rule for sa-batch, from fin-batch-prod, to storage.objects.create in fin-archive-prod.
4. Try it in dry run, then enforce it.
5. Run the export: storage.objects.create OK.

```
gcloud access-context-manager perimeters update sp-finance --policy=<policy-id> --set-ingress-policies=ingress.yaml
# ingress.yaml
- ingressFrom:
    identities:
    - serviceAccount:sa-batch@fin-batch-prod.iam.gserviceaccount.com
    sources:
    - resource: projects/<fin-batch-prod-number>
  ingressTo:
    operations:
    - serviceName: storage.googleapis.com
      methodSelectors:
      - method: google.storage.objects.create
    resources:
    - projects/<fin-archive-prod-number>
```

> A perimeter stops data crossing its edge, whoever has the role. When a needed flow breaks, add the narrowest ingress or egress rule, try it in dry run, then enforce it.

Log and error wording changes over time, so search for the key words, such as the code, the resource name or the identity, rather than whole sentences. The logs in the lab are simplified to teach the steps.

[Back to the Google Cloud track](README.md).
