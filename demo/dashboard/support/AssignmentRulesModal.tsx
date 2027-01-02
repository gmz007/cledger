import { useState } from 'react';
import {
  Button,
  Checkbox,
  ErrorState,
  Field,
  Modal,
  Select,
  useToast,
} from 'cledger';
import { useLoad } from '../../shared/useLoad';
import { getAssignmentRules, saveAssignmentRules } from '../api/tickets';
import { useChange } from '../../shared/useChange';
import { countOf } from '../../shared/format';
import { LoadingField } from '../../shared/loading';
import { toOptions } from '../../shared/toOptions';
import type { AssignmentRules } from './tickets';

const ruleLabels: Record<keyof AssignmentRules, string> = {
  Urgent: 'Urgent tickets',
  Enterprise: 'Accounts on Enterprise',
  Growth: 'Accounts on Growth',
  Standard: 'Accounts on Standard',
};

/** Who gets a new ticket. */
export function AssignmentRulesModal(props: {
  people: string[];
  /** How many open tickets nobody has. */
  waiting: number;
  onClose: () => void;
}) {
  const { people, waiting, onClose } = props;
  const { data: saved, error, retry } = useLoad(getAssignmentRules);
  const [changes, setChanges] = useState<Partial<AssignmentRules>>({});
  const [assignWaiting, setAssignWaiting] = useState(false);
  const rules = saved && { ...saved, ...changes };

  const toast = useToast();
  const save = useChange(saveAssignmentRules, ({ assigned }) =>
    toast.show({
      status: 'success',
      title: 'Assignment rules saved',
      description:
        assigned > 0 ? `${countOf(assigned, 'ticket')} assigned.` : undefined,
    }),
  );

  return (
    <Modal
      open
      onClose={onClose}
      title="Assignment rules"
      description="Who gets a new ticket. The first rule that fits counts."
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            type="submit"
            form="assignment-rules"
            variant="primary"
            disabled={!rules}
            loading={save.isSaving}
          >
            Save rules
          </Button>
        </>
      }
    >
      {error ? (
        <ErrorState
          title="Couldn’t load the rules"
          description={error.message}
          actions={<Button onClick={retry}>Try again</Button>}
        />
      ) : (
        <form
          id="assignment-rules"
          aria-busy={!rules}
          onSubmit={(event) => {
            event.preventDefault();
            if (!rules) return;
            save.run({ rules, assignWaiting }, { onSuccess: onClose });
          }}
        >
          {(Object.keys(ruleLabels) as (keyof AssignmentRules)[]).map((rule) =>
            rules ? (
              <Field key={rule} label={ruleLabels[rule]}>
                <Select
                  options={[
                    {
                      value: 'nobody',
                      label:
                        rule === 'Urgent' ? 'As for other tickets' : 'Nobody',
                    },
                    ...toOptions(people),
                  ]}
                  value={rules[rule] ?? 'nobody'}
                  onChange={(name) =>
                    setChanges({
                      ...changes,
                      [rule]: name === 'nobody' ? null : name,
                    })
                  }
                />
              </Field>
            ) : (
              <LoadingField key={rule} />
            ),
          )}
          {waiting > 0 && (
            <Checkbox
              checked={assignWaiting}
              onChange={(event) => setAssignWaiting(event.target.checked)}
            >
              Also assign the {countOf(waiting, 'open ticket')} that nobody has
            </Checkbox>
          )}
        </form>
      )}
    </Modal>
  );
}
