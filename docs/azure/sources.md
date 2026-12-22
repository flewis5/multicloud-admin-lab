# 8/24 Elite Cloud Admin Lab: Azure sources and accuracy

Facts in the Azure track were checked against the provider's documentation on 13 December 2026, and the handbook's limits, retirements and recent changes on 22 December 2026. Clouds change often: check the current page before you rely on a detail for a client.

| Fact | Source |
|---|---|
| Azure storage account settings by wizard tab, defaults (secure transfer, key access, TLS 1.2) | [Microsoft Learn: Create a storage account](https://learn.microsoft.com/azure/storage/common/storage-account-create) |
| Remediate anonymous read access to blob data | [Microsoft Learn: Prevent anonymous read access](https://learn.microsoft.com/azure/storage/blobs/anonymous-read-access-prevent) |
| Disallow Shared Key authorization, and the built-in policy that enforces it | [Microsoft Learn: Prevent Shared Key authorization](https://learn.microsoft.com/azure/storage/common/shared-key-authorization-prevent) |
| Roles that include listkeys (Contributor, Owner, Storage Account Contributor) reach data through the account key | [Microsoft Learn: Authorize access to blob data in the portal](https://learn.microsoft.com/azure/storage/blobs/authorize-data-operations-portal) |
| Blob soft delete: Microsoft recommends at least 7 days | [Microsoft Learn: Soft delete for blobs](https://learn.microsoft.com/azure/storage/blobs/soft-delete-blob-overview) |
| User delegation SAS: 7 days at most | [Microsoft Learn: SAS expiration policy](https://learn.microsoft.com/azure/storage/common/sas-expiration-policy) |
| Tags: 50 per resource, not inherited from the resource group | [Microsoft Learn: Use tags to organise Azure resources](https://learn.microsoft.com/azure/azure-resource-manager/management/tag-resources) |
| Resource locks, and why ReadOnly blocks listing keys | [Microsoft Learn: Lock your resources](https://learn.microsoft.com/azure/azure-resource-manager/management/lock-resources) |
| Built-in Azure Policy definitions for storage | [Microsoft Learn: Azure Policy built-ins for Azure Storage](https://learn.microsoft.com/azure/storage/common/policy-reference) |
| Mandatory MFA for Azure sign-ins, including the CLI and PowerShell from October 2025 | [Microsoft Learn: Mandatory multifactor authentication for Azure](https://learn.microsoft.com/entra/identity/authentication/concept-mandatory-multifactor-authentication) |
| Leavers: disable, revoke sessions (Revoke-MgUserSignInSession), disable devices | [Microsoft Learn: Revoke user access in Microsoft Entra ID](https://learn.microsoft.com/entra/identity/users/users-revoke-access) |
| Key Vault: Azure RBAC is the default for new vaults from API version 2026-02-01 | [Microsoft Learn: Prepare for Key Vault API version 2026-02-01](https://learn.microsoft.com/azure/key-vault/general/access-control-default) |
| Key Vault soft delete: 7 to 90 days, set at creation; purge protection off by default and permanent once on | [Microsoft Learn: Azure Key Vault soft-delete overview](https://learn.microsoft.com/azure/key-vault/key-vault-ovw-soft-delete) |
| New virtual networks get private subnets by default (API versions released after 31 March 2026) | [Microsoft Learn: Default outbound access in Azure](https://learn.microsoft.com/azure/virtual-network/ip-services/default-outbound-access) |
| AzureBastionSubnet: that exact name, /26 or larger | [Microsoft Learn: About Bastion configuration settings](https://learn.microsoft.com/azure/bastion/configuration-settings) |
| Trusted launch VMs and the Enhanced backup policy (Standard only through recent CLI, PowerShell and REST versions) | [Microsoft Learn: Back up an Azure VM using Enhanced policy](https://learn.microsoft.com/azure/backup/backup-azure-vms-enhanced-policy) |
| Single-VM SLA of 99.9%: Premium SSD OS disk; Premium SSD, Premium SSD v2 or Ultra Disk data disks | [Microsoft Learn: High availability with Azure VMs and managed disks](https://learn.microsoft.com/azure/virtual-machines/disks-high-availability) |
| PIM role settings: activation from 1 to 24 hours; MFA or an authentication context, justification and ticket on activation; approval, with no default approvers for Azure resource roles | [Microsoft Learn: Configure Azure resource role settings in PIM](https://learn.microsoft.com/entra/id-governance/privileged-identity-management/pim-resource-roles-configure-role-settings) |
| PIM approvers cannot approve their own activation requests | [Microsoft Learn: Approve or deny requests in PIM](https://learn.microsoft.com/entra/id-governance/privileged-identity-management/pim-approval-workflow) |
| PIM needs Microsoft Entra ID P2 or Microsoft Entra ID Governance licences | [Microsoft Learn: Start using Privileged Identity Management](https://learn.microsoft.com/entra/id-governance/privileged-identity-management/pim-getting-started) |
| Allowed locations built-in policy, definition e56962a6-4747-49cd-b67b-bf8b01975c4c | [Microsoft Learn: Azure Policy built-in policy definitions](https://learn.microsoft.com/azure/governance/policy/samples/built-in-policies) |
| NAT gateway takes precedence over instance-level public IPs and load balancer rules for outbound traffic | [Microsoft Learn: What is Azure NAT Gateway?](https://learn.microsoft.com/azure/nat-gateway/nat-overview) |
| New virtual networks use private subnets after 31 March 2026: VMs need an explicit way out | [Microsoft Learn: Default outbound access in Azure](https://learn.microsoft.com/azure/virtual-network/ip-services/default-outbound-access) |
| Basic SKU public IPs retired on 30 September 2025 | [Microsoft Learn: Upgrade a basic public IP address to Standard SKU](https://learn.microsoft.com/azure/virtual-network/ip-services/public-ip-basic-upgrade-guidance) |
| NSG flow logs: none new after 30 June 2025, retired on 30 September 2027 | [Microsoft Learn: Migrate to virtual network flow logs](https://learn.microsoft.com/azure/network-watcher/nsg-flow-logs-migrate) |
| 4,000 role assignments per subscription, a fixed limit | [Microsoft Learn: Troubleshoot Azure RBAC limits](https://learn.microsoft.com/azure/role-based-access-control/troubleshoot-limits) |
| Management groups six levels below the root, 980 resource groups per subscription | [Microsoft Learn: Azure subscription and service limits](https://learn.microsoft.com/azure/azure-resource-manager/management/azure-subscription-service-limits) |
| Azure status page for wide outages | [Microsoft Learn: Azure status overview](https://learn.microsoft.com/azure/service-health/azure-status-overview) |

The consoles, the access checker and the terminal in the lab are simulations built from these sources. They show real setting names and real command syntax, but they do not cover every option, and nothing in the lab connects to a cloud.

[Back to the Azure track](README.md).
