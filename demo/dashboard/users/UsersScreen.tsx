import { useQueries } from '@tanstack/react-query';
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
import { membersQuery, rolesQuery } from '../api/queries';
import { updateMember } from '../api/members';
import { useChange } from '../api/useChange';
import { countOf } from '../shared/format';
import { LoadFailed, LoadingTiles, stateOf } from '../shared/loading';
import { toOptions } from '../shared/toOptions';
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
  const queries = useQueries({ queries: [membersQuery, rolesQuery] });
  const { isLoading, failed } = stateOf(queries);
  const [{ data: members = [] }, { data: roles }] = queries;
  const [filters, setFilters] = useState(noFilters);
  const [page, setPage] = useState(1);
  const [inviting, setInviting] = useState(false);
  const [managingRoles, setManagingRoles] = useState(false);
  const toast = useToast();

  const shown = members.filter((member) => matches(member, filters));

  function filterBy(change: Partial<typeof noFilters>) {
    setFilters({ ...filters, ...change });
    setPage(1);
  }

  const update = useChange(updateMember, (_, { member, changes }) =>
    toast.show({
      status: 'success',
      title: `${member.name} ${doneText(changes)}`,
    }),
  );
  const changing = update.isPending ? update.variables.member.email : null;

  const columns: TableColumn<Member>[] = [
    {
      key: 'name',
      title: 'Name',
      width: '24%',
      detail: ({ email }) => email,
      compare: (a, b) => a.name.localeCompare(b.name),
    },
    { key: 'job', title: 'Job', width: '20%' },
    { key: 'office', title: 'Office' },
    {
      key: 'role',
      title: 'Role',
      width: 120,
      compare: (a, b) => a.role.localeCompare(b.role),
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
                onClick: () => update.mutate({ member, changes: { role } }),
              })),
            { type: 'divider' },
            member.status === 'Suspended'
              ? {
                  label: 'Reactivate',
                  onClick: () =>
                    update.mutate({ member, changes: { suspended: false } }),
                }
              : {
                  label: 'Suspend',
                  destructive: true,
                  onClick: () =>
                    update.mutate({ member, changes: { suspended: true } }),
                },
          ]}
        />
      ),
    },
  ];

  if (failed.length > 0)
    return <LoadFailed title="Users & roles" failed={failed} />;

  return (
    <>
      <PageHeader
        title="Users & roles"
        description={
          isLoading
            ? 'Loading…'
            : `${countOf(members.length, 'member')} · ${countOf(roleNames.length, 'role')}`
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
          value: members.filter((member) => member.role === role).length,
          detail: roles && describeScreens(roles[role]),
        }))}
      />
      <Panel flush>
        <div className="filters">
          <Input
            type="search"
            aria-label="Search members"
            placeholder="Search name, email or job…"
            value={filters.query}
            onChange={(event) => filterBy({ query: event.target.value })}
          />
          <Select
            aria-label="Role"
            options={[{ value: 'all', label: 'All roles' }, ...roleOptions]}
            value={filters.role}
            onChange={(role) => filterBy({ role })}
          />
          <Select
            aria-label="Status"
            options={[
              { value: 'all', label: 'All statuses' },
              ...toOptions(Object.keys(statusColors)),
            ]}
            value={filters.status}
            onChange={(status) => filterBy({ status })}
          />
        </div>
        <Table
          label="Members"
          columns={columns}
          data={shown}
          loading={isLoading}
          rowKey={({ email }) => email}
          pageSize={10}
          page={page}
          onPageChange={setPage}
          empty={
            <EmptyState
              kind="no-results"
              title="No members match these filters"
              description="Try a different search term, role or status."
              actions={
                <Button onClick={() => filterBy(noFilters)}>
                  Clear all filters
                </Button>
              }
            />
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
            filterBy(noFilters);
            setInviting(false);
          }}
        />
      )}
    </>
  );
}

function matches(member: Member, filters: typeof noFilters) {
  const { name, email, job, role, status } = member;
  const query = filters.query.trim().toLowerCase();
  return (
    [name, email, job].some((value) => value.toLowerCase().includes(query)) &&
    (filters.role === 'all' || filters.role === role) &&
    (filters.status === 'all' || filters.status === status)
  );
}

function doneText(changes: MemberChanges) {
  if ('role' in changes) return `now has the role ${changes.role}`;
  return changes.suspended ? 'suspended' : 'reactivated';
}
