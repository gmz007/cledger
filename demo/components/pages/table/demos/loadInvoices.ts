import type { TableSort } from 'cledger';

export interface Invoice {
  id: string;
  account: string;
  amount: number;
}

export interface InvoiceRequest {
  page: number;
  pageSize: number;
  sort: TableSort | null;
}

const invoices: Invoice[] = Array.from({ length: 1204 }, (_, index) => ({
  id: `INV-${90412 - index}`,
  account: ['Halliwell Freight', 'Corbel Retail Group', 'Ardent Health'][
    index % 3
  ]!,
  amount: 1200 + ((index * 737) % 9000),
}));

/** Stands in for a request to a server, which sorts and cuts out the page. */
export async function loadInvoices({ page, pageSize, sort }: InvoiceRequest) {
  await new Promise((resolve) => setTimeout(resolve, 600));

  const sorted = [...invoices];
  // Amount is the only column that can be sorted.
  if (sort) {
    const sign = sort.direction === 'ascending' ? 1 : -1;
    sorted.sort((a, b) => sign * (a.amount - b.amount));
  }
  const first = (page - 1) * pageSize;
  return {
    rows: sorted.slice(first, first + pageSize),
    total: invoices.length,
  };
}
