# 8/24 Elite Cloud Admin Lab: the AWS troubleshooting lab, with answers

Names follow the UK version of the lab (Europe (London), eu-west-2, contoso.co.uk). Switch the lab to the US for us-east-1 names.

6 real faults on a simulated AWS estate. In the lab (the Troubleshooting lab tab) you read the logs, the console's settings, the network rules, who has access and the output of commands, then pin the evidence, name the cause and choose the fixes. Try them there first: this file gives the answers. [Back to the AWS track](README.md).

## The method

1. Read the whole error, and note the time, the resource and the identity in it.
2. Check whether the platform itself has a problem before you change anything.
3. Find the log that recorded the failure, and the line that explains it, not only the line that says it failed.
4. Compare what is set with what should be set: the setting, the rule, the role or the route.
5. Change one thing, then prove it worked with the same evidence that showed the fault.

| Question | Look here |
|---|---|
| Who did what, and did it fail? | CloudTrail event history |
| Which kind of policy denied it? | The AccessDenied message, then the IAM policy simulator |
| Is the network path open? | Reachability Analyzer and VPC Flow Logs |
| Why will the instance not boot? | EC2 serial console and system log |
| Why can Session Manager not connect? | Fleet Manager and the SSM Agent log |
| What changed, and when? | AWS Config resource timeline |

The full list of error codes and playbooks is in the [handbook](handbook.md).

## Basic

### Finance can list the reports but cannot open one

_Storage, Basic. Priya Shah, Finance._ The FinanceReports permission set was written by hand on Friday and assigned to AWS-Finance-Readers in finance-archive-prod. CloudTrail data events are on for this bucket.

> "In the S3 console I can see the folders and files in contoso-fin-archive, but when I open a report it says Access Denied. The FinanceReports access was set up for us on Friday."

The evidence:

```
CloudTrail: 09:14:31  AccessDenied: not authorized to perform s3:GetObject on arn:aws:s3:::contoso-fin-archive/reports/2026-11-summary.pdf because no identity-based policy allows the s3:GetObject action.
Permission set FinanceReports: inline policy: "Resource": "arn:aws:s3:::contoso-fin-archive"
```

**Why can Priya list the reports but not open them?** The ReadReports statement allows s3:GetObject on the bucket's ARN, but objects have their own ARNs, after a slash.

s3:ListBucket acts on the bucket, arn:aws:s3:::contoso-fin-archive. s3:GetObject acts on objects, arn:aws:s3:::contoso-fin-archive/ and then the key. The statement names the bucket only, so it matches no object, and CloudTrail says no identity-based policy allows the action. The bucket policy only denies requests without TLS.

**The fix:** Change the ReadReports resource to arn:aws:s3:::contoso-fin-archive/reports/*. GetObject now matches the objects under reports/, and only those.

**Also worth doing:** Ask Priya to sign out of the access portal and back in. Optional: a fresh session picks up the change at once.

**Not these:**

- Attach AmazonS3ReadOnlyAccess to the permission set. It would let Finance read every bucket in the account, not just the reports.
- Add a bucket policy that lets Principal "*" read reports/. That would make the reports public, if Block Public Access did not stop it first.

The steps:

1. Read CloudTrail: GetObject denied because no identity-based policy allows it, while ListObjectsV2 works.
2. Read the permission set: ReadReports names the bucket ARN, not the objects.
3. Change the resource to arn:aws:s3:::contoso-fin-archive/reports/*, and provision the permission set.
4. Ask Priya to open the report again: GetObject OK.

```
aws sso-admin put-inline-policy-to-permission-set --instance-arn <instance-arn> --permission-set-arn <permission-set-arn> --inline-policy file://finance-reports.json
aws sso-admin provision-permission-set --instance-arn <instance-arn> --permission-set-arn <permission-set-arn> --target-type ALL_PROVISIONED_ACCOUNTS
```

> In S3 policies, bucket actions take the bucket ARN and object actions take object ARNs. Write both statements, and test with the IAM policy simulator before you assign.

### Session Manager will not connect to the new instance

_Compute, Basic. Tom Reid, Finance systems._ The team connects only through Session Manager: no SSH keys and no open ports. The private subnets reach Systems Manager through VPC interface endpoints.

> "I launched web-03 this morning from the usual image, in the private subnet. When I press Connect, Session Manager is greyed out and says the instance is not managed. The other web servers connect fine."

The evidence:

```
SSM Agent log: 08:31:13  ERROR [CredentialRefresher] Cannot get credentials: no IAM role is attached to the instance, and Default Host Management Configuration is off. Cannot register with Systems Manager.
AWS console: IAM role: None
aws ec2 describe-instances --instance-ids i-0f4e2b7a --query "Reservations[].Instances[].IamInstanceProfile": []
```

**Why does Session Manager not see web-03?** web-03 was launched without an instance profile, so the SSM Agent has no credentials to register with Systems Manager.

The SSM Agent registers with Systems Manager using the instance's credentials, which come from its IAM role through the instance profile. web-03 has none, as the agent log and the instance details show. Session Manager does not use port 22, and the VPC endpoints give the private subnet its route to Systems Manager.

**The fix:** Attach the instance profile ssm-instance-role, with AmazonSSMManagedInstanceCore, to web-03. The agent gets credentials, registers, and the instance appears in Fleet Manager within a few minutes.

**Also worth doing:** Restart the SSM Agent once the profile is attached. Optional: it registers straight away instead of at its next retry.

**Not these:**

- Open port 22 in sg-web and use SSH. It adds keys and an open port, which the team's standard avoids, and does not fix Session Manager.
- Give Tom AdministratorAccess. Tom's permissions are not the problem: the instance is not registered at all.

The steps:

1. Read the SSM Agent log: no instance profile, so no credentials and no registration.
2. Read the instance: IAM role None, while web-01 has ssm-instance-role.
3. Rule out the network: the Systems Manager endpoints are available.
4. Attach ssm-instance-role to web-03.
5. Connect again: the session starts.

```
aws ec2 associate-iam-instance-profile --instance-id i-0f4e2b7a --iam-instance-profile Name=ssm-instance-role
aws ssm describe-instance-information --filters "Key=InstanceIds,Values=i-0f4e2b7a"
```

> An instance needs an identity before Systems Manager can manage it: an instance profile with AmazonSSMManagedInstanceCore, or Default Host Management Configuration for the whole account. Put the profile in the launch template so no instance starts without it.

## Intermediate

### Private instances cannot reach the internet after the rebuild

_Network, Intermediate. Ana Costa, Data team._ vpc-data was rebuilt from a new template on Friday, under CHG-5120. The private subnets route 0.0.0.0/0 to the NAT gateway nat-0c91.

> "Since the data VPC was rebuilt on Friday, the instances in the private subnets cannot download anything: package updates and the vendor's API both time out. The route to the NAT gateway is there, I checked."

The evidence:

```
CloudTrail: Fri 16:20:31  CreateNatGateway: OK. nat-0c91 in snet-private-eu-west-2c. User: AWSReservedSSO_AWS-Platform-Admins/sam.green@contoso.co.uk. Change CHG-5120.
AWS console: Subnet: snet-private-eu-west-2c
Route table rt-private-c (snet-private-eu-west-2c): 10.40.0.0/16, local
aws ec2 describe-network-insights-analyses --network-insights-analysis-ids nia-0d2f --query "NetworkInsightsAnalyses[].Explanations[].ExplanationCode": "NO_ROUTE_TO_DESTINATION: route table rt-private-c (the NAT gateway's subnet) has no route to an internet gateway for 0.0.0.0/0"
```

**Why does the NAT gateway not get traffic out?** The NAT gateway was created in a private subnet whose route table has no route to the internet gateway.

A public NAT gateway sends traffic out through the internet gateway, so it must sit in a public subnet: one whose route table sends 0.0.0.0/0 to the internet gateway. CHG-5120 put nat-0c91 in snet-private-eu-west-2c, whose route table has only the local route. The private subnets' route to the NAT is right; the NAT itself has no way out.

**The fix:** Create a new NAT gateway in snet-public-eu-west-2a, point rt-private-a's 0.0.0.0/0 route at it, then delete nat-0c91. Traffic goes from the private subnets to a NAT gateway that can reach the internet gateway. A NAT gateway cannot be moved, so it is replaced.

**Also worth doing:** Correct the template parameter NatSubnet to snet-public-eu-west-2a. Optional and important: otherwise the next rebuild makes the same mistake.

**Not these:**

- Add 0.0.0.0/0 to the internet gateway in rt-private-a. That makes the private subnets public in effect, and instances without public IPs still could not use it.
- Give each instance a public IP. In subnets with no internet gateway route it does nothing, and it breaks the private-subnet design.

The steps:

1. Read the flow logs: traffic reaches nat-0c91 and nothing comes back.
2. Read nat-0c91: it sits in snet-private-eu-west-2c.
3. Read rt-private-c: only the local route, so the NAT has no way out.
4. Create a NAT gateway in snet-public-eu-west-2a, point rt-private-a at it, and delete nat-0c91.
5. Test again: the downloads complete.

```
aws ec2 create-nat-gateway --subnet-id <snet-public-a-id> --allocation-id <eip-allocation-id>
aws ec2 replace-route --route-table-id <rt-private-a-id> --destination-cidr-block 0.0.0.0/0 --nat-gateway-id <new-nat-id>
aws ec2 delete-nat-gateway --nat-gateway-id nat-0c91
```

> Public NAT gateways belong in public subnets. Check both route tables: the private subnets to the NAT, and the NAT's subnet to the internet gateway. Reachability Analyzer checks the whole path for you.

### Developers cannot launch anything in the second Region

_Governance and cost, Intermediate. Leo Martin, Web team._ The web-dev account sits in the Workloads/Dev OU. The organisation's guardrails were approved by the risk committee in October.

> "We are setting up the disaster recovery copy of the web app in Europe (Ireland). Every call fails with an explicit deny, even though I have PowerUserAccess. Can you give me AdministratorAccess so I can get on with it?"

The evidence:

```
CloudTrail: 11:20:31  AccessDenied: not authorized to perform ec2:RunInstances with an explicit deny in a service control policy.
AWS console: Approved design: Recovery copy in a second Availability Zone in Europe (London)
SCP region-guardrail (attached to the OU Workloads): "StringNotEquals": { "aws:RequestedRegion": ["eu-west-2"] }
Where web-dev sits: OU, Workloads, FullAWSAccess, region-guardrail
```

**Why does every call in Europe (Ireland) fail?** The region-guardrail SCP on the Workloads OU denies most actions outside eu-west-2, whatever permissions Leo has.

The message says explicit deny in a service control policy. region-guardrail, attached to the Workloads OU, denies most actions when aws:RequestedRegion is not eu-west-2, and SCPs cap every principal in member accounts, administrators included. AdministratorAccess would fail the same way. The approved recovery plan uses a second Availability Zone in Europe (London) instead.

**The fix:** Build the recovery copy in a second Availability Zone in eu-west-2, as plan DR-WEB-2 says. The design stays inside the guardrail, and the data stays in the UK.

**Not these:**

- Give Leo AdministratorAccess. SCPs limit administrators too, so it would fail the same way, and he does not need it.
- Move web-dev to the root, outside the Workloads OU. That dodges an approved control, and strips every other guardrail from the account.
- Detach region-guardrail from the Workloads OU. It protects every workload account. Only the risk committee can change it.

The steps:

1. Read CloudTrail: an explicit deny in a service control policy.
2. Find the SCPs above web-dev: region-guardrail on the Workloads OU allows eu-west-2 only.
3. Read the approved recovery plan: a second Availability Zone in Europe (London).
4. Build the recovery copy there.

```
aws organizations list-policies-for-target --target-id <workloads-ou-id> --filter SERVICE_CONTROL_POLICY
aws ec2 run-instances --region eu-west-2 --subnet-id <subnet-in-eu-west-2b> --launch-template LaunchTemplateName=web-dr
```

> An explicit deny from a service control policy is a guardrail, not a missing permission. Read which policy, find the approved rule behind it, and design within it, or take a business case to the people who own it.

## Advanced

### Reports fail since the bucket moved to our own KMS key

_Secrets, Advanced. Sam Green, Platform team._ The job runs as the IAM role reporting-role, which can read contoso-fin-archive. Yesterday, CHG-5133 changed the bucket's default encryption to SSE-KMS with the key alias/fin-archive, and re-encrypted the objects.

> "The reporting job on rpt-01 started failing at 06:00 with AccessDenied when it reads from contoso-fin-archive. Nothing changed in its role. Security switched the bucket to a customer managed key yesterday."

The evidence:

```
CloudTrail: 06:00:12  Decrypt (KMS): AccessDenied. Key alias/fin-archive. Role: reporting-role is not authorized to perform kms:Decrypt on this key because no resource-based policy allows the kms:Decrypt action.
AWS console: Tested with: finance-app-role only
Key policy: alias/fin-archive: "Principal": { "AWS": "arn:aws:iam::111122223333:role/finance-app-role" },
```

**Why does reporting-role get AccessDenied now?** The objects are now encrypted with alias/fin-archive, and the key policy does not let reporting-role use kms:Decrypt.

Reading an SSE-KMS object makes S3 call kms:Decrypt for the reader. CloudTrail shows that call denied, because no resource-based policy allows it: the key policy names finance-app-role as a key user but not reporting-role, and it has no statement that lets IAM policies grant use of the key. The S3 permission is unchanged; the change was only tested with finance-app-role.

**The fix:** Add reporting-role to the key policy's KeyUsers statement, for kms:Decrypt. reporting-role can decrypt the objects it is allowed to read, and nothing else changes.

**Also worth doing:** Add reporting-role to the change's test plan for next time. Good practice: test a key change with every reader, not just one.

**Not these:**

- Switch the bucket back to SSE-S3. The audit requires a customer managed key, and the objects already re-encrypted with it would still need the key.
- Give reporting-role kms:* on every key in its IAM policy. Far too much, and it would not even work: this key policy does not let IAM policies grant use of the key.

The steps:

1. Read CloudTrail: GetObject fails because the KMS Decrypt call is denied for reporting-role.
2. Read the key policy: only finance-app-role is a key user, and IAM policies cannot grant this key.
3. Add reporting-role to the KeyUsers statement for kms:Decrypt.
4. Run the job again: Decrypt and GetObject OK.

```
aws kms get-key-policy --key-id <key-id> --policy-name default --output text > key-policy.json
# Add reporting-role to the KeyUsers statement, then:
aws kms put-key-policy --key-id <key-id> --policy-name default --policy file://key-policy.json
```

> With SSE-KMS, every reader needs the key as well as the bucket. Before you change a bucket's key, list everyone who reads it, and test the change with each of them.

## Expert

### Nobody can change the backup bucket any more

_Storage, Expert. Sam Green, Platform team._ The member account finance-archive-prod has no root password: the organisation uses centralised root access, run from the management account.

> "We need to update the lifecycle rules on contoso-backup-prod, but every change fails with AccessDenied, even with AdministratorAccess from TEAM. Even reading the bucket policy fails. The bucket was set up by a contractor who has left."

The evidence:

```
CloudTrail: Nov 14 11:02:55  DeleteVpcEndpoints: OK. vpce-0a1b2c3d, while retiring vpc-backup. User: AWSReservedSSO_AdministratorAccess/sam.green@contoso.co.uk.
CloudTrail: 09:22:41  AccessDenied: not authorized to perform s3:PutBucketLifecycleConfiguration with an explicit deny in a resource-based policy.
AWS console: vpce-0a1b2c3d: Deleted on 14 November, with vpc-backup
Bucket policy on contoso-backup-prod, from the change record CHG-4410: "Condition": { "StringNotEquals": { "aws:SourceVpce": "vpce-0a1b2c3d" } }
```

**Why is every change to the bucket denied?** The bucket policy denies all access that does not come through vpce-0a1b2c3d, and that endpoint was deleted in November, so nothing can match.

An explicit deny in a bucket policy beats every Allow, AdministratorAccess included. The Deny applies to any request that does not come through vpce-0a1b2c3d. That endpoint was deleted with vpc-backup on 14 November, and a new endpoint would get a new ID, so no request can ever match. Only the account's root user can still delete a bucket policy that denies everyone.

**The fix:** From the management account, run the privileged root task S3UnlockBucketPolicy for finance-archive-prod, and delete the bucket policy. A short root session, limited to that one task, removes the policy, and the root credentials stay removed.

**Also worth doing:** Then put a corrected bucket policy in place, checked with IAM Access Analyzer first. Good practice: the bucket still needs a policy, and this time one that cannot lock everyone out.

**Not these:**

- Create a new gateway endpoint and make the change through it. A new endpoint gets a new ID, so the condition still does not match.
- Turn root password recovery back on for the member account and sign in as root. It brings back long-term root credentials the organisation removed on purpose. The privileged root task does the job without them.
- Ask for AdministratorAccess in TEAM again. An explicit deny in a bucket policy beats every Allow, however much access you have.

The steps:

1. Read CloudTrail: an explicit deny in a resource-based policy, even for reading the policy.
2. Read the policy in the change record: everything is denied unless it comes through vpce-0a1b2c3d.
3. Find the endpoint: deleted on 14 November, and its ID can never come back.
4. From the management account, run the S3UnlockBucketPolicy root task for finance-archive-prod and delete the bucket policy.
5. Update the lifecycle rules, then apply a corrected policy.

```
# In the management account
aws sts assume-root --target-principal 111122223333 --task-policy-arn arn=arn:aws:iam::aws:policy/root-task/S3UnlockBucketPolicy
# With the temporary credentials it returns:
aws s3api delete-bucket-policy --bucket contoso-backup-prod
```

> A policy that denies everything except one endpoint, role or address locks out everyone when that thing goes. Build in a break-glass exception, check policies before you apply them, and know the privileged root task that recovers a locked bucket.

Log and error wording changes over time, so search for the key words, such as the code, the resource name or the identity, rather than whole sentences. The logs in the lab are simplified to teach the steps.

[Back to the AWS track](README.md).
