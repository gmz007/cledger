import { useState } from 'react';
import {
  Banner,
  Button,
  Checkbox,
  DescriptionList,
  Field,
  Input,
  RadioGroup,
  useErrorFocus,
} from 'cledger';
import { fieldError, useChange } from '../../shared/useChange';
import { announceTransfer, declinedCard, payByCard } from '../api/customerPage';
import { MeridianMark } from '../billing/InvoicePaper';
import type { Invoice } from '../billing/invoices';
import { customerHref, replaceAddress } from '../screens';
import { today } from '../shared/today';
import { formatMoney } from '../../shared/format';

export function PayInvoice(props: { invoice: Invoice; contactName: string }) {
  const { invoice, contactName } = props;
  const [method, setMethod] = useState<'card' | 'transfer'>('card');

  return (
    <div className="customer-page narrow">
      <a href={customerHref(invoice.id)}>Back to the invoice</a>
      <div className="paper">
        <MeridianMark />
        <div>
          <h1>Pay {invoice.id}</h1>
          <p className="paper-total">{formatMoney(invoice.amount)}</p>
          {invoice.kind === 'work' && invoice.reference && (
            <p>Your reference {invoice.reference}</p>
          )}
        </div>
        <Field label="Pay by">
          <RadioGroup
            options={[
              { value: 'card', label: 'Card' },
              { value: 'transfer', label: 'Bank transfer' },
            ]}
            value={method}
            onChange={setMethod}
          />
        </Field>
        {method === 'card' ? (
          <CardForm invoice={invoice} contactName={contactName} />
        ) : (
          <TransferDetails invoice={invoice} />
        )}
      </div>
    </div>
  );
}

function CardForm(props: { invoice: Invoice; contactName: string }) {
  const { invoice, contactName } = props;
  const [number, setNumber] = useState('');
  const [expires, setExpires] = useState('');
  const [code, setCode] = useState('');
  const [name, setName] = useState(contactName);
  const [savesCard, setSavesCard] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const { formRef, focusFirstError } = useErrorFocus();
  const pay = useChange(payByCard);
  const declined = fieldError(pay.error);

  const digits = number.replaceAll(' ', '');
  const errors = {
    number: !/^\d{16}$/.test(digits) && 'Enter the 16 digits on the card.',
    expires: expiryError(expires),
    code: !/^\d{3}$/.test(code) && 'Enter the 3 digits on the back.',
    name: name.trim() === '' && 'Enter the name on the card.',
  };

  return (
    <form
      ref={formRef}
      className="stack"
      onSubmit={(event) => {
        event.preventDefault();
        if (Object.values(errors).some(Boolean)) {
          setShowErrors(true);
          focusFirstError();
          return;
        }
        pay.run(
          { id: invoice.id, cardNumber: digits, savesCard },
          { onError: focusFirstError },
        );
      }}
    >
      {declined && (
        <Banner
          status="error"
          title={declined}
          description="Nothing was charged. Use another card, or pay by bank transfer."
        />
      )}
      <Field
        label="Card number"
        help={`This is an example, so make up 16 digits. ${inGroups(declinedCard)} is declined.`}
        error={
          (showErrors && errors.number) || (declined && 'Use another card.')
        }
      >
        <Input
          mono
          inputMode="numeric"
          autoComplete="cc-number"
          placeholder="1234 1234 1234 1234"
          value={number}
          onChange={(event) => {
            setNumber(event.target.value);
            pay.reset();
          }}
        />
      </Field>
      <div className="field-pair">
        <Field label="Expires" error={showErrors && errors.expires}>
          <Input
            mono
            inputMode="numeric"
            autoComplete="cc-exp"
            placeholder="MM/YY"
            value={expires}
            onChange={(event) => setExpires(event.target.value)}
          />
        </Field>
        <Field label="Security code" error={showErrors && errors.code}>
          <Input
            mono
            inputMode="numeric"
            autoComplete="cc-csc"
            placeholder="123"
            value={code}
            onChange={(event) => setCode(event.target.value)}
          />
        </Field>
      </div>
      <Field label="Name on card" error={showErrors && errors.name}>
        <Input
          autoComplete="cc-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </Field>
      <Checkbox
        help="Meridian charges this card from then on."
        checked={savesCard}
        onChange={(event) => setSavesCard(event.target.checked)}
      >
        Use this card for the next invoices
      </Checkbox>
      <Button type="submit" variant="primary" loading={pay.isSaving}>
        Pay {formatMoney(invoice.amount)}
      </Button>
    </form>
  );
}

function TransferDetails({ invoice: { id } }: { invoice: Invoice }) {
  const announce = useChange(announceTransfer);
  return (
    <div className="stack">
      <DescriptionList
        items={[
          { label: 'Account name', value: 'Meridian' },
          { label: 'Routing number', value: '000 000 000', mono: true },
          { label: 'Account number', value: '0000 2417', mono: true },
          { label: 'Reference', value: id, mono: true },
        ]}
      />
      <p>A transfer takes 1 to 3 days.</p>
      <Button
        variant="primary"
        loading={announce.isSaving}
        onClick={() =>
          announce.run(id, {
            onSuccess: () => replaceAddress(customerHref(id)),
          })
        }
      >
        I’ve sent the transfer
      </Button>
    </div>
  );
}

function expiryError(text: string) {
  const [, month, year] = /^(0[1-9]|1[0-2]) ?\/ ?(\d\d)$/.exec(text) ?? [];
  if (!month) return 'Enter it as on the card, such as 04/29.';
  return `20${year}-${month}` < today.slice(0, 7) && 'This card has expired.';
}

const inGroups = (digits: string) => digits.replace(/(.{4})(?=.)/g, '$1 ');
