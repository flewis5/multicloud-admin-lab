#!/usr/bin/env bash
# Read-only. Lists the storage accounts in the current subscription and flags the settings the lab checks:
# anonymous blob access, Shared Key (account keys), minimum TLS, public network access and blob soft delete.
# A blank (null) setting on an older account counts as allowed, so it is flagged too.
# Usage: ./audit-storage.sh            (current subscription)
#        ./audit-storage.sh --all      (every subscription you can read)
set -euo pipefail

subs=("$(az account show --query id -o tsv)")
if [[ "${1:-}" == "--all" ]]; then mapfile -t subs < <(az account list --query "[?state=='Enabled'].id" -o tsv); fi

printf '%-24s %-30s %-10s %-10s %-11s %-10s %-8s\n' ACCOUNT RESOURCE_GROUP ANONYMOUS KEYS TLS NETWORK SOFTDEL
for sub in "${subs[@]}"; do
  az storage account list --subscription "$sub" \
    --query "[].[name, resourceGroup, to_string(allowBlobPublicAccess), to_string(allowSharedKeyAccess), to_string(minimumTlsVersion), to_string(networkRuleSet.defaultAction)]" -o tsv |
  while IFS=$'\t' read -r name rg anon keys tls net; do
    sd=$(az storage account blob-service-properties show --subscription "$sub" --account-name "$name" --resource-group "$rg" \
      --query "to_string(deleteRetentionPolicy.enabled)" -o tsv 2>/dev/null || echo "unknown")
    [[ "$anon" == "false" ]] && anon="off" || anon="ALLOWED"
    [[ "$keys" == "false" ]] && keys="off" || keys="ON"
    [[ "$tls" == "TLS1_2" || "$tls" == "TLS1_3" ]] || tls="OLD:$tls"
    [[ "$net" == "Deny" ]] && net="locked" || net="ALL"
    [[ "$sd" == "true" ]] && sd="on" || sd="OFF"
    printf '%-24s %-30s %-10s %-10s %-11s %-10s %-8s\n' "$name" "$rg" "$anon" "$keys" "$tls" "$net" "$sd"
  done
done
echo
echo "Capitals need a look: ALLOWED anonymous access, Shared Key ON, OLD TLS, network open to ALL, soft delete OFF."
