import { useState } from 'react';
import {
  Button,
  ErrorState,
  Field,
  Modal,
  Select,
  Skeleton,
  useToast,
} from 'cledger';
import { useLoad } from '../../shared/useLoad';
import { getPreferences, savePreferences } from '../api/members';
import { useChange } from '../../shared/useChange';
import { CheckboxList } from '../../shared/CheckboxList';
import { LoadingField } from '../../shared/loading';
import { screens } from '../screens';
import { emailTopics, type Member, type Preferences } from './members';

export function PreferencesModal(props: { user: Member; onClose: () => void }) {
  const { user, onClose } = props;
  const { data: saved, error, retry } = useLoad(getPreferences);
  const [changes, setChanges] = useState<Partial<Preferences>>({});
  const preferences = saved && { ...saved, ...changes };
  const isChanged =
    preferences &&
    (preferences.startScreen !== saved.startScreen ||
      preferences.emails.length !== saved.emails.length ||
      preferences.emails.some((topic) => !saved.emails.includes(topic)));

  const toast = useToast();
  const save = useChange(savePreferences, () =>
    toast.show({ status: 'success', title: 'Preferences saved' }),
  );

  return (
    <Modal
      open
      onClose={onClose}
      title="Preferences"
      description="Only for you"
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            type="submit"
            form="preferences"
            variant="primary"
            disabled={!isChanged}
            loading={save.isSaving}
          >
            Save preferences
          </Button>
        </>
      }
    >
      {error ? (
        <ErrorState
          title="Couldn’t load your preferences"
          description={error.message}
          actions={<Button onClick={retry}>Try again</Button>}
        />
      ) : (
        <form
          id="preferences"
          aria-busy={!preferences}
          onSubmit={(event) => {
            event.preventDefault();
            if (preferences) save.run(preferences, { onSuccess: onClose });
          }}
        >
          {preferences ? (
            <>
              <Field label="Start with" help="Opens after you sign in.">
                <Select
                  options={user.screens.map((id) => ({
                    value: id,
                    label: screens[id].label,
                  }))}
                  value={preferences.startScreen}
                  onChange={(startScreen) =>
                    setChanges({ ...changes, startScreen })
                  }
                />
              </Field>
              <CheckboxList
                label="Email me when"
                options={emailTopics}
                values={preferences.emails}
                onChange={(emails) => setChanges({ ...changes, emails })}
              />
            </>
          ) : (
            <>
              <LoadingField help />
              <Skeleton height={59} />
            </>
          )}
        </form>
      )}
    </Modal>
  );
}
