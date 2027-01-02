import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import {
  Banner,
  Button,
  ConfirmDialog,
  DescriptionList,
  Drawer,
  Field,
  Select,
  Tabs,
  Textarea,
  useToast,
} from 'cledger';
import { replyToTicket, updateTickets } from '../api/tickets';
import { useChange } from '../../shared/useChange';
import { hrefOf, openScreen } from '../screens';
import { toOptions } from '../../shared/toOptions';
import { canOpen, type Member } from '../users/members';
import { LinkedRecords } from './LinkedRecords';
import { TicketHistory } from './TicketHistory';
import {
  describeChanges,
  formatTimeLeft,
  isBreachingSoon,
  priorityOptions,
  type Message,
  type Ticket,
  type TicketChanges,
} from './tickets';

export function TicketDrawer(props: {
  user: Member;
  ticket: Ticket;
  accountName: string;
  people: string[];
  onClose: () => void;
}) {
  const { user, ticket, accountName, people, onClose } = props;
  const [tab, setTab] = useState<'detail' | 'messages' | 'history'>('detail');
  const [reply, setReply] = useState('');
  // The status to set once it is clear that the reply can go.
  const [leaving, setLeaving] = useState<'Snoozed' | 'Closed' | null>(null);
  const replyBox = useRef<HTMLTextAreaElement>(null);
  const toast = useToast();

  const update = useChange(updateTickets, (_, { changes: { status } }) => {
    if (!status) return;
    toast.show({
      status: 'success',
      title: `${ticket.id} ${describeChanges({ status })}`,
    });
  });
  const newStatus = update.input?.changes.status;
  const send = useChange(replyToTicket, () =>
    toast.show({ status: 'success', title: 'Reply sent' }),
  );

  // Shown until they are saved, also when one is made before another is done.
  const [unsaved, setUnsaved] = useState<TicketChanges>({});
  function change(changes: TicketChanges) {
    setUnsaved({ ...unsaved, ...changes });
    update.run(
      { ids: [ticket.id], changes },
      // Only runs for the last one.
      { onSuccess: () => setUnsaved({}), onError: () => setUnsaved({}) },
    );
  }

  /** What the buttons that change the status have in common. */
  const buttonFor = (status: Ticket['status']) => ({
    disabled: Boolean(newStatus),
    loading: newStatus === status,
    onClick: () => {
      if (status !== 'Open' && reply.trim() !== '') setLeaving(status);
      else setStatus(status);
    },
  });

  const setStatus = (status: Ticket['status']) =>
    update.run(
      { ids: [ticket.id], changes: { status } },
      { onSuccess: onClose, onError: () => setLeaving(null) },
    );

  function writeReply() {
    // The box can't take the focus until its tab is shown.
    flushSync(() => setTab('messages'));
    replyBox.current?.focus();
  }

  function sendReply() {
    if (reply.trim() === '') {
      replyBox.current?.focus();
      return;
    }
    send.run(
      { id: ticket.id, text: reply.trim() },
      // Keeps what was typed in the meantime.
      { onSuccess: () => setReply((now) => (now === reply ? '' : now)) },
    );
  }

  return (
    <Drawer
      open
      onClose={onClose}
      description={ticket.id}
      title={ticket.subject}
      footer={
        <>
          {ticket.status === 'Open' ? (
            <>
              <Button {...buttonFor('Snoozed')}>Snooze</Button>
              <Button {...buttonFor('Closed')}>Close ticket</Button>
            </>
          ) : (
            <Button {...buttonFor('Open')}>Reopen</Button>
          )}
          <Button
            variant="primary"
            loading={send.isSaving}
            onClick={tab === 'messages' ? sendReply : writeReply}
          >
            {tab === 'messages' ? 'Send reply' : 'Reply'}
          </Button>
        </>
      }
    >
      <div className="stack">
        {ticket.invoiceId && (
          <Banner
            title={`Asked on the page of ${ticket.invoiceId}`}
            description="Your answer appears there too."
            actions={
              canOpen(user, 'billing') && (
                <Button onClick={() => openScreen('billing', ticket.invoiceId)}>
                  Open invoice
                </Button>
              )
            }
          />
        )}
        <Tabs
          label="Ticket"
          value={tab}
          onChange={setTab}
          items={[
            {
              value: 'detail',
              label: 'Detail',
              content: (
                <Detail
                  ticket={{ ...ticket, ...unsaved }}
                  accountName={accountName}
                  people={people}
                  onChange={change}
                  user={user}
                />
              ),
            },
            {
              value: 'messages',
              label: `Messages (${ticket.messages.length})`,
              content: (
                <div className="stack">
                  <MessageList messages={ticket.messages} />
                  <Field label="Reply" help={`Sent to ${accountName}.`}>
                    <Textarea
                      ref={replyBox}
                      rows={5}
                      value={reply}
                      onChange={(event) => setReply(event.target.value)}
                    />
                  </Field>
                </div>
              ),
            },
            {
              value: 'history',
              label: 'History',
              content: <TicketHistory ticket={ticket} />,
            },
          ]}
        />
      </div>
      <ConfirmDialog
        open={leaving !== null}
        onClose={() => setLeaving(null)}
        onConfirm={() => leaving && setStatus(leaving)}
        confirmLoading={update.isSaving}
        title="Discard your reply?"
        description={`${ticket.id} · ${ticket.subject}`}
        warning={{
          title: 'Your reply wasn’t sent',
          description: 'It will be lost. Cancel to send it first.',
        }}
        confirmLabel={
          leaving === 'Snoozed' ? 'Discard and snooze' : 'Discard and close'
        }
      />
    </Drawer>
  );
}

function Detail(props: {
  user: Member;
  ticket: Ticket;
  accountName: string;
  people: string[];
  onChange: (changes: TicketChanges) => void;
}) {
  const { user, ticket, accountName, people, onChange } = props;
  return (
    <div className="stack">
      {ticket.status === 'Open' && isBreachingSoon(ticket) && (
        <Banner
          status="error"
          title={`The first response is due in ${formatTimeLeft(ticket.minutesLeft)}`}
        />
      )}
      <DescriptionList
        items={[
          { label: 'Status', value: ticket.status },
          {
            label: 'Account',
            value: canOpen(user, 'accounts') ? (
              <a href={hrefOf('accounts', ticket.accountId)}>{accountName}</a>
            ) : (
              accountName
            ),
          },
          { label: 'Updated', value: ticket.updated, mono: true },
          {
            label: 'SLA',
            value: formatTimeLeft(ticket.minutesLeft),
            mono: true,
          },
        ]}
      />
      <div className="field-pair">
        <Field label="Assignee">
          <Select
            placeholder="Unassigned"
            options={toOptions(people)}
            value={ticket.assignee}
            onChange={(assignee) => onChange({ assignee })}
          />
        </Field>
        <Field label="Priority">
          <Select
            options={priorityOptions}
            value={ticket.priority}
            onChange={(priority) => onChange({ priority })}
          />
        </Field>
      </div>
      <p>{ticket.messages[0]?.text}</p>
      <LinkedRecords ticket={ticket} user={user} />
    </div>
  );
}

function MessageList({ messages }: { messages: Message[] }) {
  return (
    <ol className="messages">
      {messages.map(({ author, sentAt, text }, index) => (
        <li key={index}>
          <div className="message-header">
            <strong>{author}</strong>
            <span>{sentAt}</span>
          </div>
          <p>{text}</p>
        </li>
      ))}
    </ol>
  );
}
