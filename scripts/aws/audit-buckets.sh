#!/usr/bin/env bash
# Read-only. Checks account-level Block Public Access, then for every bucket: its own Block Public Access,
# whether its bucket policy is public, and whether versioning is on.
# Usage: ./audit-buckets.sh            (uses your current profile and account)
set -euo pipefail

ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
echo "Account $ACCOUNT"
if acct=$(aws s3control get-public-access-block --account-id "$ACCOUNT" \
    --query 'PublicAccessBlockConfiguration.[BlockPublicAcls,IgnorePublicAcls,BlockPublicPolicy,RestrictPublicBuckets]' --output text 2>/dev/null); then
  echo "Account-level Block Public Access: $acct"
else
  echo "Account-level Block Public Access: NOT SET (turn it on unless something truly must be public)"
fi
echo
printf '%-55s %-26s %-12s %-10s\n' BUCKET BLOCK_PUBLIC_ACCESS POLICY VERSIONING
for b in $(aws s3api list-buckets --query 'Buckets[].Name' --output text); do
  bpa=$(aws s3api get-public-access-block --bucket "$b" \
    --query 'PublicAccessBlockConfiguration.[BlockPublicAcls,IgnorePublicAcls,BlockPublicPolicy,RestrictPublicBuckets]' --output text 2>/dev/null | tr '\t' ',' || true)
  [[ -n "$bpa" ]] || bpa="NONE"
  [[ "$bpa" == "True,True,True,True" ]] && bpa="all on"
  pub=$(aws s3api get-bucket-policy-status --bucket "$b" --query PolicyStatus.IsPublic --output text 2>/dev/null || echo "no policy")
  [[ "$pub" == "True" ]] && pub="PUBLIC"
  ver=$(aws s3api get-bucket-versioning --bucket "$b" --query Status --output text 2>/dev/null || echo "unknown")
  [[ "$ver" == "Enabled" ]] || ver="OFF"
  printf '%-55s %-26s %-12s %-10s\n' "$b" "$bpa" "$pub" "$ver"
done
