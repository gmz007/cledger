import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import {
  Banner,
  Button,
  DescriptionList,
  Drawer,
  Field,
  Select,
  Tabs,
  Textarea,
  useToast,
} from 'cledger';
import { replyToTicket, updateTickets } from '../api/api';
import { useChange } from '../api/useChange';
import { toOptions } from '../shared/toOptions';
import {
  formatTimeLeft,
  isBreachingSoon,
  priorityOptions,
  type Message,
  type Ticket,
  type TicketChanges,
} from './tickets';

export function TicketDrawer(props: {
  ticket: Ticket;
  accountName: string;
  people: string[];
  onClose: () => void;
}) {
  const { ticket, accountName, people, onClose } = props;
  const [tab, setTab] = useState<'detail' | 'messages'>('detail');
  const [reply, setReply] = useState('');
  const replyBox = useRef<HTMLTextAreaElement>(null);
  const toast = useToast();

  const update = useChange(updateTickets, (_, { changes: { status } }) => {
    if (!status) return;
    toast.show({
      status: 'success',
      title: `${ticket.id} ${status === 'Open' ? 'reopened' : status.toLowerCase()}`,
    });
  });
  const newStatus = update.isPending ? update.variables.changes.status : null;
  const send = useChange(replyToTicket, () =>
    toast.show({ status: 'success', title: 'Reply sent' }),
  );

  // Shown until they are saved, also when one is made before another is done.
  const [unsaved, setUnsaved] = useState<TicketChanges>({});
  function change(changes: TicketChanges) {
    setUnsaved({ ...unsaved, ...changes });
    update.mutate(
      { ids: [ticket.id], changes },
      // Only runs for the last one.
      { onSettled: () => setUnsaved({}) },
    );
  }

  /** What the buttons that change the status have in common. */
  const buttonFor = (status: Ticket['status']) => ({
    disabled: Boolean(newStatus),
    loading: newStatus === status,
    onClick: () =>
      update.mutate(
        { ids: [ticket.id], changes: { status } },
        { onSuccess: onClose },
      ),
  });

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
    send.mutate(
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
            loading={send.isPending}
            onClick={tab === 'messages' ? sendReply : writeReply}
          >
            {tab === 'messages' ? 'Send reply' : 'Reply'}
          </Button>
        </>
      }
    >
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
        ]}
      />
    </Drawer>
  );
}

function Detail(props: {
  ticket: Ticket;
  accountName: string;
  people: string[];
  onChange: (changes: TicketChanges) => void;
}) {
  const { ticket, accountName, people, onChange } = props;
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
          { label: 'Account', value: accountName },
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
