import { useState, type ReactNode } from 'react';
import { Banner, Button, EmptyState, ErrorState, Skeleton } from 'cledger';
import { useLoad } from '../../shared/useLoad';
import { getCustomerPage, type CustomerPage } from '../api/customerPage';
import { InvoicePaper } from '../billing/InvoicePaper';
import { itemsOf } from '../billing/invoices';
import { customerHref, hrefOf } from '../screens';
import { formatMoney } from '../../shared/format';
import { AskDrawer } from './AskDrawer';
import { PayInvoice } from './PayInvoice';
import { Receipt } from './Receipt';
import '../billing/invoice-paper.scss';

/** What the customer of an invoice sees, outside the app of Meridian's staff. */
export function CustomerInvoice(props: { id: string; isPaying: boolean }) {
  const { id, isPaying } = props;
  const { data, error, retry } = useLoad(() => getCustomerPage(id), [id]);
  const [isAsking, setIsAsking] = useState(false);

  function renderPage() {
    if (error) {
      return (
        <Notice>
          <ErrorState
            title="Couldn’t load your invoice"
            description={error.message}
            actions={
              <Button variant="primary" onClick={retry}>
                Try again
              </Button>
            }
          />
        </Notice>
      );
    }
    if (data === undefined) {
      return (
        <div className="customer-page" aria-busy="true">
          <h1>Your invoice from Meridian</h1>
          <Skeleton height={480} />
        </div>
      );
    }
    if (data === null) {
      return (
        <Notice>
          <EmptyState
            title="This link doesn’t work"
            description="Check that the whole address was copied from the email."
          />
        </Notice>
      );
    }

    const { invoice, canAsk } = data;
    const ask = canAsk && (
      <Button onClick={() => setIsAsking(true)}>Ask a question</Button>
    );
    if (invoice.status === 'Credited') {
      return (
        <Notice>
          <EmptyState
            title="This invoice was credited"
            description="There is nothing left to pay."
            actions={ask}
          />
        </Notice>
      );
    }
    if (invoice.status === 'Paid') {
      return <Receipt invoice={invoice} email={data.contact.email} />;
    }
    if (isPaying) {
      return <PayInvoice invoice={invoice} contactName={data.contact.name} />;
    }
    return <OpenInvoice page={data} ask={ask} />;
  }

  return (
    <main className="customer" tabIndex={-1}>
      <p className="customer-note">
        This is the page that the customer sees.{' '}
        <a href={hrefOf('billing', id)}>Back to Meridian</a>
      </p>
      {renderPage()}
      {data && isAsking && (
        <AskDrawer
          id={id}
          email={data.contact.email}
          onClose={() => setIsAsking(false)}
        />
      )}
    </main>
  );
}

function OpenInvoice({ page, ask }: { page: CustomerPage; ask: ReactNode }) {
  const { invoice, contact, location, question } = page;
  const isWork = invoice.kind === 'work';
  return (
    <div className="customer-page">
      <div className="customer-actions">
        <h1>Your invoice from Meridian</h1>
        <div>
          {ask}
          {!invoice.transferAt && (
            <Button
              variant="primary"
              onClick={() => {
                window.location.hash = `${customerHref(invoice.id)}/pay`;
              }}
            >
              Pay {formatMoney(invoice.amount)}
            </Button>
          )}
        </div>
      </div>
      {invoice.transferAt && (
        <Banner
          status="success"
          title="Thank you, your transfer is on its way"
          description="It takes 1 to 3 days. Your receipt appears here once it arrives."
        />
      )}
      {question && (
        <Banner
          title={
            question.answer
              ? 'Meridian answered your question'
              : 'Meridian has your question'
          }
          description={question.answer ?? question.text}
        />
      )}
      <InvoicePaper
        id={invoice.id}
        contactName={contact.name}
        billedTo={invoice.billedTo}
        location={location}
        issued={invoice.issued}
        due={invoice.due}
        items={itemsOf(invoice)}
        reference={isWork ? invoice.reference : undefined}
        note={isWork ? invoice.note : undefined}
      />
      <div className="customer-actions">
        <div>
          {isWork &&
            invoice.attachments.map((file, index) => (
              <Button key={index} variant="text" onClick={() => download(file)}>
                {file.name}
              </Button>
            ))}
        </div>
        <Button variant="text" onClick={() => window.print()}>
          Print or save as PDF
        </Button>
      </div>
    </div>
  );
}

function Notice({ children }: { children: ReactNode }) {
  return (
    <div className="customer-page narrow">
      <div className="paper">{children}</div>
    </div>
  );
}

function download(file: File) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  URL.revokeObjectURL(link.href);
}
