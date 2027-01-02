import { formatDate } from '../../shared/dates';
import { formatCount, formatMoney } from '../../shared/format';
import { priceOf, type InvoiceItem } from './invoices';
import './invoice-paper.scss';

export interface InvoicePaperProps {
  /** Left out until it is saved. */
  id?: string;
  contactName: string;
  billedTo: string;
  location: string;
  issued: string;
  due: string;
  items: InvoiceItem[];
  reference?: string;
  note?: string;
}

/** An invoice as it looks on paper. */
export function InvoicePaper(props: InvoicePaperProps) {
  const { id, contactName, billedTo, location, issued, due, items } = props;
  const { reference, note } = props;
  const total = items.reduce((sum, item) => sum + priceOf(item), 0);

  return (
    <article className="paper" aria-label={id ? `Invoice ${id}` : 'Invoice'}>
      <header className="paper-header">
        <MeridianMark />
        <address>
          410 Foundry Street, Boston
          <br />
          billing@meridian.example
        </address>
      </header>
      <div>
        <p>Invoice {id}</p>
        <p className="paper-total">{formatMoney(total)}</p>
        <p>Due by {formatDate(due)}</p>
      </div>
      <dl className="paper-facts">
        <div>
          <dt>For</dt>
          {[contactName, billedTo, location]
            .filter(
              (line, index, lines) => line && lines.indexOf(line) === index,
            )
            .map((line) => (
              <dd key={line}>{line}</dd>
            ))}
        </div>
        <div>
          <dt>Date</dt>
          <dd>{formatDate(issued)}</dd>
        </div>
        {reference && (
          <div>
            <dt>Your reference</dt>
            <dd>{reference}</dd>
          </div>
        )}
      </dl>
      <PaperLines items={items} totalLabel="Total" showsPrices />
      {note && <p className="paper-note">{note}</p>}
    </article>
  );
}

/** What an invoice or a receipt is for, with the sum. */
export function PaperLines(props: {
  items: InvoiceItem[];
  totalLabel: string;
  showsPrices?: boolean;
}) {
  const { items, totalLabel, showsPrices } = props;
  const total = items.reduce((sum, item) => sum + priceOf(item), 0);
  return (
    <table className="paper-lines">
      <thead>
        <tr>
          <th scope="col">Work</th>
          <th scope="col">Amount</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item, index) => (
          <tr key={index}>
            <th scope="row">
              {item.work || '—'}
              {showsPrices && (
                <span>
                  {formatCount(item.quantity)} at {formatMoney(item.price)}
                </span>
              )}
            </th>
            <td>{formatMoney(priceOf(item))}</td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row">{totalLabel}</th>
          <td>{formatMoney(total)}</td>
        </tr>
      </tfoot>
    </table>
  );
}

export function MeridianMark() {
  return <strong className="meridian-mark">Meridian</strong>;
}
