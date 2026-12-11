#!/usr/bin/env bash
# Creates a private, recoverable S3 bucket the way the lab's Storage tab builds it:
# Block Public Access (all four settings), ACLs disabled, versioning, optional SSE-KMS with an S3 Bucket Key,
# tags, and a lifecycle rule to cheaper classes for rarely read files.
#
# Run in AWS CloudShell or anywhere with AWS CLI v2, signed in (for example "aws sso login --profile <name>").
# Usage:   ./new-secure-bucket.sh <bucket-name> [region] [kms-key-arn]
# Example: ./new-secure-bucket.sh contoso-fin-archive-111122223333-eu-west-2 eu-west-2
# Options (environment variables):
#   COST_CENTRE   CostCentre tag value (default FIN-200)
#   YES=1         do not ask before creating
set -euo pipefail

BUCKET="${1:?Give the bucket name: 3 to 63 lowercase letters, numbers, dots and hyphens}"
REGION="${2:-eu-west-2}"
KMS_KEY="${3:-}"
COST_CENTRE="${COST_CENTRE:-FIN-200}"

if ! [[ "$BUCKET" =~ ^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$ ]] || [[ "$BUCKET" == *..* ]] || [[ "$BUCKET" =~ ^(xn--|sthree-|amzn-s3-demo-) ]] || [[ "$BUCKET" =~ (-s3alias|--ol-s3|\.mrap|--x-s3|--table-s3)$ ]]; then
  echo "Not a valid general purpose bucket name. See docs/sources.md for the naming rules." >&2; exit 1
fi

ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
echo "Account $ACCOUNT. Will create s3://$BUCKET in $REGION, private and versioned."
if [[ "${YES:-}" != "1" ]]; then read -r -p "Continue? [y/N] " ok; [[ "$ok" =~ ^[Yy]$ ]] || exit 0; fi

# us-east-1 takes no LocationConstraint; every other Region needs one.
if [[ "$REGION" == "us-east-1" ]]; then
  aws s3api create-bucket --bucket "$BUCKET" --region "$REGION" >/dev/null
else
  aws s3api create-bucket --bucket "$BUCKET" --region "$REGION" --create-bucket-configuration "LocationConstraint=$REGION" >/dev/null
fi

# New buckets already block public access and disable ACLs. Setting them explicitly documents the intent.
aws s3api put-public-access-block --bucket "$BUCKET" \
  --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
aws s3api put-bucket-ownership-controls --bucket "$BUCKET" --ownership-controls 'Rules=[{ObjectOwnership=BucketOwnerEnforced}]'
aws s3api put-bucket-versioning --bucket "$BUCKET" --versioning-configuration Status=Enabled

# Every new object is encrypted with SSE-S3 already. Use your own KMS key when the brief asks for it.
if [[ -n "$KMS_KEY" ]]; then
  aws s3api put-bucket-encryption --bucket "$BUCKET" --server-side-encryption-configuration \
    "{\"Rules\":[{\"ApplyServerSideEncryptionByDefault\":{\"SSEAlgorithm\":\"aws:kms\",\"KMSMasterKeyID\":\"$KMS_KEY\"},\"BucketKeyEnabled\":true}]}"
fi

aws s3api put-bucket-tagging --bucket "$BUCKET" \
  --tagging "TagSet=[{Key=CostCentre,Value=$COST_CENTRE},{Key=Environment,Value=prod},{Key=Owner,Value=finance}]"

# Rarely read after the first month: Standard-IA at 30 days, Glacier Instant Retrieval at 90 (still opens instantly).
# Old versions are removed 90 days after they stop being current.
aws s3api put-bucket-lifecycle-configuration --bucket "$BUCKET" --lifecycle-configuration '{
  "Rules": [ { "ID": "cheaper-when-cold", "Status": "Enabled", "Filter": { "Prefix": "" },
    "Transitions": [ { "Days": 30, "StorageClass": "STANDARD_IA" }, { "Days": 90, "StorageClass": "GLACIER_IR" } ],
    "NoncurrentVersionExpiration": { "NoncurrentDays": 90 } } ] }'

aws s3api get-public-access-block --bucket "$BUCKET" --output table
echo "Done. Grant read access with an IAM Identity Center permission set or a bucket policy for named roles,"
echo "and share single files with presigned URLs (7 days at most, and never longer than the signer's session)."
