import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import {
  Banner,
  Button,
  Drawer,
  Field,
  Select,
  Tabs,
  Textarea,
  useToast,
} from 'cledger';
import type { EventCode } from '../audit/events';
import { Facts } from '../shared/Facts';
import { toOptions } from '../shared/toOptions';
import {
  formatTimeLeft,
  isBreachingSoon,
  priorityOptions,
  type Message,
  type Ticket,
} from './tickets';

export function TicketDrawer(props: {
  ticket: Ticket;
  accountName: string;
  /** Signs the replies. */
  author: string;
  people: string[];
  onClose: () => void;
  onChange: (change: Partial<Ticket>, event?: EventCode) => void;
}) {
  const { ticket, accountName, author, people, onClose, onChange } = props;
  const [tab, setTab] = useState<'detail' | 'messages'>('detail');
  const [reply, setReply] = useState('');
  const replyBox = useRef<HTMLTextAreaElement>(null);
  const toast = useToast();

  function changeStatus(status: Ticket['status']) {
    onChange({ status }, status === 'Closed' ? 'ticket.close' : undefined);
    onClose();
    toast.show({
      status: 'success',
      title: `${ticket.id} ${status === 'Open' ? 'reopened' : status.toLowerCase()}`,
    });
  }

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
    const message = { author, sentAt: 'Just now', text: reply.trim() };
    onChange({ messages: [...ticket.messages, message] }, 'ticket.reply');
    setReply('');
    toast.show({ status: 'success', title: 'Reply sent' });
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
              <Button onClick={() => changeStatus('Snoozed')}>Snooze</Button>
              <Button onClick={() => changeStatus('Closed')}>
                Close ticket
              </Button>
            </>
          ) : (
            <Button onClick={() => changeStatus('Open')}>Reopen</Button>
          )}
          <Button
            variant="primary"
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
                ticket={ticket}
                accountName={accountName}
                people={people}
                onChange={onChange}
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
  onChange: (change: Partial<Ticket>) => void;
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
      <Facts
        items={[
          { name: 'Status', value: ticket.status },
          { name: 'Account', value: accountName },
          { name: 'Updated', value: ticket.updated, mono: true },
          {
            name: 'SLA',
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
