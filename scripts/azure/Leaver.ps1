<#
.SYNOPSIS
    Closes the doors for a leaver in Microsoft Entra ID and Azure, in the order the lab's Leaver screen checks
    them: block sign-in, revoke sessions, disable their devices, remove directory roles and group memberships.
    Then it lists what is left to check by hand: Azure role assignments made to them by name, eligible roles in
    Privileged Identity Management, and their mailbox. Run it with -WhatIf first.

.DESCRIPTION
    Disabling the account stops new sign-ins, and revoking sessions ends their refresh tokens. An access token
    already issued can keep working until it expires, usually within about an hour; Continuous Access Evaluation
    ends it sooner in apps that support it.

    Groups that carry licences are kept unless you add -RemoveLicenceGroups, so you can convert the mailbox to
    a shared mailbox first. Dynamic groups and groups synced from on-premises AD are reported, not changed.

.EXAMPLE
    ./Leaver.ps1 -UserPrincipalName sam.reid@contoso.co.uk -WhatIf
    ./Leaver.ps1 -UserPrincipalName sam.reid@contoso.co.uk

.NOTES
    Needs the Microsoft.Graph PowerShell module. Signs in with the scopes User.ReadWrite.All, User.RevokeSessions.All,
    GroupMember.ReadWrite.All, RoleManagement.ReadWrite.Directory and Directory.AccessAsUser.All (disabling devices
    needs the Cloud Device Administrator or Intune Administrator role). Deleted users can be restored for 30 days.
#>
[CmdletBinding(SupportsShouldProcess)]
param(
    [Parameter(Mandatory)] [string] $UserPrincipalName,
    [switch] $RemoveLicenceGroups
)
$ErrorActionPreference = 'Stop'

Connect-MgGraph -Scopes 'User.ReadWrite.All', 'User.RevokeSessions.All', 'GroupMember.ReadWrite.All', 'RoleManagement.ReadWrite.Directory', 'Directory.AccessAsUser.All' -NoWelcome

$user = Get-MgUser -UserId $UserPrincipalName -Property Id, DisplayName, AccountEnabled, OnPremisesSyncEnabled
Write-Host "Leaver: $($user.DisplayName) ($UserPrincipalName), object ID $($user.Id)"
if ($user.OnPremisesSyncEnabled) {
    Write-Warning 'This account is synced from on-premises AD: disable it there too, or the next sync turns it back on.'
}

# 1. Block sign-in, 2. end their sessions (refresh tokens; access tokens can live up to about an hour).
if ($PSCmdlet.ShouldProcess($UserPrincipalName, 'Block sign-in')) { Update-MgUser -UserId $user.Id -AccountEnabled:$false }
if ($PSCmdlet.ShouldProcess($UserPrincipalName, 'Revoke sign-in sessions')) { $null = Revoke-MgUserSignInSession -UserId $user.Id }

# 3. Disable their registered devices.
foreach ($device in Get-MgUserRegisteredDevice -UserId $user.Id -All) {
    $label = $device.AdditionalProperties['displayName']
    if ($PSCmdlet.ShouldProcess("$label ($($device.Id))", 'Disable device')) { Update-MgDevice -DeviceId $device.Id -AccountEnabled:$false }
}

# 4. Remove active directory role assignments. Eligible (PIM) assignments are listed for you to remove.
foreach ($assignment in Get-MgRoleManagementDirectoryRoleAssignment -Filter "principalId eq '$($user.Id)'" -All) {
    $role = Get-MgRoleManagementDirectoryRoleDefinition -UnifiedRoleDefinitionId $assignment.RoleDefinitionId
    if ($PSCmdlet.ShouldProcess($role.DisplayName, 'Remove directory role')) { Remove-MgRoleManagementDirectoryRoleAssignment -UnifiedRoleAssignmentId $assignment.Id }
}
foreach ($eligible in Get-MgRoleManagementDirectoryRoleEligibilitySchedule -Filter "principalId eq '$($user.Id)'" -All) {
    Write-Warning "Eligible role $($eligible.RoleDefinitionId): remove it in Privileged Identity Management."
}

# 5. Group memberships: this is what removes the Azure access their groups hold.
foreach ($member in Get-MgUserMemberOf -UserId $user.Id -All) {
    if ($member.AdditionalProperties['@odata.type'] -ne '#microsoft.graph.group') { continue }
    $group = Get-MgGroup -GroupId $member.Id -Property Id, DisplayName, GroupTypes, OnPremisesSyncEnabled, AssignedLicenses
    if ($group.GroupTypes -contains 'DynamicMembership') { Write-Warning "$($group.DisplayName) is dynamic: change the attributes it uses instead."; continue }
    if ($group.OnPremisesSyncEnabled) { Write-Warning "$($group.DisplayName) is synced from AD: remove them there."; continue }
    if ($group.AssignedLicenses.Count -gt 0 -and -not $RemoveLicenceGroups) { Write-Host "Kept licence group $($group.DisplayName): convert the mailbox first, then run with -RemoveLicenceGroups."; continue }
    if ($PSCmdlet.ShouldProcess($group.DisplayName, 'Remove from group')) { Remove-MgGroupMemberByRef -GroupId $group.Id -DirectoryObjectId $user.Id }
}

# 6. Things they own that will outlive them.
foreach ($owned in Get-MgUserOwnedObject -UserId $user.Id -All) {
    Write-Host "Owns $($owned.AdditionalProperties['@odata.type'] -replace '#microsoft.graph.', ''): $($owned.AdditionalProperties['displayName']). Give it a new owner and rotate any secrets they knew."
}

Write-Host ''
Write-Host 'Still to do by hand:'
Write-Host "  Azure: find role assignments made to them by name, and remove each one:"
Write-Host "         az role assignment list --all --assignee $($user.Id) --output table"
Write-Host '  PIM: Privileged Identity Management > Azure resources: remove any eligible or active assignments of theirs.'
Write-Host '  Secrets: rotate any shared passwords, keys or app secrets they knew, and check the Key Vault access logs.'
Write-Host '  Mail: convert the mailbox to a shared mailbox or set forwarding, as your leaver policy says.'
Write-Host '  Record what you did and when in the ticket.'
