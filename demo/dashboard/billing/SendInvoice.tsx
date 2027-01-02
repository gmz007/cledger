import { useState } from 'react';
import {
  Button,
  DatePicker,
  Field,
  Input,
  PageHeader,
  RadioGroup,
  Select,
  Textarea,
  useErrorFocus,
  useToast,
} from 'cledger';
import { useChange } from '../../shared/useChange';
import { useLoad } from '../../shared/useLoad';
import {
  getInvoicedAccounts,
  getWrittenInvoice,
  sendInvoice,
  type InvoicedAccount,
} from '../api/writtenInvoices';
import { customerHref, hrefOf, openScreen, replaceAddress } from '../screens';
import { addDays, formatDate, formatTime } from '../../shared/dates';
import { today } from '../shared/today';
import { formatMoney } from '../../shared/format';
import { LoadFailed } from '../shared/LoadFailed';
import { looksLikeEmail } from '../../shared/looksLikeEmail';
import { toOptions } from '../../shared/toOptions';
import { shortName, type Member } from '../users/members';
import { LoadingWriting, NotEditable } from './InvoiceEditor';
import { isIssued, type WorkInvoice } from './invoices';

const times = toOptions(['08:00', '09:00', '12:00', '15:00', '17:00']);

/** Checks the email that brings an invoice to the customer, and sends it. */
export function SendInvoice({ user, id }: { user: Member; id: string }) {
  const { data, error, retry } = useLoad(
    () => Promise.all([getInvoicedAccounts(), getWrittenInvoice(id)]),
    [id],
  );
  const title = `Send ${id}`;
  if (error) return <LoadFailed title={title} error={error} onRetry={retry} />;
  if (!data) return <LoadingWriting title={title} />;

  const [accounts, invoice] = data;
  if (!invoice || isIssued(invoice)) return <NotEditable id={id} />;
  return (
    <LoadedEmail
      user={user}
      invoice={invoice}
      account={accounts.find((account) => account.id === invoice.accountId)}
    />
  );
}

function LoadedEmail(props: {
  user: Member;
  invoice: WorkInvoice;
  account?: InvoicedAccount;
}) {
  const { user, invoice, account } = props;
  const { id, billedTo, amount, due, sendAt } = invoice;
  const contact = account?.contact;
  const firstName = contact?.name.split(' ')[0] || 'there';

  const [email, setEmail] = useState(contact?.email ?? '');
  const [subject, setSubject] = useState(`Invoice ${id} from Meridian`);
  const [message, setMessage] = useState(
    `Hello ${firstName},\n\nHere is the invoice for our work for ${billedTo}. With the link below you can read it, ask about it or pay.\n\nThank you,\n${shortName(user)}`,
  );
  const [when, setWhen] = useState<'now' | 'later'>(sendAt ? 'later' : 'now');
  const [day, setDay] = useState(sendAt?.slice(0, 10) ?? addDays(today, 1));
  const [time, setTime] = useState(sendAt?.slice(11) ?? '09:00');
  const [showErrors, setShowErrors] = useState(false);
  const { formRef, focusFirstError } = useErrorFocus();
  const toast = useToast();

  const send = useChange(
    async (sending: { email: string; sendAt?: string }) => {
      await sendInvoice({ id, ...sending });
      // Leaves this page before it finds that the invoice was sent.
      replaceAddress(hrefOf('billing', id));
    },
    (_, { email, sendAt }) => {
      if (sendAt) {
        toast.show({
          status: 'success',
          title: `${id} scheduled`,
          description: `To ${email} on ${formatTime(sendAt)}.`,
        });
        return;
      }
      toast.show({
        status: 'success',
        title: `${id} sent`,
        description: `To ${email}.`,
        actions: [
          {
            label: 'Open it as the customer',
            onClick: () => window.location.assign(customerHref(id)),
          },
        ],
      });
    },
  );

  const emailError = !looksLikeEmail(email) && 'Enter a full email address.';

  return (
    <div className="writing">
      <form
        ref={formRef}
        className="stack"
        onSubmit={(event) => {
          event.preventDefault();
          if (emailError) {
            setShowErrors(true);
            focusFirstError();
            return;
          }
          send.run({
            email,
            sendAt: when === 'later' ? `${day}T${time}` : undefined,
          });
        }}
      >
        <PageHeader
          title={`Send ${id}`}
          description={`This is the email that ${billedTo} gets.`}
        />
        <Field label="To" required error={showErrors && emailError}>
          <Input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </Field>
        <Field label="Subject">
          <Input
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
          />
        </Field>
        <Field label="Message">
          <Textarea
            rows={9}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
        </Field>
        <Field label="When">
          <RadioGroup
            options={[
              { value: 'now', label: 'Now' },
              {
                value: 'later',
                label: 'Later',
                help: 'You can change it until then.',
              },
            ]}
            value={when}
            onChange={setWhen}
          />
        </Field>
        {when === 'later' && (
          <div className="field-pair">
            <Field label="Day">
              <DatePicker
                required
                min={addDays(today, 1)}
                value={day}
                onChange={(next) => next && setDay(next)}
              />
            </Field>
            <Field label="Time (UTC)">
              <Select options={times} value={time} onChange={setTime} />
            </Field>
          </div>
        )}
        <div className="form-actions">
          <Button
            disabled={send.isSaving}
            onClick={() => openScreen('billing', `${id}/edit`)}
          >
            Back
          </Button>
          <Button type="submit" variant="primary" loading={send.isSaving}>
            {when === 'later' ? 'Schedule' : 'Send now'}
          </Button>
        </div>
      </form>
      <section className="desk" aria-label="Preview">
        <div className="email">
          <div>
            <h2>{subject}</h2>
            <p>Meridian to {email}</p>
          </div>
          <div className="email-body">
            <p>{message}</p>
            <p>
              {formatMoney(amount)}, due by {formatDate(due)}
            </p>
            <span className="email-link">View and pay {id}</span>
          </div>
        </div>
      </section>
    </div>
  );
}
