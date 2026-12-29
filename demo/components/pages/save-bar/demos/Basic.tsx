import { useState } from 'react';
import { Button, Field, Input, Panel, SaveBar, Textarea } from 'cledger';

const initial = {
  name: 'Meridian Operations',
  email: 'billing@meridian.example',
  notes: '',
};

export function Basic() {
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const hasChanges = JSON.stringify(draft) !== JSON.stringify(saved);

  return (
    <>
      <Panel title="Workspace">
        <form
          id="workspace"
          onSubmit={(event) => {
            event.preventDefault();
            setSaved(draft);
          }}
        >
          <Field label="Name">
            <Input
              value={draft.name}
              onChange={(event) =>
                setDraft({ ...draft, name: event.target.value })
              }
            />
          </Field>
          <Field label="Billing email">
            <Input
              type="email"
              value={draft.email}
              onChange={(event) =>
                setDraft({ ...draft, email: event.target.value })
              }
            />
          </Field>
          <Field label="Notes">
            <Textarea
              value={draft.notes}
              onChange={(event) =>
                setDraft({ ...draft, notes: event.target.value })
              }
            />
          </Field>
        </form>
      </Panel>
      {hasChanges && (
        <SaveBar
          actions={
            <>
              <Button onClick={() => setDraft(saved)}>Discard</Button>
              <Button type="submit" form="workspace" variant="primary">
                Save changes
              </Button>
            </>
          }
        />
      )}
    </>
  );
}
