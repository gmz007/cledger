import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import {
  Button,
  Checkbox,
  ErrorState,
  Field,
  Modal,
  Select,
  Skeleton,
  useToast,
} from 'cledger';
import { assignmentRulesQuery } from '../api/queries';
import { saveAssignmentRules } from '../api/tickets';
import { useChange } from '../api/useChange';
import { countOf } from '../shared/format';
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
  const {
    data: saved,
    isLoadingError,
    error,
    refetch,
  } = useQuery(assignmentRulesQuery);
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
            loading={save.isPending}
          >
            Save rules
          </Button>
        </>
      }
    >
      {isLoadingError ? (
        <ErrorState
          title="Couldn’t load the rules"
          description={error.message}
          actions={<Button onClick={() => void refetch()}>Try again</Button>}
        />
      ) : (
        <form
          id="assignment-rules"
          aria-busy={!rules}
          onSubmit={(event) => {
            event.preventDefault();
            if (!rules) return;
            save.mutate({ rules, assignWaiting }, { onSuccess: onClose });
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
                    ...people.map((name) => ({ value: name, label: name })),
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
              <Skeleton key={rule} height={50} />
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
