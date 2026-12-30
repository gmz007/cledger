import { useState } from 'react';
import { Button, Checkbox, Modal, Table, useToast } from 'cledger';
import { saveRoles } from '../api/members';
import { useChange } from '../../shared/useChange';
import { restrictedScreens, screens, type ScreenId } from '../screens';
import { roleNames, type Role, type RoleScreens } from './members';

/** What can be chosen: administrators open everything, everyone the overview. */
const editableRoles = roleNames.filter((role) => role !== 'Administrator');
const editableScreens = restrictedScreens.filter((id) => id !== 'overview');

/** Which screens each role opens. */
export function ManageRolesModal(props: {
  saved: RoleScreens;
  onClose: () => void;
}) {
  const { saved, onClose } = props;
  const [roles, setRoles] = useState(saved);
  const toast = useToast();
  const save = useChange(saveRoles, () =>
    toast.show({
      status: 'success',
      title: 'Roles saved',
      description: 'They apply at once to everyone who has them.',
    }),
  );
  const isChanged = editableRoles.some(
    (role) => String(roles[role]) !== String(saved[role]),
  );

  function toggle(role: Role, screen: ScreenId) {
    setRoles({
      ...roles,
      // Keeps the order of the menu.
      [role]: restrictedScreens.filter(
        (id) => roles[role].includes(id) !== (id === screen),
      ),
    });
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Manage roles"
      description="Administrators open every screen, and everyone the overview"
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            variant="primary"
            disabled={!isChanged}
            loading={save.isSaving}
            onClick={() => save.run(roles, { onSuccess: onClose })}
          >
            Save roles
          </Button>
        </>
      }
    >
      <Table
        label="Screens by role"
        density="compact"
        columns={[
          {
            key: 'screen',
            title: 'Screen',
            render: ({ id }) => screens[id].label,
          },
          ...editableRoles.map((role) => ({
            key: role,
            title: role,
            width: 116,
            render: ({ id }: { id: ScreenId }) => (
              <Checkbox
                aria-label={`${role} opens ${screens[id].label}`}
                checked={roles[role].includes(id)}
                onChange={() => toggle(role, id)}
              />
            ),
          })),
        ]}
        data={editableScreens.map((id) => ({ id }))}
        rowKey={({ id }) => id}
      />
    </Modal>
  );
}
