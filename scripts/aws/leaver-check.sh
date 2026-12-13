#!/usr/bin/env bash
# Read-only. Leaver check for AWS IAM Identity Center: the person's user ID, every account and permission set
# assigned to them by name, and the groups that still give them access. Run it with an administrator role in the
# account that manages IAM Identity Center (usually the management account).
# Usage: ./leaver-check.sh <user-name>        for example: ./leaver-check.sh sam.reid
set -euo pipefail
NAME="${1:?Give the IAM Identity Center user name}"

read -r INSTANCE STORE < <(aws sso-admin list-instances --query 'Instances[0].[InstanceArn,IdentityStoreId]' --output text)
USER_ID=$(aws identitystore get-user-id --identity-store-id "$STORE" \
  --alternate-identifier "{\"UniqueAttribute\":{\"AttributePath\":\"userName\",\"AttributeValue\":\"$NAME\"}}" \
  --query UserId --output text)
echo "User $NAME: user ID $USER_ID"
echo
echo "Assigned to them by name (account, permission set):"
aws sso-admin list-account-assignments-for-principal --instance-arn "$INSTANCE" --principal-id "$USER_ID" \
  --principal-type USER --query 'AccountAssignments[].[AccountId,PermissionSetArn]' --output text
echo
echo "Groups they are still in:"
for g in $(aws identitystore list-group-memberships-for-member --identity-store-id "$STORE" \
    --member-id "UserId=$USER_ID" --query 'GroupMemberships[].GroupId' --output text); do
  aws identitystore describe-group --identity-store-id "$STORE" --group-id "$g" --query DisplayName --output text
done
echo
echo "Next, in the console: IAM Identity Center > Users > $NAME > Disable user access, then Active sessions > Delete session."
echo "Role sessions that are already open last until they expire: add $USER_ID to the prepared deny policy"
echo "(scp-revoke-user-sessions.json) and keep it attached for as long as your longest permission set session."
echo "Then remove the assignments and group memberships above, and record what you did in the ticket."
