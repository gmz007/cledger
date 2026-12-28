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
  StatTiles,
  Table,
  useToast,
  type TableColumn,
} from 'cledger';
import type { EventCode } from '../audit/events';
import { countOf } from '../shared/format';
import { toOptions } from '../shared/toOptions';
import type { Workspace } from '../workspace';
import { InviteMemberModal } from './InviteMemberModal';
import {
  roleNames,
  roleOptions,
  roles,
  shortName,
  type Member,
} from './members';

const statusColors = {
  Active: 'success',
  Invited: 'info',
  Suspended: 'error',
} as const;

const noFilters = { query: '', role: 'all', status: 'all' };

export function UsersScreen({ workspace }: { workspace: Workspace }) {
  const { members, setMembers, user, logEvent } = workspace;
  const [filters, setFilters] = useState(noFilters);
  const [page, setPage] = useState(1);
  const [inviting, setInviting] = useState(false);
  const toast = useToast();

  const shown = members.filter((member) => matches(member, filters));

  function filterBy(change: Partial<typeof noFilters>) {
    setFilters({ ...filters, ...change });
    setPage(1);
  }

  function update(
    member: Member,
    change: Partial<Member>,
    event: EventCode,
    done: string,
  ) {
    setMembers((all) =>
      all.map((other) =>
        other.email === member.email ? { ...other, ...change } : other,
      ),
    );
    logEvent(
      event,
      change.role ? `${shortName(member)}, ${change.role}` : shortName(member),
    );
    toast.show({ status: 'success', title: `${member.name} ${done}` });
  }

  const columns: TableColumn<Member>[] = [
    {
      key: 'name',
      title: 'Name',
      width: '26%',
      secondary: ({ email }) => email,
      compare: (a, b) => a.name.localeCompare(b.name),
    },
    { key: 'job', title: 'Job', width: '22%' },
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
            >
              ⋯
            </Button>
          }
          items={[
            ...roleNames
              .filter((role) => role !== member.role)
              .map((role) => ({
                label: `Change role to ${role}`,
                onClick: () =>
                  update(
                    member,
                    { role },
                    'member.change_role',
                    `now has the role ${role}`,
                  ),
              })),
            { type: 'divider' },
            member.status === 'Suspended'
              ? {
                  label: 'Reactivate',
                  onClick: () =>
                    update(
                      member,
                      // Someone who never signed in still has the invitation.
                      { status: member.lastActive ? 'Active' : 'Invited' },
                      'member.reactivate',
                      'reactivated',
                    ),
                }
              : {
                  label: 'Suspend',
                  destructive: true,
                  onClick: () =>
                    update(
                      member,
                      { status: 'Suspended' },
                      'member.suspend',
                      'suspended',
                    ),
                },
          ]}
        />
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Users & roles"
        description={`${countOf(members.length, 'member')} · ${countOf(roleNames.length, 'role')}`}
        actions={
          <Button variant="primary" onClick={() => setInviting(true)}>
            Invite member
          </Button>
        }
      />
      <StatTiles
        items={roleNames.map((role) => ({
          label: role,
          value: members.filter((member) => member.role === role).length,
          detail: roles[role].purpose,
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
          rowKey={({ email }) => email}
          pageSize={10}
          page={page}
          onPageChange={setPage}
          empty={
            <EmptyState
              kind="no-results"
              title="No members match these filters"
              actions={
                <Button onClick={() => filterBy(noFilters)}>
                  Clear all filters
                </Button>
              }
            >
              Try a different search term, role or status.
            </EmptyState>
          }
        />
      </Panel>

      {inviting && (
        <InviteMemberModal
          members={members}
          onClose={() => setInviting(false)}
          onInvite={(member) => {
            setMembers([member, ...members]);
            // Shows the new member, who is first in the list.
            filterBy(noFilters);
            setInviting(false);
            logEvent('member.invite', shortName(member));
            toast.show({ status: 'success', title: `${member.name} invited` });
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
