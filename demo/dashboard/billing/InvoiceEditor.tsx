import { useState } from 'react';
import {
  Button,
  Collapsible,
  Combobox,
  ConfirmDialog,
  DatePicker,
  Field,
  FieldRows,
  FileUpload,
  Input,
  PageHeader,
  SaveBar,
  Skeleton,
  Switch,
  Textarea,
  useErrorFocus,
  useToast,
} from 'cledger';
import { useChange } from '../../shared/useChange';
import { useLoad } from '../../shared/useLoad';
import {
  getInvoicedAccounts,
  getWrittenInvoice,
  saveInvoice,
  type InvoicedAccount,
} from '../api/writtenInvoices';
import { openScreen, replaceAddress, hrefOf } from '../screens';
import { countOf, formatMoney } from '../../shared/format';
import { LoadFailed } from '../shared/LoadFailed';
import { UnknownRecord } from '../shared/UnknownRecord';
import {
  addressOf,
  emptyForm,
  emptyItem,
  formErrors,
  formOf,
  hasErrors,
  itemErrors,
  toItem,
  type InvoiceForm,
  type ItemFields,
} from './invoiceForm';
import { InvoicePaper } from './InvoicePaper';
import { isIssued, priceOf, type WorkInvoice } from './invoices';

interface EditorProps {
  /** None for a new invoice. */
  invoiceId?: string;
  /** What isn't saved yet. */
  draft?: InvoiceForm;
  onDraftChange: (draft?: InvoiceForm) => void;
}

/** Writes an invoice beside what the customer gets to see of it. */
export function InvoiceEditor(props: EditorProps) {
  const { invoiceId } = props;
  const { data, error, retry } = useLoad(
    () =>
      Promise.all([
        getInvoicedAccounts(),
        invoiceId ? getWrittenInvoice(invoiceId) : undefined,
      ]),
    [invoiceId],
  );

  const title = invoiceId ? `Edit ${invoiceId}` : 'New invoice';
  if (error) return <LoadFailed title={title} error={error} onRetry={retry} />;
  if (!data) return <LoadingWriting title={title} />;

  const [accounts, invoice] = data;
  if (invoice === null) return <NotEditable id={invoiceId!} />;
  return (
    <LoadedEditor
      {...props}
      title={title}
      accounts={accounts}
      invoice={invoice}
    />
  );
}

function LoadedEditor(
  props: EditorProps & {
    title: string;
    accounts: InvoicedAccount[];
    invoice?: WorkInvoice;
  },
) {
  const { title, accounts, invoice, invoiceId, draft, onDraftChange } = props;
  const [savedForm] = useState(() => (invoice ? formOf(invoice) : emptyForm()));
  const hasChanges = draft !== undefined;
  const form = draft ?? savedForm;
  const [showErrors, setShowErrors] = useState(false);
  const [isDiscarding, setIsDiscarding] = useState(false);
  const { formRef, focusFirstError } = useErrorFocus();
  const toast = useToast();
  // Also when someone left while it was saving, or it could be saved twice.
  const save = useChange(saveInvoice, () => onDraftChange());

  const change = (changes: Partial<InvoiceForm>) =>
    onDraftChange({ ...form, ...changes });
  const changeItem = (item: ItemFields, changes: Partial<ItemFields>) =>
    change({
      items: form.items.map((other) =>
        other.id === item.id ? { ...item, ...changes } : other,
      ),
    });

  const account = accounts.find(({ id }) => id === form.accountId);
  // Its account can't change, and may have been deleted.
  const accountOptions = invoice
    ? [{ value: invoice.accountId, label: invoice.billedTo }]
    : accounts.map(({ id, name }) => ({ value: id, label: name, detail: id }));
  const errors = formErrors(form);
  const hasCustomerSeenIt = invoice !== undefined && isIssued(invoice);
  const isScheduled = invoice?.status === 'Scheduled';

  function saveThen(next: (saved: WorkInvoice) => void) {
    const { accountId } = form;
    if (accountId === null || hasErrors(form)) {
      setShowErrors(true);
      focusFirstError();
      return;
    }
    if (invoice && !hasChanges) {
      next(invoice);
      return;
    }
    save.run(
      {
        id: invoiceId,
        written: { ...form, accountId, items: form.items.map(toItem) },
      },
      { onSuccess: next },
    );
  }

  const saveAndClose = () =>
    saveThen(({ id }) => {
      toast.show({
        status: 'success',
        title: `${id} ${hasCustomerSeenIt || isScheduled ? 'updated' : 'saved as a draft'}`,
      });
      replaceAddress(hrefOf('billing', id));
    });

  const saveAndSend = () =>
    saveThen(({ id }) => {
      // Back then returns to the invoice, and not to an empty form.
      if (!invoiceId) replaceAddress(hrefOf('billing', `${id}/edit`));
      openScreen('billing', `${id}/send`);
    });

  function close() {
    onDraftChange();
    replaceAddress(hrefOf('billing', invoiceId));
  }

  const textField = (item: ItemFields, name: 'quantity' | 'price') => (
    <Input
      mono
      inputMode="numeric"
      value={item[name]}
      onChange={(event) => changeItem(item, { [name]: event.target.value })}
    />
  );
  const errorOf = (name: keyof typeof itemErrors) => (item: ItemFields) =>
    showErrors && itemErrors[name](item);

  return (
    <div className="writing">
      <form
        ref={formRef}
        className="stack"
        onSubmit={(event) => {
          event.preventDefault();
          if (hasCustomerSeenIt) saveAndClose();
          else saveAndSend();
        }}
      >
        <PageHeader
          title={title}
          description={
            hasCustomerSeenIt
              ? 'The customer sees the new version on the same link.'
              : 'For work outside the plan, such as setup or training.'
          }
        />
        <Field
          label="Account"
          required
          help={account && `${account.id} · ${account.plan}`}
          error={showErrors && errors.account}
        >
          <Combobox
            placeholder="Search accounts…"
            options={accountOptions}
            value={form.accountId}
            // It has its number and address by then.
            disabled={invoice !== undefined}
            onChange={(accountId) => change({ accountId })}
          />
        </Field>
        <div className="field-pair">
          <Field label="Date">
            <DatePicker
              required
              value={form.issued}
              onChange={(issued) => issued && change({ issued })}
            />
          </Field>
          <Field label="Due" error={showErrors && errors.due}>
            <DatePicker
              required
              min={form.issued}
              value={form.due}
              onChange={(due) => due && change({ due })}
            />
          </Field>
        </div>
        <div>
          <FieldRows
            label="Items"
            data={form.items}
            rowKey={({ id }) => id}
            onAdd={() => change({ items: [...form.items, emptyItem()] })}
            onRemove={(removed) =>
              change({ items: form.items.filter((item) => item !== removed) })
            }
            columns={[
              {
                key: 'work',
                title: 'Work',
                error: errorOf('work'),
                render: (item) => (
                  <Input
                    value={item.work}
                    onChange={(event) =>
                      changeItem(item, { work: event.target.value })
                    }
                  />
                ),
              },
              {
                key: 'quantity',
                title: 'Number',
                width: 60,
                error: errorOf('quantity'),
                render: (item) => textField(item, 'quantity'),
              },
              {
                key: 'price',
                title: 'Price ($)',
                width: 84,
                error: errorOf('price'),
                render: (item) => textField(item, 'price'),
              },
            ]}
          />
          <p className="form-error" aria-live="polite">
            {showErrors && errors.items}
          </p>
        </div>
        <Collapsible
          title="More options"
          defaultOpen={form.reference !== '' || hasCustomerSeenIt}
        >
          <div className="stack">
            <Field
              label="Customer’s reference"
              help="Their purchase order number, if they need one."
            >
              <Input
                value={form.reference}
                onChange={(event) => change({ reference: event.target.value })}
              />
            </Field>
            <Field label="Note on the invoice">
              <Textarea
                rows={3}
                value={form.note}
                onChange={(event) => change({ note: event.target.value })}
              />
            </Field>
            <Field label="Attachments" help="PDF or PNG, up to 10 MB.">
              <FileUpload
                multiple
                accept=".pdf, .png"
                maxSize={10 * 1024 * 1024}
                value={form.attachments}
                onChange={(attachments) => change({ attachments })}
              />
            </Field>
            <Switch
              help="One email, 5 days before."
              checked={form.remindsBefore}
              onChange={(event) =>
                change({ remindsBefore: event.target.checked })
              }
            >
              Remind them before it’s due
            </Switch>
          </div>
        </Collapsible>
        {(hasChanges || !hasCustomerSeenIt) && (
          <SaveBar
            title={
              hasChanges || !invoice
                ? 'Not saved yet'
                : isScheduled
                  ? 'Scheduled'
                  : 'Saved as a draft'
            }
            description={
              hasCustomerSeenIt
                ? 'The customer still sees the last version.'
                : 'The customer can’t see it.'
            }
            actions={
              <>
                <Button
                  disabled={save.isSaving}
                  onClick={() => (hasChanges ? setIsDiscarding(true) : close())}
                >
                  {hasChanges ? 'Discard' : 'Close'}
                </Button>
                {hasCustomerSeenIt ? (
                  <Button
                    type="submit"
                    variant="primary"
                    loading={save.isSaving}
                  >
                    Update invoice
                  </Button>
                ) : (
                  <>
                    {hasChanges && (
                      <Button disabled={save.isSaving} onClick={saveAndClose}>
                        {isScheduled ? 'Save changes' : 'Save draft'}
                      </Button>
                    )}
                    <Button
                      type="submit"
                      variant="primary"
                      loading={save.isSaving}
                    >
                      Continue to email
                    </Button>
                  </>
                )}
              </>
            }
          />
        )}
      </form>
      <section className="desk" aria-label="Preview">
        <InvoicePaper
          {...addressOf(account, invoice?.billedTo)}
          {...form}
          id={invoiceId}
          items={form.items.map(toItem)}
        />
      </section>
      <ConfirmDialog
        open={isDiscarding}
        onClose={() => setIsDiscarding(false)}
        onConfirm={close}
        title={invoice ? 'Discard your changes?' : 'Discard this invoice?'}
        description={describe(form, account)}
        warning={{
          title: 'What you changed will be lost',
          description: hasCustomerSeenIt
            ? 'The customer keeps the last version.'
            : 'Save it first if you want to go on later.',
        }}
        confirmLabel="Discard"
      />
    </div>
  );
}

/** Such as "Ridgeway Ports · 3 items · $4,980". */
const describe = ({ items }: InvoiceForm, account?: InvoicedAccount) =>
  [
    account?.name,
    countOf(items.length, 'item'),
    formatMoney(
      items.reduce((total, item) => total + priceOf(toItem(item)), 0),
    ),
  ]
    .filter(Boolean)
    .join(' · ');

/** In place of a form and what is beside it. */
export function LoadingWriting({ title }: { title: string }) {
  return (
    <div className="writing" aria-busy="true">
      <div className="stack">
        <PageHeader title={title} description="Loading…" />
        <Skeleton height={320} />
      </div>
      <div className="desk">
        <Skeleton height={520} />
      </div>
    </div>
  );
}

/** For an invoice that is paid, or that isn't there. */
export function NotEditable({ id }: { id: string }) {
  return (
    <>
      <PageHeader title={id} />
      <UnknownRecord
        name={`An invoice ${id} that can be changed`}
        onClose={() => replaceAddress(hrefOf('billing'))}
      />
    </>
  );
}
