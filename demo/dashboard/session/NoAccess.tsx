import { useQueries } from '@tanstack/react-query';
import { Button, useToast } from 'cledger';
import { membersQuery, rolesQuery } from '../data/members';
import { requestAccess } from '../data/session';
import { useChange } from '../data/useChange';
import { screens, type ScreenId } from '../screens';
import { roleNames, type Member } from '../users/members';
import { MessagePage } from './MessagePage';

export function NoAccess(props: { screen: ScreenId; user: Member }) {
  const { screen, user } = props;
  const [{ data: members = [] }, { data: roles }] = useQueries({
    queries: [membersQuery, rolesQuery],
  });
  const toast = useToast();

  const { label } = screens[screen];
  const allowedRoles = roleNames.filter((role) =>
    roles?.[role].includes(screen),
  );
  const approver = members.find(
    ({ role, status }) => role === 'Administrator' && status === 'Active',
  );
  const request = useChange(requestAccess, () =>
    toast.show({
      status: 'success',
      title: 'Access requested',
      description: approver && `${approver.name} can change your role.`,
    }),
  );

  return (
    <MessagePage
      title={`You don’t have access to ${label}`}
      footnote={`Approver: ${approver?.email ?? '…'}`}
      actions={
        <>
          <Button onClick={() => window.history.back()}>Go back</Button>
          <Button
            variant="primary"
            loading={request.isPending}
            onClick={() => request.mutate(label)}
          >
            Request access
          </Button>
        </>
      }
    >
      Your role is {user.role}. {label} needs the role{' '}
      {roles ? allowedRoles.join(' or ') : '…'}.
    </MessagePage>
  );
}
