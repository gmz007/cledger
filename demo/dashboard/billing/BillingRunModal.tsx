import { useState } from 'react';
import { Button, DatePicker, Field, Modal, Table, useToast } from 'cledger';
import { useLoad } from '../../shared/useLoad';
import { previewBillingRun, runBilling } from '../api/billing';
import { useChange } from '../../shared/useChange';
import { addDays, formatDate } from '../../shared/dates';
import { today } from '../shared/today';
import { countOf, formatMoney } from '../../shared/format';
import { totalAmount } from './invoices';

/** Issues the invoices for the periods that start soon, all at once. */
export function BillingRunModal({ onClose }: { onClose: () => void }) {
  const [until, setUntil] = useState(addDays(today, 7));
  const { data, latestData, error } = useLoad(
    () => previewBillingRun(until),
    [until],
  );
  // The list stays in place while the one for another day loads.
  const invoices = latestData ?? [];

  const toast = useToast();
  const issue = useChange(runBilling, (issued) =>
    toast.show({
      status: 'success',
      title: 'Billing run completed',
      description: `${countOf(issued.length, 'invoice')} issued for ${formatMoney(totalAmount(issued))}.`,
    }),
  );

  return (
    <Modal
      open
      onClose={onClose}
      title="Run billing"
      description="Issues the next invoices, for three months each"
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            variant="primary"
            disabled={!data || invoices.length === 0}
            loading={issue.isSaving}
            onClick={() => issue.run(until, { onSuccess: onClose })}
          >
            {invoices.length === 0
              ? 'Issue invoices'
              : `Issue ${countOf(invoices.length, 'invoice')}`}
          </Button>
        </>
      }
    >
      <div className="stack">
        <Field
          label="Periods that start until"
          help="Suspended accounts are left out. Cards and direct debits are charged at once."
          error={error?.message}
        >
          <DatePicker
            required
            min={today}
            max={addDays(today, 30)}
            value={until}
            onChange={(day) => day && setUntil(day)}
          />
        </Field>
        <Table
          label="Invoices to issue"
          density="compact"
          maxHeight={260}
          columns={[
            { key: 'billedTo', title: 'Account' },
            {
              key: 'periodStart',
              title: 'From',
              mono: true,
              width: 124,
              render: ({ periodStart }) => formatDate(periodStart),
            },
            {
              key: 'amount',
              title: 'Amount',
              mono: true,
              width: 108,
              render: ({ amount }) => formatMoney(amount),
            },
          ]}
          data={invoices}
          loading={!latestData && !error}
          rowKey={({ accountId }) => accountId}
          empty="Nothing to invoice until then. Choose a later day."
        />
        <p>
          {countOf(invoices.length, 'invoice')} for{' '}
          {formatMoney(totalAmount(invoices))}
        </p>
      </div>
    </Modal>
  );
}
