import { useRef, useState } from 'react';
import {
  Banner,
  Button,
  DatePicker,
  Field,
  Modal,
  Select,
  Textarea,
} from 'cledger';
import { today } from '../shared/today';
import { countOf, formatMoney } from '../../shared/format';
import {
  canMoveTo,
  planOptions,
  totalRevenue,
  totalSeats,
  yearlyRevenue,
  type Account,
  type Plan,
} from './accounts';
import { useAccountChange } from './useAccountChange';

const startOptions = [
  { value: 'next-cycle', label: 'Next billing cycle' },
  { value: 'now', label: 'Immediately' },
  { value: 'custom', label: 'Custom date' },
] as const;

type Start = (typeof startOptions)[number]['value'];

const startDates: Record<Start, string> = {
  'next-cycle': '2026-10-01',
  now: today,
  custom: '2026-11-01',
};

export function ChangePlanModal(props: {
  accounts: Account[];
  onClose: () => void;
}) {
  const { accounts, onClose } = props;
  const [plan, setPlan] = useState<Plan>(accounts[0]?.plan ?? 'Standard');
  const [error, setError] = useState('');
  const planSelect = useRef<HTMLButtonElement>(null);
  const [start, setStart] = useState<Start>('next-cycle');
  const [startsOn, setStartsOn] = useState<string | null>(startDates[start]);
  const [reason, setReason] = useState('');
  const seats = totalSeats(accounts);
  const change = useAccountChange();

  return (
    <Modal
      open
      onClose={onClose}
      title="Change plan"
      description={`${countOf(accounts.length, 'account')} · ${countOf(seats, 'seat')} affected`}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            type="submit"
            form="change-plan"
            variant="primary"
            loading={change.isSaving}
          >
            Change plan
          </Button>
        </>
      }
    >
      <form
        id="change-plan"
        onSubmit={(event) => {
          event.preventDefault();
          if (!accounts.some((account) => canMoveTo(account, plan))) {
            setError(
              accounts.length === 1
                ? `${accounts[0]!.name} is already on ${plan}. Choose another plan.`
                : `These accounts are already on ${plan}. Choose another plan.`,
            );
            planSelect.current?.focus();
            return;
          }
          // The form isn't sent without a date.
          if (!startsOn) return;
          change.run(
            {
              type: 'change-plan',
              accountIds: accounts.map(({ id }) => id),
              plan,
              startsOn,
              reason: reason.trim() || undefined,
            },
            { onSuccess: onClose },
          );
        }}
      >
        <Field
          label="New plan"
          error={error}
          help={`${formatMoney(yearlyRevenue({ plan, seats }))} a year, now ${formatMoney(totalRevenue(accounts))}`}
        >
          <Select
            ref={planSelect}
            options={planOptions}
            value={plan}
            onChange={(next) => {
              setPlan(next);
              setError('');
            }}
          />
        </Field>
        <div className="field-pair">
          <Field
            label="Effective from"
            help="Prorated charges appear on the following invoice."
          >
            <Select
              options={startOptions}
              value={start}
              onChange={(next) => {
                setStart(next);
                setStartsOn(startDates[next]);
              }}
            />
          </Field>
          <Field label="Date">
            <DatePicker
              required
              min={startDates.now}
              value={startsOn}
              onChange={setStartsOn}
              disabled={start !== 'custom'}
            />
          </Field>
        </div>
        <Field label="Reason (internal)">
          <Textarea
            rows={2}
            placeholder="Optional note for the audit log"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
        </Field>
        <Banner
          status="info"
          title="Renewal quotes need a review"
          description="Accounts in the middle of a contract get a new quote before the plan changes."
        />
      </form>
    </Modal>
  );
}
