import { useState } from 'react';
import {
  Button,
  ConfirmDialog,
  DescriptionList,
  Panel,
  useToast,
} from 'cledger';
import { sendReminders, type BillingSummary } from '../api/billing';
import { useChange } from '../../shared/useChange';
import { countOf, formatMoney } from '../../shared/format';
import { LoadingLine } from '../../shared/loading';

/** What is being done about late payments. */
export function CollectionsPanel(props: {
  summary: BillingSummary;
  isLoading: boolean;
}) {
  const { summary, isLoading } = props;
  const { overdue } = summary;
  const [reminding, setReminding] = useState(false);
  const toast = useToast();
  const remind = useChange(sendReminders, () =>
    toast.show({
      status: 'success',
      title: `${countOf(overdue.count, 'reminder')} sent`,
    }),
  );

  const rows = [
    { label: 'Reminders sent this week', value: summary.reminders },
    { label: 'Cards charged again', value: summary.retries },
    { label: 'Invoices credited', value: summary.credits },
    {
      label: 'More than 60 days late',
      value: summary.overdueFor60Days,
    },
  ];

  return (
    <Panel
      title="Collections"
      extra={
        <Button
          disabled={overdue.count === 0}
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
        description={`${countOf(overdue.count, 'invoice')} · ${formatMoney(overdue.amount)} overdue`}
        warning={{
          title: 'Every customer who is late gets an email',
          description: 'One for each invoice, with a copy of it.',
        }}
        confirmLabel="Send reminders"
      />
    </Panel>
  );
}
