# 8/24 Elite Cloud Admin Lab: Google Cloud sources and accuracy

Facts in the Google Cloud track were checked against the provider's documentation on 13 December 2026, and the handbook's limits, retirements and recent changes on 22 December 2026. Clouds change often: check the current page before you rely on a detail for a client.

| Fact | Source |
|---|---|
| Creating buckets: defaults (US multi-region, Standard, 7-day soft delete) and gcloud flags | [Google Cloud: Create a bucket](https://cloud.google.com/storage/docs/creating-buckets) |
| Bucket naming rules | [Google Cloud: Buckets](https://cloud.google.com/storage/docs/buckets) |
| Signed URLs: 7 days at most | [Google Cloud: Signed URLs](https://cloud.google.com/storage/docs/access-control/signed-urls) |
| Restoring soft-deleted objects | [Google Cloud: Use soft-deleted objects](https://cloud.google.com/storage/docs/use-soft-deleted-objects) |
| IAM for Cloud Storage, convenience values and basic roles | [Google Cloud: IAM for Cloud Storage](https://cloud.google.com/storage/docs/access-control/iam) |
| Project ID rules: 6 to 30 characters, permanent | [Google Cloud: Create and manage projects](https://cloud.google.com/resource-manager/docs/creating-managing-projects) |
| Labels: 64 per resource, lowercase keys | [Google Cloud: Labels overview](https://cloud.google.com/resource-manager/docs/labels-overview) |
| Project liens block deletion | [Google Cloud: Protect projects with liens](https://cloud.google.com/resource-manager/docs/project-liens) |
| Resource location constraint and value groups | [Google Cloud: Restrict resource locations](https://cloud.google.com/resource-manager/docs/organization-policy/defining-locations) |
| Secure-by-default organisation policies | [Google Cloud: Secure by default organisations](https://cloud.google.com/resource-manager/docs/secure-by-default-organizations) |
| IAP TCP forwarding: allow 35.235.240.0/20 and grant IAP-secured Tunnel User | [Google Cloud: Use IAP for TCP forwarding](https://cloud.google.com/iap/docs/using-tcp-forwarding) |
| Shielded VM: vTPM and integrity monitoring on by default, Secure Boot off | [Google Cloud: Modify Shielded VM options](https://cloud.google.com/compute/docs/instances/modifying-shielded-vm) |
| Secret Manager roles: Secret Accessor reads values; Owner can too, Editor and Viewer cannot | [Google Cloud: Secret Manager access control with IAM](https://cloud.google.com/secret-manager/docs/access-control) |
| Secret Manager rotation schedules only send SECRET_ROTATE to Pub/Sub | [Google Cloud: Create rotation schedules in Secret Manager](https://cloud.google.com/secret-manager/docs/secret-rotation) |
| Data Access audit logs are off by default, except for BigQuery | [Google Cloud: Enable Data Access audit logs](https://cloud.google.com/logging/docs/audit/configure-data-access) |
| Privileged Access Manager entitlements: up to 20 requesters, grants from 30 minutes to 7 days, optional approval | [Google Cloud: Create entitlements in Privileged Access Manager](https://cloud.google.com/iam/docs/pam-create-entitlements) |
| Privileged Access Manager: you cannot approve your own request, and unanswered requests expire after 24 hours | [Google Cloud: Approve or deny grants with Privileged Access Manager](https://cloud.google.com/iam/docs/pam-approve-deny-grants) |
| gcloud pam entitlements and gcloud pam grants | [Google Cloud SDK reference: gcloud pam](https://cloud.google.com/sdk/gcloud/reference/pam) |
| 2-Step Verification enforcement, and the enrolment period for new users | [Google Workspace Admin Help: Deploy 2-Step Verification](https://support.google.com/a/answer/9176657) |
| Suspending a user resets their sign-in cookies | [Google Workspace Admin Help: Sign a user out of a managed Google Account](https://support.google.com/a/answer/178854) |
| A deleted user can be restored for 20 days | [Google Workspace Admin Help: Delete or remove a user from your organisation](https://support.google.com/a/answer/33314) |
| gcloud access tokens expire after 60 minutes; refresh tokens last until revoked | [Google Cloud: Mitigating compromised OAuth tokens for the Google Cloud CLI](https://cloud.google.com/architecture/bps-for-mitigating-gcloud-oauth-tokens) |
| Searching every IAM policy for a member with Cloud Asset Inventory | [Google Cloud SDK reference: gcloud asset search-all-iam-policies](https://cloud.google.com/sdk/gcloud/reference/asset/search-all-iam-policies) |
| Container Registry shut down: no new images after 18 March 2025 | [Google Cloud: Container Registry deprecation](https://cloud.google.com/container-registry/docs/deprecations/container-registry-deprecation) |
| 2-Step Verification required for Google Cloud users | [Google Cloud: 2-step verification requirement](https://cloud.google.com/docs/authentication/mfa-requirement) |
| Folders: 10 levels deep, 300 under one parent, names of 3 to 30 characters | [Google Cloud: Create and manage folders](https://cloud.google.com/resource-manager/docs/creating-managing-folders) |

The consoles, the access checker and the terminal in the lab are simulations built from these sources. They show real setting names and real command syntax, but they do not cover every option, and nothing in the lab connects to a cloud.

[Back to the Google Cloud track](README.md).
