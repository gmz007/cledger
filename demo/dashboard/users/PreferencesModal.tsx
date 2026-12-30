import { useQuery } from '@tanstack/react-query';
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
import { preferencesQuery } from '../api/queries';
import { savePreferences } from '../api/members';
import { useChange } from '../api/useChange';
import { CheckboxList } from '../shared/CheckboxList';
import { screens } from '../screens';
import { emailTopics, type Member, type Preferences } from './members';

export function PreferencesModal(props: { user: Member; onClose: () => void }) {
  const { user, onClose } = props;
  const {
    data: saved,
    isLoadingError,
    error,
    refetch,
  } = useQuery(preferencesQuery);
  const [changes, setChanges] = useState<Partial<Preferences>>({});
  const preferences = saved && { ...saved, ...changes };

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
            disabled={!preferences}
            loading={save.isPending}
          >
            Save preferences
          </Button>
        </>
      }
    >
      {isLoadingError ? (
        <ErrorState
          title="Couldn’t load your preferences"
          description={error.message}
          actions={<Button onClick={() => void refetch()}>Try again</Button>}
        />
      ) : (
        <form
          id="preferences"
          aria-busy={!preferences}
          onSubmit={(event) => {
            event.preventDefault();
            if (preferences) save.mutate(preferences, { onSuccess: onClose });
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
              <Skeleton height={66} />
              <Skeleton height={64} />
            </>
          )}
        </form>
      )}
    </Modal>
  );
}
