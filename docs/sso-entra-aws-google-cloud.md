# Single sign-on: Microsoft Entra ID into AWS and Google Cloud

One identity for everything: people sign in with their Entra ID account, Entra applies MFA and Conditional Access, and SCIM provisioning creates, updates and removes their accounts in AWS IAM Identity Center and Cloud Identity. This guide follows the two SSO screens in the lab (Identity & SSO tab) and the missions and tickets built on them.

Facts were checked against Microsoft, AWS and Google Cloud documentation on 11 December 2026. Menus move: if a step does not match what you see, check the current guide linked at the end.

## The two halves of every federation

| Half | What it does | Protocol | If it breaks |
|---|---|---|---|
| Sign-in (SSO) | Proves who someone is, without the cloud ever seeing their password | SAML 2.0 | Nobody can sign in, or one person signs in and "cannot be found" |
| Provisioning | Creates, updates and disables the matching account in the cloud | SCIM 2.0 | New starters are missing, leavers keep their accounts |

You need both. SSO without provisioning means someone still creates and deletes accounts by hand. Provisioning without SSO means a second password.

## Entra ID into AWS IAM Identity Center

Do this in the management account (or the delegated administrator account for IAM Identity Center) with IAM Identity Center already enabled.

### 1. Change the AWS identity source

1. IAM Identity Center > Settings > Identity source > Actions > Change identity source > External identity provider.
2. Download the service provider metadata file. Keep this page open.

### 2. Add the Entra gallery app

1. Entra admin center > Enterprise applications > New application, and search for **AWS IAM Identity Center**. Do not pick AWS Single-Account Access: that is one app per account and has no provisioning.
2. Single sign-on > SAML > Upload metadata file: the AWS file fills the Identifier and Reply URL, so there are no typos.
3. Sign on URL: your AWS access portal URL, `https://d-xxxxxxxxxx.awsapps.com/start`, so the My Apps tile works.
4. SAML Certificates > Federation Metadata XML > Download.

### 3. Finish the trust in AWS

1. Back on the AWS page, upload the Entra Federation Metadata XML as the IdP SAML metadata.
2. Review, type **ACCEPT** and change the identity source. AWS now trusts Entra's signature; Entra owns passwords and MFA.

### 4. Turn on provisioning (SCIM)

1. IAM Identity Center > Settings > Automatic provisioning > Enable. Copy the SCIM endpoint and the access token. **The token is shown only once.**
2. Entra > the app > Provisioning > Automatic. Tenant URL: the SCIM endpoint. Secret Token: the access token. Test Connection, then Save.
3. Scope: **Sync only assigned users and groups**, so the whole tenant does not appear in AWS.
4. Start provisioning. Entra runs a cycle roughly every 40 minutes; Provision on demand pushes one user straight away for testing.

### 5. Assign groups, directly

1. Entra > the app > Properties > Assignment required: **Yes**.
2. Users and groups: assign the groups that need AWS, for example AWS-Platform-Admins, AWS-Finance-Readers and AWS-Developers.
3. **Assign those groups directly.** Provisioning to IAM Identity Center does not unpack nested groups: if you assign AWS-Users, which contains the three team groups, only direct members of AWS-Users arrive.

### 6. Permission sets

1. IAM Identity Center > Permission sets: AdministratorAccess, ReadOnlyAccess, PowerUserAccess or your own.
2. AWS accounts > select the account > Assign users or groups: each group with the permission set it needs, on the account it needs it. For example AWS-Platform-Admins with AdministratorAccess on prod, AWS-Finance-Readers with ReadOnlyAccess on prod, AWS-Developers with PowerUserAccess on dev.
3. Session duration: permission sets default to **1 hour** and allow up to **12 hours**. Keep admin sessions short: a disabled user's open console session can last this long.

### 7. Renewals: nothing may expire without warning

| What | Lifetime | Warning | When it lapses |
|---|---|---|---|
| Entra SAML signing certificate | 3 years by default | Emails 60, 30 and 7 days before, to the notification addresses on the app | Every AWS sign-in fails with a SAML error |
| AWS SCIM access token | 1 year | AWS reminds you from 90 days before | Provisioning stops: starters missing, leavers not disabled |

Put a shared mailbox on the certificate notification list, not one person. AWS lets you have two SCIM tokens at once, so you can create the new one, put it in Entra, then delete the old one with no gap. When you roll the certificate, make the new one active in Entra and upload the new Federation Metadata XML to AWS in the same change.

### 8. Leavers: closing AWS the same day

Disabling someone in Entra stops new sign-ins, and the next provisioning cycle disables them in IAM Identity Center. It does **not** end an IAM role session they already have open, which lasts up to the permission set's session duration (12 hours at most).

Prepare this before you need it: a service control policy that denies everything for a placeholder user ID.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Deny",
      "Action": ["*"],
      "Resource": "*",
      "Condition": {
        "StringEquals": {
          "identitystore:userId": ["Add user ID here"]
        }
      }
    }
  ]
}
```

On the day:

1. Disable the user in Entra and revoke their sign-in sessions.
2. Copy their User ID from IAM Identity Center > Users > the user > General information, and add it to the deny policy. Keep it there for at least 12 hours.
3. IAM Identity Center > Users > the user > Active sessions: select the sessions and choose Delete session.
4. Check CloudTrail for anything they did after they were disabled.

SCPs do not apply to the management account, which is one more reason to keep workloads and people out of it.

### Common faults

| Symptom | Likely cause | Fix |
|---|---|---|
| A new engineer gets "user not found" or is missing in AWS | They are in a nested group, or not assigned, or provisioning has not run | Assign the team group directly; use Provision on demand; check the provisioning logs |
| One user fails with "Currently list attributes only allow single item" | A multi-value attribute, often a second email or phone number | Clear the extra values or remove that attribute mapping |
| Everyone fails to sign in one morning with a SAML error | The Entra signing certificate expired or was rolled without updating AWS | Make the new certificate active and upload the new metadata to AWS |
| Starters stopped appearing months ago | The SCIM token expired | Create a new token in AWS and update the Secret Token in Entra |
| A leaver was still working hours after being disabled | An open role session | Use the prepared deny policy and delete the active session |

## Entra ID into Google Cloud (Cloud Identity or Google Workspace)

Google Cloud uses Cloud Identity (or Google Workspace) as its directory. Entra provisions users and groups into it and is the SAML identity provider for it. Your domain must be verified in Cloud Identity first.

### 1. A provisioning app and an SSO app

Add the Entra gallery app **Google Cloud/G Suite Connector by Microsoft twice**: once for provisioning, once for single sign-on. Keeping them apart means a sign-in change cannot break provisioning, and the reverse.

### 2. Provisioning that does not depend on one person

1. In the Google Admin console, create an organisational unit such as **Automation** and a dedicated user in it for provisioning, for example `azuread-provisioning@yourdomain`, with the admin rights Google's guide lists.
2. Entra > the provisioning app > Provisioning > Automatic > Authorise: sign in as that dedicated user, not your own account. Provisioning runs as whoever authorised it, so if that person leaves, it stops.
3. Scope: **Sync only assigned users and groups**. Assign the groups that should have Google Cloud accounts.
4. Attribute mappings: decide how users are matched, by user principal name or by email address. Whatever you choose, SSO must send the same value as its Name ID (step 3).

### 3. SSO: an SSO profile in Google, SAML in Entra

1. Admin console > Security > Authentication > SSO with third-party IdP > add a SAML profile, for example "Entra ID".
2. From the Entra SSO app, enter the sign-in URL and entity ID, and upload Entra's token-signing certificate (Base64).
3. Copy the profile's Entity ID and ACS URL into the Entra SSO app's Basic SAML Configuration.
4. **Name ID:** send the same attribute that provisioning matched on (`user.userprincipalname` if you matched by UPN). If the two differ, Entra signs people in and Google answers that it cannot find their account.

### 4. Assign the profile, with an exception

1. Manage SSO profile assignments: the whole organisation uses the Entra ID profile.
2. Override for the **Automation** OU: **None**. The provisioning user must keep signing in with Google credentials, or provisioning breaks.
3. Domain-specific service URLs: turn on automatic redirect to the third-party IdP, so people go straight to Entra.

### 5. Test like a user, protect the exceptions

1. Test with a normal user in a pilot OU, assigned the profile. **Super admins always sign in with their Google credentials and never use SSO**, so a super admin test proves nothing.
2. Enforce 2-step verification for super admins and the provisioning user. These accounts bypass Entra, so Entra's MFA does not protect them.
3. Then roll out OU by OU.

### Common faults

| Symptom | Likely cause | Fix |
|---|---|---|
| Entra signs them in, then Google says it cannot find the account | Name ID does not match the provisioned primary email | Send the attribute provisioning matched on, or fix the mapping |
| Provisioning fails after SSO went live | The provisioning user is now sent to Entra | Set the Automation OU's profile assignment to None |
| Provisioning stopped when an engineer left | It was authorised with their account | Re-authorise with the dedicated provisioning user |
| SSO "works" in testing but not for staff | It was tested with a super admin | Test with a normal user in a pilot OU |
| Everyone fails with a signature error | The Entra certificate rolled and Google has the old one | Upload the new certificate to the SSO profile |

## Checklist for a change review

- [ ] Gallery apps used, with Assignment required on
- [ ] Provisioning scoped to assigned users and groups
- [ ] Groups assigned directly (no nesting for AWS)
- [ ] SSO Name ID matches what provisioning creates
- [ ] Least-privilege permission sets, short admin sessions
- [ ] Certificate notifications to a shared mailbox; SCIM token date in the team calendar
- [ ] Break-glass and provisioning accounts excluded from SSO, protected with MFA, tested quarterly
- [ ] Leaver runbook includes the AWS deny policy and session deletion

## Sources

- Microsoft Learn: [Configure AWS IAM Identity Center for automatic user provisioning](https://learn.microsoft.com/entra/identity/saas-apps/aws-single-sign-on-provisioning-tutorial) and [Manage certificates for federated single sign-on](https://learn.microsoft.com/entra/identity/enterprise-apps/tutorial-manage-certificates-for-federated-single-sign-on)
- AWS: [Microsoft Entra ID as an identity source](https://docs.aws.amazon.com/singlesignon/latest/userguide/idp-microsoft-entra.html), [SCIM access tokens](https://docs.aws.amazon.com/singlesignon/latest/userguide/provision-automatically.html), [Use a Deny policy to revoke active user permissions](https://docs.aws.amazon.com/singlesignon/latest/userguide/prereqs-revoking-user-permissions.html) and [Revoke active IAM role sessions](https://docs.aws.amazon.com/singlesignon/latest/userguide/revoke-user-permissions.html)
- Google Cloud: [Federating Google Cloud with Microsoft Entra ID](https://cloud.google.com/architecture/identity/federating-gcp-with-azure-active-directory) and [Microsoft Entra ID user provisioning and single sign-on](https://cloud.google.com/architecture/identity/federating-gcp-with-azure-ad-configuring-provisioning-and-single-sign-on)
