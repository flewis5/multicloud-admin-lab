#!/usr/bin/env bash
# Creates a private, recoverable storage account for one team's documents, the way the lab's Storage tab builds it:
# zone-redundant, no anonymous access, no account keys (Entra ID only), TLS 1.2, network locked down,
# soft delete and versioning, cheaper tier after 30 days, tags and a delete lock on the resource group.
#
# Run in Azure Cloud Shell (bash) or anywhere with Azure CLI, signed in with "az login" (MFA is required).
# Usage:   ./new-secure-storage.sh <resource-group> <storage-account> [location] [office-cidr]
# Example: ./new-secure-storage.sh rg-finance-archive-prod-uksouth stfinarchprod01 uksouth 203.0.113.0/24
# Options (environment variables):
#   READER_GROUP_ID   object ID of an Entra group to give Storage Blob Data Reader on the account
#   RETENTION_DAYS    soft delete days for blobs and containers (default 14; Microsoft recommends at least 7)
#   COST_CENTRE       CostCentre tag value (default FIN-200)
#   YES=1             do not ask before creating
set -euo pipefail

RG="${1:?Give the resource group name}"
NAME="${2:?Give the storage account name: 3 to 24 lowercase letters and numbers}"
LOCATION="${3:-uksouth}"
OFFICE_CIDR="${4:-}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
COST_CENTRE="${COST_CENTRE:-FIN-200}"
TAGS=("CostCentre=$COST_CENTRE" "Environment=prod" "Owner=finance")

if ! [[ "$NAME" =~ ^[a-z0-9]{3,24}$ ]]; then
  echo "Storage account names are 3 to 24 lowercase letters and numbers, unique across Azure." >&2; exit 1
fi
if [[ "$(az storage account check-name --name "$NAME" --query nameAvailable -o tsv)" != "true" ]]; then
  echo "The name $NAME is taken or not allowed. Pick another." >&2; exit 1
fi

echo "Subscription: $(az account show --query '[name, id]' -o tsv | paste -sd ' ')"
echo "Will create $NAME in $RG ($LOCATION), Standard_ZRS, private, Entra ID only."
if [[ "${YES:-}" != "1" ]]; then read -r -p "Continue? [y/N] " ok; [[ "$ok" =~ ^[Yy]$ ]] || exit 0; fi

az group create --name "$RG" --location "$LOCATION" --tags "${TAGS[@]}" --output none

az storage account create \
  --name "$NAME" --resource-group "$RG" --location "$LOCATION" \
  --kind StorageV2 --sku Standard_ZRS --access-tier Hot \
  --https-only true --min-tls-version TLS1_2 \
  --allow-blob-public-access false --allow-shared-key-access false \
  --default-action Deny --bypass AzureServices \
  --tags "${TAGS[@]}" --output none

if [[ -n "$OFFICE_CIDR" ]]; then
  az storage account network-rule add --resource-group "$RG" --account-name "$NAME" --ip-address "$OFFICE_CIDR" --output none
fi

az storage account blob-service-properties update --resource-group "$RG" --account-name "$NAME" \
  --enable-delete-retention true --delete-retention-days "$RETENTION_DAYS" \
  --enable-container-delete-retention true --container-delete-retention-days "$RETENTION_DAYS" \
  --enable-versioning true --output none

# Rarely read after the first month: move block blobs to Cool after 30 days, tidy old versions after 90.
POLICY=$(mktemp)
cat > "$POLICY" <<'JSON'
{ "rules": [ { "enabled": true, "name": "cool-after-30-days", "type": "Lifecycle",
  "definition": { "filters": { "blobTypes": [ "blockBlob" ] },
    "actions": { "baseBlob": { "tierToCool": { "daysAfterModificationGreaterThan": 30 } },
                 "version": { "delete": { "daysAfterCreationGreaterThan": 90 } } } } } ] }
JSON
az storage account management-policy create --resource-group "$RG" --account-name "$NAME" --policy "@$POLICY" --output none
rm -f "$POLICY"

SCOPE=$(az storage account show --name "$NAME" --resource-group "$RG" --query id -o tsv)
if [[ -n "${READER_GROUP_ID:-}" ]]; then
  az role assignment create --assignee-object-id "$READER_GROUP_ID" --assignee-principal-type Group \
    --role "Storage Blob Data Reader" --scope "$SCOPE" --output none
fi

az lock create --name do-not-delete --lock-type CanNotDelete --resource-group "$RG" \
  --notes "Finance archive: remove only through a change request" --output none

az storage account show --name "$NAME" --resource-group "$RG" \
  --query "{name:name, sku:sku.name, anonymous:allowBlobPublicAccess, sharedKey:allowSharedKeyAccess, tls:minimumTlsVersion, network:networkRuleSet.defaultAction}" -o table
echo
echo "Done. Key access is off, so people and apps need a data role (Storage Blob Data Reader or Contributor),"
echo "and Azure CLI data commands need --auth-mode login. The portal only shows files from an allowed network."
