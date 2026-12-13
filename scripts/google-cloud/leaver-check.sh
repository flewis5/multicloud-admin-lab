#!/usr/bin/env bash
# Read-only. Leaver check for Google Cloud: every IAM allow policy in the organisation that still names the person
# directly. Suspend them first in the Google Admin console (Directory > Users > the user > Suspend user): that signs
# them out of every session. Needs Cloud Asset Viewer (roles/cloudasset.viewer) on the organisation, and the Cloud
# Asset API turned on in the project gcloud uses.
# Usage: ./leaver-check.sh <organisation-id> <email>   for example: ./leaver-check.sh 123456789012 sam.reid@contoso.co.uk
set -euo pipefail
ORG="${1:?Give the organisation ID (gcloud organizations list)}"
EMAIL="${2:?Give the email address}"

echo "Roles that name $EMAIL directly, anywhere in organizations/$ORG:"
gcloud asset search-all-iam-policies --scope="organizations/$ORG" --query="policy:$EMAIL" \
  --flatten="policy.bindings[]" --format="table(resource, policy.bindings.role)"
echo
echo "Remove each of those bindings. Then check by hand:"
echo "  Groups: Admin console > Directory > Users > the user > Groups. Access through a group ends when they leave it."
echo "  Privileged Access Manager: revoke any grant of theirs that is still active."
echo "  Service account keys they created: gcloud iam service-accounts keys list --iam-account=<service account>"
echo "  A deleted user can be restored for 20 days: record what you removed in the ticket."
