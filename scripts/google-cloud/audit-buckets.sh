#!/usr/bin/env bash
# Read-only. For every bucket in a project: is public access prevention enforced, is uniform bucket-level
# access on, and does the bucket's IAM policy name allUsers or allAuthenticatedUsers (public)?
# Usage: ./audit-buckets.sh <project-id>
set -euo pipefail
PROJECT="${1:?Give the project ID}"

printf '%-45s %-14s %-8s %-8s\n' BUCKET PREVENTION UNIFORM PUBLIC
for b in $(gcloud storage buckets list --project="$PROJECT" --format="value(name)"); do
  pap=$(gcloud storage buckets describe "gs://$b" --format="value(public_access_prevention)")
  ubla=$(gcloud storage buckets describe "gs://$b" --format="value(uniform_bucket_level_access)")
  if gcloud storage buckets get-iam-policy "gs://$b" --format=json | grep -qE '"(allUsers|allAuthenticatedUsers)"'; then pub="YES"; else pub="no"; fi
  [[ "$pap" == "enforced" ]] || pap="NOT:${pap:-unset}"
  [[ "${ubla,,}" == "true" ]] && ubla="on" || ubla="OFF"
  printf '%-45s %-14s %-8s %-8s\n' "$b" "$pap" "$ubla" "$pub"
done
echo
echo "Public YES with prevention enforced is blocked, but remove the binding anyway. Enforce prevention"
echo "for the whole organisation with the constraint storage.publicAccessPrevention."
