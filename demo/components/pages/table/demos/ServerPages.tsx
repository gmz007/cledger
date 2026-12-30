import { useEffect, useState } from 'react';
import { Button, ErrorState, Table } from 'cledger';
import {
  loadInvoices,
  type Invoice,
  type InvoiceRequest,
} from './loadInvoices';

interface Answer {
  request: InvoiceRequest;
  rows?: Invoice[];
  total?: number;
  failed?: boolean;
}

export function ServerPages() {
  const [request, setRequest] = useState<InvoiceRequest>({
    page: 1,
    pageSize: 6,
    sort: null,
  });
  const [answer, setAnswer] = useState<Answer | null>(null);

  useEffect(() => {
    // Someone may have moved on before the answer arrives.
    let ignore = false;
    loadInvoices(request).then(
      ({ rows, total }) => {
        if (!ignore) setAnswer({ request, rows, total });
      },
      () => {
        if (!ignore) setAnswer({ request, failed: true });
      },
    );
    return () => {
      ignore = true;
    };
  }, [request]);

  const change = (part: Partial<InvoiceRequest>) =>
    setRequest((last) => ({ ...last, ...part }));

  return (
    <Table
      label="Invoices from a server"
      density="compact"
      columns={[
        { key: 'id', title: 'Invoice', mono: true },
        { key: 'account', title: 'Account' },
        {
          key: 'amount',
          title: 'Amount',
          mono: true,
          render: (invoice) => `$${invoice.amount.toLocaleString('en-US')}`,
          sortable: true,
        },
      ]}
      rowKey={(invoice) => invoice.id}
      data={answer?.rows ?? []}
      total={answer?.total}
      loading={answer?.request !== request}
      pageSize={request.pageSize}
      page={request.page}
      onPageChange={(page) => change({ page })}
      sort={request.sort}
      onSortChange={(sort) => change({ sort })}
      empty={
        answer?.failed ? (
          <ErrorState
            title="Couldn’t load this page"
            actions={<Button onClick={() => change({})}>Try again</Button>}
          />
        ) : (
          'No invoices'
        )
      }
    />
  );
}
