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
import { hrefOf } from '../screens';
import { toOptions } from '../shared/toOptions';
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
  const replyBox = useRef<HTMLTextAreaElement>(null);
  const toast = useToast();

  const update = useChange(updateTickets, (_, { changes: { status } }) => {
    if (!status) return;
    toast.show({
      status: 'success',
      title: `${ticket.id} ${describeChanges({ status })}`,
    });
  });
  const running = update.isPending ? update.variables.changes : {};
  const send = useChange(replyToTicket, () =>
    toast.show({ status: 'success', title: 'Reply sent' }),
  );

  const change = (changes: TicketChanges) =>
    update.mutate({ ids: [ticket.id], changes });

  /** What the buttons that change the status have in common. */
  const buttonFor = (status: Ticket['status']) => ({
    disabled: running.status !== undefined,
    loading: running.status === status,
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
                // Shows a choice at once, and not only when it is saved.
                ticket={{
                  ...ticket,
                  assignee: running.assignee ?? ticket.assignee,
                  priority: running.priority ?? ticket.priority,
                }}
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
