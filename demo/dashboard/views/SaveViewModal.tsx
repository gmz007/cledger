import { useState } from 'react';
import { Button, Field, Input, Modal, useToast } from 'cledger';
import { addView } from '../data/views';
import { fieldError, useChange } from '../data/useChange';
import type { Filters, ListId } from './views';

export function SaveViewModal(props: {
  list: ListId;
  filters: Filters;
  onClose: () => void;
}) {
  const { list, filters, onClose } = props;
  const [name, setName] = useState('');
  const [showErrors, setShowErrors] = useState(false);
  const toast = useToast();
  const save = useChange(addView, (_, view) =>
    toast.show({ status: 'success', title: `View ${view.name} saved` }),
  );
  const nameError = name.trim() === '' && 'Enter a name for the view.';

  return (
    <Modal
      open
      onClose={onClose}
      title="Save view"
      description="Keeps the search and filters for everyone in the workspace"
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            type="submit"
            form="save-view"
            variant="primary"
            loading={save.isPending}
          >
            Save view
          </Button>
        </>
      }
    >
      <form
        id="save-view"
        onSubmit={(event) => {
          event.preventDefault();
          if (nameError) {
            setShowErrors(true);
            return;
          }
          save.mutate(
            { list, name: name.trim(), filters },
            { onSuccess: onClose },
          );
        }}
      >
        <Field
          label="Name"
          required
          error={(showErrors && nameError) || fieldError(save.error)}
        >
          <Input
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              // Whether the new name is taken shows when it is saved.
              if (save.isError) save.reset();
            }}
          />
        </Field>
      </form>
    </Modal>
  );
}
