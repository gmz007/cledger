import { useState } from 'react';
import {
  Button,
  ConfirmDialog,
  DescriptionList,
  Panel,
  useToast,
} from 'cledger';
import { sendReminders } from '../api/billing';
import { useChange } from '../../shared/useChange';
import type { AuditEvent } from '../audit/events';
import { countOf, formatMoney } from '../shared/format';
import { LoadingLine } from '../shared/loading';
import { daysOverdue, totalAmount, type Invoice } from './invoices';

/** What is being done about late payments. */
export function CollectionsPanel(props: {
  overdue: Invoice[];
  events: AuditEvent[];
  isLoading: boolean;
}) {
  const { overdue, events, isLoading } = props;
  const [reminding, setReminding] = useState(false);
  const toast = useToast();
  const remind = useChange(sendReminders, () =>
    toast.show({
      status: 'success',
      title: `${countOf(overdue.length, 'reminder')} sent`,
    }),
  );

  const countEvents = (code: AuditEvent['event']) =>
    events.filter(({ event }) => event === code).length;
  const rows = [
    { label: 'Reminders sent this week', value: countEvents('invoice.remind') },
    { label: 'Cards charged again', value: countEvents('payment.retry') },
    { label: 'Invoices credited', value: countEvents('invoice.credit') },
    {
      label: 'More than 60 days late',
      value: overdue.filter((invoice) => daysOverdue(invoice) > 60).length,
    },
  ];

  return (
    <Panel
      title="Collections"
      extra={
        <Button
          disabled={overdue.length === 0}
          onClick={() => setReminding(true)}
        >
          Remind all
        </Button>
      }
    >
      <DescriptionList
        layout="rows"
        items={rows.map(({ label, value }) => ({
          label,
          value: isLoading ? <LoadingLine width={20} /> : value,
          mono: true,
        }))}
      />
      <ConfirmDialog
        open={reminding}
        onClose={() => setReminding(false)}
        onConfirm={() =>
          remind.run(undefined, { onSuccess: () => setReminding(false) })
        }
        confirmLoading={remind.isSaving}
        title="Remind all"
        description={`${countOf(overdue.length, 'invoice')} · ${formatMoney(totalAmount(overdue))} overdue`}
        warning={{
          title: 'Every customer who is late gets an email',
          description: 'One for each invoice, with a copy of it.',
        }}
        confirmLabel="Send reminders"
      />
    </Panel>
  );
}
