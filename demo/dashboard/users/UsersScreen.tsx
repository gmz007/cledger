import { useState } from 'react';
import {
  Badge,
  Button,
  DropdownMenu,
  EmptyState,
  Input,
  PageHeader,
  Panel,
  Select,
  Table,
  useToast,
  type TableColumn,
} from 'cledger';
import { useLoad } from '../../shared/useLoad';
import {
  countMembers,
  getRoles,
  searchMembers,
  updateMember,
} from '../api/members';
import { useChange } from '../../shared/useChange';
import { countOf } from '../../shared/format';
import { LoadFailed } from '../shared/LoadFailed';
import { LoadingTiles } from '../../shared/loading';
import { toOptions } from '../../shared/toOptions';
import { ListFailed, useList } from '../../shared/useList';
import { InviteMemberModal } from './InviteMemberModal';
import { ManageRolesModal } from './ManageRolesModal';
import {
  describeScreens,
  roleNames,
  roleOptions,
  type Member,
  type MemberChanges,
} from './members';

const statusColors = {
  Active: 'success',
  Invited: 'info',
  Suspended: 'error',
} as const;

const noFilters = { query: '', role: 'all', status: 'all' };

export function UsersScreen({ user }: { user: Member }) {
  const { data, isLoading, error, retry } = useLoad(() =>
    Promise.all([countMembers(), getRoles()]),
  );
  const [counts, roles] = data ?? [];
  const list = useList('users', searchMembers, noFilters);
  const [inviting, setInviting] = useState(false);
  const [managingRoles, setManagingRoles] = useState(false);
  const toast = useToast();

  const update = useChange(updateMember, (_, { member, changes }) =>
    toast.show({
      status: 'success',
      title: `${member.name} ${doneText(changes)}`,
    }),
  );
  const changing = update.input?.member.email;

  const columns: TableColumn<Member>[] = [
    {
      key: 'name',
      title: 'Name',
      width: '24%',
      detail: ({ email }) => email,
      sortable: true,
    },
    { key: 'job', title: 'Job', width: '20%' },
    { key: 'office', title: 'Office' },
    {
      key: 'role',
      title: 'Role',
      width: 120,
      sortable: true,
    },
    { key: 'lastActive', title: 'Last active', mono: true, width: 124 },
    {
      key: 'status',
      title: 'Status',
      width: 124,
      render: ({ status }) => (
        <Badge status={statusColors[status]}>{status}</Badge>
      ),
    },
    {
      key: 'actions',
      title: 'Actions',
      hideTitle: true,
      width: 60,
      render: (member) => (
        <DropdownMenu
          align="end"
          trigger={
            <Button
              variant="text"
              aria-label={`Actions for ${member.name}`}
              // Nobody can lock themselves out.
              disabled={member.email === user.email}
              loading={member.email === changing}
            >
              ⋯
            </Button>
          }
          items={[
            ...roleNames
              .filter((role) => role !== member.role)
              .map((role) => ({
                label: `Change role to ${role}`,
                onClick: () => update.run({ member, changes: { role } }),
              })),
            { type: 'divider' },
            member.status === 'Suspended'
              ? {
                  label: 'Reactivate',
                  onClick: () =>
                    update.run({ member, changes: { suspended: false } }),
                }
              : {
                  label: 'Suspend',
                  onClick: () =>
                    update.run({ member, changes: { suspended: true } }),
                },
          ]}
        />
      ),
    },
  ];

  if (error)
    return (
      <LoadFailed
        title="Users & roles"
        error={error}
        onRetry={() => {
          retry();
          list.retry();
        }}
      />
    );

  return (
    <>
      <PageHeader
        title="Users & roles"
        description={
          isLoading
            ? 'Loading…'
            : `${countOf(sum(Object.values(counts ?? {})), 'member')} · ${countOf(roleNames.length, 'role')}`
        }
        actions={
          <>
            <Button disabled={!roles} onClick={() => setManagingRoles(true)}>
              Manage roles
            </Button>
            <Button
              variant="primary"
              disabled={!roles}
              onClick={() => setInviting(true)}
            >
              Invite member
            </Button>
          </>
        }
      />
      <LoadingTiles
        isLoading={isLoading}
        items={roleNames.map((role) => ({
          label: role,
          value: counts?.[role],
          detail: roles && describeScreens(roles[role]),
        }))}
      />
      <Panel flush>
        <div className="filters">
          <Input
            type="search"
            aria-label="Search members"
            placeholder="Search name, email or job…"
            value={list.filters.query}
            onChange={(event) => list.searchFor(event.target.value)}
          />
          <Select
            aria-label="Role"
            options={[{ value: 'all', label: 'All roles' }, ...roleOptions]}
            value={list.filters.role}
            onChange={(role) => list.filterBy({ role })}
          />
          <Select
            aria-label="Status"
            options={[
              { value: 'all', label: 'All statuses' },
              ...toOptions(Object.keys(statusColors)),
            ]}
            value={list.filters.status}
            onChange={(status) => list.filterBy({ status })}
          />
        </div>
        <Table
          label="Members"
          columns={columns}
          {...list.tableProps}
          rowKey={({ email }) => email}
          empty={
            list.error ? (
              <ListFailed error={list.error} onRetry={list.retry} />
            ) : (
              <EmptyState
                kind="no-results"
                title="No members match these filters"
                description="Try a different search term, role or status."
                actions={
                  <Button onClick={() => list.filterBy(noFilters)}>
                    Clear all filters
                  </Button>
                }
              />
            )
          }
        />
      </Panel>

      {managingRoles && roles && (
        <ManageRolesModal
          saved={roles}
          onClose={() => setManagingRoles(false)}
        />
      )}
      {inviting && roles && (
        <InviteMemberModal
          roles={roles}
          onClose={() => setInviting(false)}
          onInvited={() => {
            // Shows the new member, who is first in the list.
            list.filterBy(noFilters);
            setInviting(false);
          }}
        />
      )}
    </>
  );
}

function doneText(changes: MemberChanges) {
  if ('role' in changes) return `now has the role ${changes.role}`;
  return changes.suspended ? 'suspended' : 'reactivated';
}

const sum = (numbers: number[]) =>
  numbers.reduce((total, number) => total + number, 0);
