#!/usr/bin/env bash
# Creates a private, recoverable Cloud Storage bucket the way the lab's Storage tab builds it:
# in your region, uniform bucket-level access, public access prevention enforced, soft delete,
# object versioning, labels, and read access for one named group only.
#
# Run in Cloud Shell or anywhere with the Google Cloud CLI, signed in with "gcloud auth login".
# Usage:   ./new-secure-bucket.sh <project-id> <bucket-name> [location] [reader-group-email]
# Example: ./new-secure-bucket.sh fin-archive-prod-uk contoso-fin-archive-prod-uk europe-west2 finance-analysts@contoso.co.uk
# Options (environment variables):
#   SOFT_DELETE   soft delete duration (default 14d; 7d is Google's default, 0 turns it off)
#   AUTOCLASS=1   let Autoclass move rarely read objects to colder classes
#   COST_CENTRE   cost-centre label, lowercase (default fin-200)
#   YES=1         do not ask before creating
set -euo pipefail

PROJECT="${1:?Give the project ID}"
BUCKET="${2:?Give the bucket name: 3 to 63 lowercase letters, numbers, hyphens, underscores and dots}"
LOCATION="${3:-europe-west2}"
READERS="${4:-}"
SOFT_DELETE="${SOFT_DELETE:-14d}"
COST_CENTRE="${COST_CENTRE:-fin-200}"

if ! [[ "$BUCKET" =~ ^[a-z0-9][a-z0-9._-]{1,61}[a-z0-9]$ ]] || [[ "$BUCKET" == goog* ]] || [[ "$BUCKET" == *google* ]]; then
  echo "Bucket names are 3 to 63 lowercase characters, start and end with a letter or number, and cannot start with goog or contain google." >&2; exit 1
fi

echo "Will create gs://$BUCKET in project $PROJECT ($LOCATION), private, soft delete $SOFT_DELETE."
if [[ "${YES:-}" != "1" ]]; then read -r -p "Continue? [y/N] " ok; [[ "$ok" =~ ^[Yy]$ ]] || exit 0; fi

extra=()
[[ "${AUTOCLASS:-}" == "1" ]] && extra+=(--enable-autoclass)
gcloud storage buckets create "gs://$BUCKET" --project="$PROJECT" --location="$LOCATION" \
  --default-storage-class=STANDARD --uniform-bucket-level-access --public-access-prevention \
  --soft-delete-duration="$SOFT_DELETE" "${extra[@]}"

gcloud storage buckets update "gs://$BUCKET" --versioning \
  --update-labels="cost-centre=$COST_CENTRE,environment=prod,owner=finance"

# New buckets let project Viewers read objects through a convenience binding. Remove it, so only named groups can.
gcloud storage buckets remove-iam-policy-binding "gs://$BUCKET" \
  --member="projectViewer:$PROJECT" --role=roles/storage.legacyObjectReader >/dev/null || true

if [[ -n "$READERS" ]]; then
  gcloud storage buckets add-iam-policy-binding "gs://$BUCKET" \
    --member="group:$READERS" --role=roles/storage.objectViewer >/dev/null
fi

gcloud storage buckets describe "gs://$BUCKET" \
  --format="default(name, location, public_access_prevention, uniform_bucket_level_access, versioning_enabled, labels)"
echo "Done. Share single files with signed URLs (7 days at most), never allUsers."
