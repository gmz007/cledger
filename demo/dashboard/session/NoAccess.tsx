import { Button, useToast } from 'cledger';
import { screens, type ScreenId } from '../screens';
import { roleNames, roles } from '../users/members';
import type { Workspace } from '../workspace';
import { MessagePage } from './MessagePage';

export function NoAccess(props: { screen: ScreenId; workspace: Workspace }) {
  const { screen, workspace } = props;
  const { user, members, logEvent } = workspace;
  const toast = useToast();

  const { label } = screens[screen];
  const allowedRoles = roleNames.filter((role) =>
    roles[role].screens.includes(screen),
  );
  const approver = members.find(
    ({ role, status }) => role === 'Administrator' && status === 'Active',
  );

  return (
    <MessagePage
      title={`You don’t have access to ${label}`}
      footnote={`Approver: ${approver?.email}`}
      actions={
        <>
          <Button onClick={() => window.history.back()}>Go back</Button>
          <Button
            variant="primary"
            onClick={() => {
              logEvent('access.request', label);
              toast.show({
                status: 'success',
                title: 'Access requested',
                description: `${approver?.name} can change your role.`,
              });
            }}
          >
            Request access
          </Button>
        </>
      }
    >
      Your role is {user.role}. {label} needs the role{' '}
      {allowedRoles.join(' or ')}.
    </MessagePage>
  );
}
