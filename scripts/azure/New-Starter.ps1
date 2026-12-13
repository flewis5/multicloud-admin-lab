<#
.SYNOPSIS
    Creates a new starter in Microsoft Entra ID the way the lab's New starter screen does: usage location set
    (licences depend on it), department and job title for dynamic groups, a manager, group memberships,
    and a one-time Temporary Access Pass instead of a password to hand over.

.DESCRIPTION
    Groups do the real work: licences come from a licensing group, and Azure access from groups that hold
    role assignments, so the starter gets exactly what the group gets and nothing granted to them by name.
    Admin roles are never added here: make people eligible in Privileged Identity Management instead.
    Run it with -WhatIf first.

.EXAMPLE
    ./New-Starter.ps1 -GivenName Priya -Surname Shah -Domain contoso.co.uk -UsageLocation GB `
        -Department Finance -JobTitle 'Finance Analyst' -ManagerUpn sam.jones@contoso.co.uk `
        -Groups 'Licence-M365-E3', 'Finance-Analysts', 'Finance-Azure-Readers'

.NOTES
    Needs the Microsoft.Graph PowerShell module (Install-Module Microsoft.Graph -Scope CurrentUser).
    Signs in with the scopes User.ReadWrite.All, GroupMember.ReadWrite.All and UserAuthenticationMethod.ReadWrite.All.
    Temporary Access Pass must be enabled in Entra > Authentication methods > Policies, and the lifetime you ask
    for must sit inside that policy's limits.
#>
[CmdletBinding(SupportsShouldProcess)]
param(
    [Parameter(Mandatory)] [string] $GivenName,
    [Parameter(Mandatory)] [string] $Surname,
    [Parameter(Mandatory)] [string] $Domain,
    [Parameter(Mandatory)] [ValidatePattern('^[A-Z]{2}$')] [string] $UsageLocation,
    [string] $Department,
    [string] $JobTitle,
    [string] $ManagerUpn,
    [string[]] $Groups = @(),
    [ValidateRange(10, 43200)] [int] $TapLifetimeMinutes = 480
)
$ErrorActionPreference = 'Stop'

Connect-MgGraph -Scopes 'User.ReadWrite.All', 'GroupMember.ReadWrite.All', 'UserAuthenticationMethod.ReadWrite.All' -NoWelcome

$nick = ("$GivenName.$Surname").ToLowerInvariant() -replace '[^a-z0-9.]', ''
$upn = "$nick@$Domain"
if (Get-MgUser -Filter "userPrincipalName eq '$upn'") { throw "$upn already exists. Pick another name or check for a returning starter." }

# A long random password that nobody sees or sends. The starter signs in once with the Temporary Access Pass
# and registers a passkey or the Authenticator app.
$bytes = New-Object byte[] 24
[System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
$password = [Convert]::ToBase64String($bytes) + 'a1!'

$user = @{
    AccountEnabled    = $true
    DisplayName       = "$GivenName $Surname"
    GivenName         = $GivenName
    Surname           = $Surname
    MailNickname      = $nick
    UserPrincipalName = $upn
    UsageLocation     = $UsageLocation
    PasswordProfile   = @{ Password = $password; ForceChangePasswordNextSignIn = $true }
}
if ($Department) { $user.Department = $Department }
if ($JobTitle) { $user.JobTitle = $JobTitle }

if (-not $PSCmdlet.ShouldProcess($upn, 'Create the user, set the manager, add groups and issue a Temporary Access Pass')) { return }

$new = New-MgUser @user
Write-Host "Created $upn ($($new.Id)), usage location $UsageLocation."

if ($ManagerUpn) {
    $manager = Get-MgUser -UserId $ManagerUpn
    Set-MgUserManagerByRef -UserId $new.Id -BodyParameter @{ '@odata.id' = "https://graph.microsoft.com/v1.0/users/$($manager.Id)" }
    Write-Host "Manager: $ManagerUpn"
}

foreach ($name in $Groups) {
    $group = @(Get-MgGroup -Filter "displayName eq '$name'")
    if ($group.Count -ne 1) { Write-Warning "Expected one group called '$name', found $($group.Count). Not added."; continue }
    New-MgGroupMember -GroupId $group[0].Id -DirectoryObjectId $new.Id
    Write-Host "Added to $name"
}

$tap = New-MgUserAuthenticationTemporaryAccessPassMethod -UserId $new.Id -BodyParameter @{
    lifetimeInMinutes = $TapLifetimeMinutes
    isUsableOnce      = $true
}
Write-Host ''
Write-Host "Temporary Access Pass (one use, $TapLifetimeMinutes minutes): $($tap.TemporaryAccessPass)"
Write-Host 'Give it to the starter or their manager through a channel you trust: never by email to the new mailbox.'
Write-Host 'Their Azure access arrives with the groups. Role assignments can take a few minutes to apply after the first sign-in.'
