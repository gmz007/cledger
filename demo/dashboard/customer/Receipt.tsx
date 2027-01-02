import { Badge, Button } from 'cledger';
import { MeridianMark, PaperLines } from '../billing/InvoicePaper';
import { itemsOf, type Invoice } from '../billing/invoices';
import { formatTime } from '../../shared/dates';

export function Receipt({
  invoice,
  email,
}: {
  invoice: Invoice;
  email: string;
}) {
  const { id, payment } = invoice;
  return (
    <div className="customer-page narrow">
      <article className="paper" aria-label={`Receipt for ${id}`}>
        <header className="paper-header">
          <MeridianMark />
          <Badge status="success">Paid</Badge>
        </header>
        <div>
          <h1>Thank you, this invoice is paid</h1>
          {payment && email && <p>This receipt also goes to {email}.</p>}
        </div>
        <p>Receipt for {id}</p>
        <PaperLines items={itemsOf(invoice)} totalLabel="Paid" />
        <div>
          {payment && (
            <p>
              {payment.method}, {formatTime(payment.paidAt)}
            </p>
          )}
          {invoice.kind === 'work' && invoice.reference && (
            <p>Your reference {invoice.reference}</p>
          )}
        </div>
      </article>
      <div className="customer-actions">
        <Button variant="text" onClick={() => window.print()}>
          Print or save as PDF
        </Button>
      </div>
    </div>
  );
}
