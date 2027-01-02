import { useState } from 'react';
import { expect, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Button, Table, type TableColumn } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';
import { showAsPrinted } from '../../test/print.js';

interface Account {
  id: string;
  name: string;
  owner: string | null;
  seats: number;
}

const accounts: Account[] = [
  { id: 'ACC-1', name: 'Halliwell Freight', owner: 'J. Okafor', seats: 312 },
  { id: 'ACC-2', name: 'Ardent Health', owner: null, seats: 1840 },
  { id: 'ACC-3', name: 'Corbel Retail', owner: 'R. Sandoval', seats: 96 },
  { id: 'ACC-4', name: 'Vantage Municipal', owner: 'J. Okafor', seats: 540 },
];

const columns: TableColumn<Account>[] = [
  { key: 'name', title: 'Account', detail: (account) => account.id },
  { key: 'owner', title: 'Owner' },
  {
    key: 'seats',
    title: 'Seats',
    mono: true,
    compare: (a, b) => a.seats - b.seats,
    render: (account) => account.seats.toLocaleString('en-US'),
  },
];

const rowKey = (account: Account) => account.id;

function SelectableTable({ initial = [] }: { initial?: string[] }) {
  const [selected, setSelected] = useState(initial);
  return (
    <>
      <Table
        label="Accounts"
        columns={columns}
        data={accounts}
        rowKey={rowKey}
        selectedKeys={selected}
        onSelectionChange={setSelected}
      />
      <output>{[...selected].sort().join(' ')}</output>
    </>
  );
}

test('shows the rows, with a dash for missing values', async () => {
  const screen = await render(<SelectableTable />);

  await expect
    .element(screen.getByRole('table', { name: 'Accounts' }))
    .toBeVisible();
  await expect
    .element(screen.getByRole('row', { name: /Ardent Health/ }))
    .toHaveTextContent('Ardent HealthACC-2—1,840');
  await expectAccessible(screen.container);
});

test('sorting goes from ascending to descending to the default order', async () => {
  const screen = await render(<SelectableTable />);
  const header = screen.getByRole('columnheader', { name: 'Seats' });
  const sort = screen.getByRole('button', { name: 'Seats' });
  const firstCell = () =>
    screen.container.querySelector('tbody tr')!.textContent;

  await sort.click();
  await expect.element(header).toHaveAttribute('aria-sort', 'ascending');
  expect(firstCell()).toContain('Corbel');

  await sort.click();
  await expect.element(header).toHaveAttribute('aria-sort', 'descending');
  expect(firstCell()).toContain('Ardent');

  await sort.click();
  await expect.element(header).toHaveAttribute('aria-sort', 'none');
  expect(firstCell()).toContain('Halliwell');
});

test('Shift+click selects a range in the order shown', async () => {
  const screen = await render(<SelectableTable />);
  // Ascending by seats: ACC-3, ACC-1, ACC-4, ACC-2.
  await screen.getByRole('button', { name: 'Seats' }).click();

  await screen
    .getByRole('checkbox', { name: 'Select row Corbel Retail' })
    .click();
  await screen
    .getByRole('checkbox', { name: 'Select row Vantage Municipal' })
    .click({ modifiers: ['Shift'] });

  await expect
    .element(screen.getByRole('status'))
    .toHaveTextContent('ACC-1 ACC-3 ACC-4');
});

test('the header checkbox selects and clears every row in view', async () => {
  // OTHER-9 stands for a selected row on another page.
  const screen = await render(
    <SelectableTable initial={['ACC-1', 'OTHER-9']} />,
  );
  const all = screen.getByRole('checkbox', { name: 'Select all rows' });
  const output = screen.getByRole('status');
  await expect.element(all).toBePartiallyChecked();

  await all.click();
  await expect.element(all).toBeChecked();
  await expect
    .element(output)
    .toHaveTextContent('ACC-1 ACC-2 ACC-3 ACC-4 OTHER-9');

  await all.click();
  await expect.element(output).toHaveTextContent('OTHER-9');
  await expect.element(all).not.toBeChecked();
});

test('wraps long values and titles instead of cutting them off', async () => {
  const screen = await render(
    <div style={{ width: 300 }}>
      <Table
        label="Accounts"
        columns={[
          {
            key: 'name',
            title: 'Current subscription plan',
            compare: (a, b) => a.name.localeCompare(b.name),
          },
          { key: 'owner', title: 'Responsible account manager' },
        ]}
        data={[
          {
            id: 'ACC-9',
            name: 'Brightwater Utilities and Water Authority of the North',
            owner: 'reconciliation_export_2026_09_halliwell_freight',
            seats: 8,
          },
        ]}
        rowKey={rowKey}
      />
    </div>,
  );

  const [header, row] = screen.getByRole('row').elements();
  expect(header!.clientHeight).toBeGreaterThan(40);
  expect(row!.clientHeight).toBeGreaterThan(50);
  for (const cell of screen.container.querySelectorAll('th, td')) {
    for (const part of [cell, ...cell.querySelectorAll('*')]) {
      const width = part.clientWidth || Infinity;
      // Widths are rounded.
      expect(part.scrollWidth).toBeLessThanOrEqual(width + 1);
    }
  }
});

test('cuts off a long link, which opens the rest, and shows it on hover', async () => {
  const name = 'Brightwater Utilities and Water Authority of the North';
  const screen = await render(
    <div style={{ width: 300 }}>
      <Table
        label="Accounts"
        columns={[
          { key: 'name', title: 'Account', href: ({ id }) => `/${id}` },
          { key: 'owner', title: 'Owner' },
        ]}
        data={[{ id: 'ACC-9', name, owner: 'A. Lee', seats: 8 }]}
        rowKey={rowKey}
      />
    </div>,
  );
  const link = screen.getByRole('link', { name });
  expect(link.element().clientHeight).toBeLessThan(20);

  await link.hover();
  await expect.element(link).toHaveAttribute('title', name);
});

test('keeps the header in view when the height is limited', async () => {
  const screen = await render(
    <Table
      label="Accounts"
      columns={columns}
      data={accounts}
      rowKey={rowKey}
      maxHeight={120}
    />,
  );
  const group = screen.getByRole('group', { name: 'Accounts' });
  await expect.element(group).toBeVisible();
  const scroller = group.element();

  scroller.scrollTop = 80;

  const top = (element: Element) => element.getBoundingClientRect().top;
  const header = screen
    .getByRole('columnheader', { name: 'Account' })
    .element();
  await expect.poll(() => scroller.scrollTop).toBe(80);
  expect(top(header) - top(scroller)).toBeLessThanOrEqual(1);
  await expectAccessible(screen.container);
});

test('keeps a focused checkbox clear of the header when moving back', async () => {
  const screen = await render(
    <Table
      label="Accounts"
      columns={columns}
      data={accounts}
      rowKey={rowKey}
      maxHeight={120}
      selectedKeys={[]}
      onSelectionChange={() => {}}
    />,
  );
  const header = screen
    .getByRole('columnheader', { name: 'Account' })
    .element();
  const [, first, , , last] = screen.getByRole('checkbox').elements();

  (last as HTMLElement).focus();
  for (let index = 0; index < 3; index++) {
    await userEvent.tab({ shift: true });
    await expect
      .poll(() => document.activeElement!.getBoundingClientRect().top)
      .toBeGreaterThanOrEqual(header.getBoundingClientRect().bottom);
  }
  expect(document.activeElement).toBe(first);
});

test('says so when there are no rows', async () => {
  const screen = await render(
    <Table
      label="Accounts"
      columns={columns}
      data={[]}
      rowKey={rowKey}
      empty="No accounts yet"
    />,
  );

  await expect.element(screen.getByText('No accounts yet')).toBeVisible();
});

test('matches the row heights in the design', async () => {
  const oneLine = columns.slice(1);
  const height = async (
    tableColumns: TableColumn<Account>[],
    density: 'default' | 'compact',
  ) => {
    const { container, unmount } = await render(
      <Table
        label="Accounts"
        columns={tableColumns}
        data={accounts}
        rowKey={rowKey}
        density={density}
      />,
    );
    const { height } = container
      .querySelector('tbody tr')!
      .getBoundingClientRect();
    await unmount();
    return height;
  };

  expect(await height(oneLine, 'compact')).toBe(37);
  expect(await height(oneLine, 'default')).toBe(43);
  expect(await height(columns, 'default')).toBe(51);
});

test('can be scrolled sideways with the keyboard when it is too wide', async () => {
  const plain: TableColumn<Account>[] = [
    { key: 'name', title: 'Account' },
    { key: 'owner', title: 'Owner' },
    { key: 'seats', title: 'Seats' },
  ];
  const table = (width: number) => (
    <div style={{ width }}>
      <Table label="Accounts" columns={plain} data={accounts} rowKey={rowKey} />
    </div>
  );
  const screen = await render(table(240));
  const scroller = screen.getByRole('group', { name: 'Accounts' });
  await expect.element(scroller).toBeVisible();
  await expectAccessible(screen.container);

  await userEvent.tab();
  await expect.element(scroller).toHaveFocus();
  await userEvent.keyboard('{ArrowRight}');
  await expect.poll(() => scroller.element().scrollLeft).toBeGreaterThan(0);

  // With room for every column there is nothing to scroll or focus.
  await screen.rerender(table(600));
  await expect.element(scroller).not.toBeInTheDocument();
});

test('leaves room for a column without a width', async () => {
  const screen = await render(
    <div style={{ width: 300 }}>
      <Table
        label="Accounts"
        columns={[
          { key: 'name', title: 'Account', width: 200 },
          { key: 'owner', title: 'Owner', width: 160 },
          { key: 'seats', title: 'Seats' },
        ]}
        data={accounts}
        rowKey={rowKey}
      />
    </div>,
  );

  const header = screen.getByRole('columnheader', { name: 'Seats' }).element();
  expect(header.getBoundingClientRect().width).toBeGreaterThanOrEqual(119);
});

test('greys out the header checkbox when there are no rows', async () => {
  const screen = await render(
    <Table
      label="Accounts"
      columns={columns}
      data={[]}
      rowKey={rowKey}
      selectedKeys={[]}
    />,
  );
  const all = screen.getByRole('checkbox');

  await expect.element(all).toBeDisabled();
  expect(getComputedStyle(all.element()).cursor).toBe('not-allowed');
});

test('sorts across pages and goes back to the first one', async () => {
  const screen = await render(
    <Table
      label="Accounts"
      columns={columns}
      data={accounts}
      rowKey={rowKey}
      pageSize={2}
    />,
  );
  const table = screen.getByRole('table');

  await screen.getByRole('button', { name: 'Next' }).click();
  await expect.element(table).toMatchTextContent('Vantage Municipal');
  await expect.element(screen.getByText('Showing 3–4 of 4')).toBeVisible();

  await screen.getByRole('button', { name: 'Seats' }).click();
  await expect.element(screen.getByText('Showing 1–2 of 4')).toBeVisible();
  await expect.element(table).toMatchTextContent(/Corbel Retail.*Halliwell/);
  await expect.element(table).not.toMatchTextContent('Ardent Health');
  await expectAccessible(screen.container);
});

test('shows the last page when the page it was on is gone', async () => {
  const table = (data: Account[]) => (
    <Table
      label="Accounts"
      columns={columns}
      data={data}
      rowKey={rowKey}
      pageSize={2}
    />
  );
  const screen = await render(table(accounts));
  await screen.getByRole('button', { name: 'Next' }).click();

  await screen.rerender(table(accounts.slice(0, 1)));
  await expect.element(screen.getByText('Showing 1–1 of 1')).toBeVisible();
  await expect
    .element(screen.getByRole('table'))
    .toMatchTextContent('Halliwell Freight');
});

test('selects the rows of one page and keeps those of the others', async () => {
  const onSelectionChange = vi.fn();
  const screen = await render(
    <Table
      label="Accounts"
      columns={columns}
      data={accounts}
      rowKey={rowKey}
      pageSize={2}
      selectedKeys={['ACC-4']}
      onSelectionChange={onSelectionChange}
    />,
  );

  await screen.getByRole('checkbox', { name: 'Select all rows' }).click();
  expect(onSelectionChange).toHaveBeenCalledWith(['ACC-4', 'ACC-1', 'ACC-2']);
});

test('loads without moving anything', async () => {
  // Wide enough for every value to fit on one line.
  await page.viewport(800, 600);
  const table = (loading: boolean) => (
    <Table
      label="Accounts"
      columns={columns}
      data={loading ? [] : accounts}
      rowKey={rowKey}
      pageSize={4}
      loading={loading}
      selectedKeys={[]}
    />
  );
  const screen = await render(table(true));
  const height = screen.container.clientHeight;

  await expect
    .element(screen.getByRole('status'))
    .toMatchTextContent('Loading Accounts');
  await expect.element(screen.getByText('No records')).not.toBeInTheDocument();
  await expectAccessible(screen.container);

  await screen.rerender(table(false));
  await expect.element(screen.getByText('Halliwell Freight')).toBeVisible();
  expect(screen.container.clientHeight).toBe(height);
  await expect
    .element(screen.getByRole('status'))
    .not.toMatchTextContent('Loading');
});

test('keeps the empty message in view in a narrow space', async () => {
  const screen = await render(
    <div style={{ width: 300 }}>
      <Table
        label="Accounts"
        columns={columns.map((column) => ({ ...column, width: 300 }))}
        data={[]}
        rowKey={rowKey}
        empty={<button>Add account</button>}
      />
    </div>,
  );
  const { left, right } = screen
    .getByRole('button', { name: 'Add account' })
    .element()
    .getBoundingClientRect();
  const frame = screen.container.firstElementChild!.getBoundingClientRect();

  expect((left + right) / 2).toBeCloseTo((frame.left + frame.right) / 2, 0);
});

test('does not make the page scroll while it loads', async () => {
  const screen = await render(
    <div data-testid="box" style={{ height: 100, overflow: 'auto' }}>
      <div style={{ height: 3000 }} />
      <Table
        label="Accounts"
        columns={columns}
        data={accounts}
        rowKey={rowKey}
        loading
      />
    </div>,
  );

  await expect.element(screen.getByTestId('box')).toBeVisible();
  expect(document.documentElement.scrollHeight).toBeLessThan(3000);
});

test('keeps its width in a parent that is as wide as its content', async () => {
  const screen = await render(
    <div style={{ display: 'flex', width: 900 }}>
      <div>
        <Table
          label="Accounts"
          columns={columns}
          data={accounts}
          rowKey={rowKey}
        />
      </div>
    </div>,
  );

  const table = screen.getByRole('table').element();
  expect(table.getBoundingClientRect().width).toBe(898);
});

test('offers actions for the selected rows', async () => {
  const onSuspend = vi.fn();
  function TableWithActions() {
    const [selected, setSelected] = useState<string[]>([]);
    return (
      <Table
        label="Accounts"
        columns={columns}
        data={accounts}
        rowKey={rowKey}
        selectedKeys={selected}
        onSelectionChange={setSelected}
        selectionActions={
          <Button variant="text" onClick={() => onSuspend(selected)}>
            Suspend
          </Button>
        }
      />
    );
  }
  const screen = await render(<TableWithActions />);
  const suspend = screen.getByRole('button', { name: 'Suspend' });

  await expect.element(screen.getByText('0 selected')).toBeVisible();
  await expect.element(suspend).toBeDisabled();

  await userEvent.click(
    screen.getByRole('checkbox', { name: 'Select row Ardent Health' }),
  );
  await expect.element(screen.getByText('1 selected')).toBeVisible();
  await userEvent.click(suspend);
  expect(onSuspend).toHaveBeenCalledWith(['ACC-2']);
  await expectAccessible(screen.container);
});

test('opens a record from its value', async () => {
  const onOpen = vi.fn();
  const screen = await render(
    <Table
      label="Accounts"
      columns={[
        { key: 'name', title: 'Account', onClick: onOpen },
        {
          key: 'actions',
          title: 'Actions',
          hideTitle: true,
          render: () => <Button>Archive</Button>,
        },
      ]}
      data={accounts}
      rowKey={rowKey}
    />,
  );

  await userEvent.click(screen.getByRole('button', { name: 'Ardent Health' }));
  expect(onOpen).toHaveBeenCalledWith(accounts[1]);
  await expect
    .element(screen.getByRole('columnheader', { name: 'Actions' }))
    .toBeInTheDocument();
  await expectAccessible(screen.container);
});

test('shows a dash when render returns false', async () => {
  const screen = await render(
    <Table
      label="Accounts"
      columns={[
        { key: 'name', title: 'Account' },
        {
          key: 'large',
          title: 'Large',
          render: ({ seats }) => seats > 1000 && 'Yes',
        },
      ]}
      data={accounts.slice(0, 2)}
      rowKey={rowKey}
    />,
  );

  await expect
    .element(screen.getByRole('row', { name: 'Halliwell Freight —' }))
    .toBeVisible();
  await expect
    .element(screen.getByRole('row', { name: 'Ardent Health Yes' }))
    .toBeVisible();
});

test('links a value to its record, for the rows that have an address', async () => {
  const onNavigate = vi.fn();
  const screen = await render(
    <Table
      label="Accounts"
      columns={[
        {
          key: 'name',
          title: 'Account',
          href: ({ id, owner }) => (owner ? `#${id}` : undefined),
        },
      ]}
      data={accounts.slice(0, 2)}
      rowKey={rowKey}
      onNavigate={onNavigate}
    />,
  );
  const link = screen.getByRole('link');
  await expect.element(link).toHaveAccessibleName('Halliwell Freight');
  await expect.element(link).toHaveAttribute('href', '#ACC-1');
  await expect.element(screen.getByText('Ardent Health')).toBeVisible();
  await expectAccessible(screen.container);

  await link.click();
  expect(onNavigate).toHaveBeenCalledExactlyOnceWith('#ACC-1');
});

test('has links that can be clicked over 28px, but not on the second line', async () => {
  const screen = await render(
    <Table
      label="Accounts"
      columns={[
        { key: 'name', title: 'Account', href: ({ id }) => `/${id}` },
        {
          key: 'owner',
          title: 'Owner',
          href: ({ id }) => `/${id}/owner`,
          detail: ({ id }) => id,
        },
      ]}
      data={accounts.slice(0, 1)}
      rowKey={rowKey}
    />,
  );
  const [name, owner] = screen.getByRole('link').elements();
  /** How far above and below its text a link can be clicked. */
  const reach = (link: Element) => {
    const { left, top, bottom } = link.getBoundingClientRect();
    const count = (from: number, step: number) => {
      let y = from;
      while (document.elementFromPoint(left + 5, y) === link) y += step;
      return Math.abs(y - from);
    };
    return [count(top + 1, -1), count(bottom - 1, 1)];
  };

  for (const distance of reach(name!)) {
    expect(distance).toBeGreaterThanOrEqual(6);
  }
  const [above, below] = reach(owner!);
  expect(above).toBeGreaterThanOrEqual(10);
  expect(below).toBeLessThanOrEqual(3);
  expect(name!.getBoundingClientRect().height).toBe(16);
});

test('scrolls rather than squeezing a column beside shares of the width', async () => {
  const mixed: TableColumn<Account>[] = [
    { key: 'name', title: 'Account', width: '40%' },
    { key: 'owner', title: 'Owner' },
    { key: 'seats', title: 'Seats', width: 200 },
  ];
  const screen = await render(
    <div style={{ width: 400 }}>
      <Table label="Accounts" columns={mixed} data={accounts} rowKey={rowKey} />
    </div>,
  );
  const owner = screen.getByRole('columnheader', { name: 'Owner' }).element();
  expect(Math.round(owner.getBoundingClientRect().width)).toBe(120);
});

test('keeps the focus nearby when an action clears the selection', async () => {
  function Assign() {
    const [selected, setSelected] = useState(['ACC-1']);
    return (
      <Table
        label="Accounts"
        columns={columns}
        data={accounts}
        rowKey={rowKey}
        selectedKeys={selected}
        onSelectionChange={setSelected}
        selectionActions={
          <Button onClick={() => setSelected([])}>Assign</Button>
        }
      />
    );
  }
  const screen = await render(<Assign />);
  await screen.getByRole('button', { name: 'Assign' }).click();
  await expect
    .element(screen.getByRole('checkbox', { name: 'Select all rows' }))
    .toHaveFocus();

  // Clearing the selection by hand moves nothing.
  const row = screen.getByRole('checkbox', { name: /Halliwell|ACC-1/ });
  await row.click();
  await row.click();
  await expect.element(row).not.toBeChecked();
  await expect.element(row).toHaveFocus();
});

/** A server's answer to a request for one page of two accounts. */
interface PageOfAccounts {
  data: Account[];
  total?: number;
  loading?: boolean;
}

const serverColumns: TableColumn<Account>[] = [
  { key: 'name', title: 'Account' },
  { key: 'seats', title: 'Seats', sortable: true },
];

test('shows a page from a server as it is, and reports what was asked for', async () => {
  const onPageChange = vi.fn();
  const onSortChange = vi.fn();
  const table = (answer: PageOfAccounts, page: number) => (
    <Table
      label="Accounts"
      columns={serverColumns}
      rowKey={rowKey}
      pageSize={2}
      page={page}
      onPageChange={onPageChange}
      onSortChange={onSortChange}
      {...answer}
    />
  );
  const screen = await render(
    table({ data: accounts.slice(2, 4), total: 5 }, 2),
  );
  await expect.element(screen.getByText('Showing 3–4 of 5')).toBeVisible();
  await expect.element(screen.getByText('Corbel Retail')).toBeVisible();

  const next = screen.getByRole('button', { name: 'Next' });
  await next.click();
  expect(onPageChange).toHaveBeenLastCalledWith(3);

  // The last page has one row, and the total isn't known while it loads.
  await screen.rerender(table({ data: [], loading: true }, 3));
  await expect.element(screen.getByText('Showing 5–5 of 5')).toBeVisible();
  await expect.element(next).toHaveFocus();
  expect(screen.container.querySelectorAll('tbody tr')).toHaveLength(1);

  await screen.getByRole('button', { name: 'Seats' }).click();
  expect(onSortChange).toHaveBeenCalledExactlyOnceWith({
    key: 'seats',
    direction: 'ascending',
  });
  expect(onPageChange).toHaveBeenLastCalledWith(1);

  // The rows are out of order on purpose. The table leaves them so.
  await screen.rerender(table({ data: accounts.slice(1, 3), total: 5 }, 1));
  await expect
    .element(screen.getByRole('table'))
    .toMatchTextContent(/Ardent Health.*Corbel Retail/);
  await expectAccessible(screen.container);
});

test('does not show the selection of one page while the next one loads', async () => {
  const table = (loading: boolean, page: number) => (
    <Table
      label="Accounts"
      columns={serverColumns}
      data={accounts.slice(0, 2)}
      total={4}
      rowKey={rowKey}
      pageSize={2}
      page={page}
      loading={loading}
      selectedKeys={['ACC-1', 'ACC-2']}
    />
  );
  const screen = await render(table(false, 1));
  const all = screen.getByRole('checkbox', { name: 'Select all rows' });
  await expect.element(all).toBeChecked();

  await screen.rerender(table(true, 2));
  await expect.element(all).not.toBeChecked();
  await expect.element(all).toBeDisabled();
});

test('keeps the pages when a page from a server fails', async () => {
  const table = (answer: PageOfAccounts) => (
    <Table
      label="Accounts"
      columns={serverColumns}
      rowKey={rowKey}
      pageSize={2}
      page={2}
      empty="Couldn’t load this page"
      {...answer}
    />
  );
  const screen = await render(table({ data: accounts.slice(2), total: 4 }));

  await screen.rerender(table({ data: [] }));
  await expect
    .element(screen.getByText('Couldn’t load this page'))
    .toBeVisible();
  await expect.element(screen.getByText('Showing 3–4 of 4')).toBeVisible();
});

test('asks for the last page when the one from a server is gone', async () => {
  const onPageChange = vi.fn();
  const table = (answer: PageOfAccounts, page: number) => (
    <Table
      label="Accounts"
      columns={serverColumns}
      rowKey={rowKey}
      pageSize={2}
      page={page}
      onPageChange={onPageChange}
      {...answer}
    />
  );
  // While it loads, the page may still turn out to exist.
  const screen = await render(table({ data: [], total: 2, loading: true }, 3));
  expect(onPageChange).not.toHaveBeenCalled();

  await screen.rerender(table({ data: [], total: 4 }, 3));
  expect(onPageChange).toHaveBeenCalledExactlyOnceWith(2);
  await expect.element(screen.getByText('No records')).not.toBeInTheDocument();
  expect(screen.container.querySelectorAll('tbody tr')).toHaveLength(2);

  await screen.rerender(table({ data: accounts.slice(2), total: 4 }, 2));
  await expect.element(screen.getByText('Vantage Municipal')).toBeVisible();
  expect(onPageChange).toHaveBeenCalledOnce();
});

test('leaves a page that is gone when it keeps track of the page itself', async () => {
  const onPageChange = vi.fn();
  const table = (data: Account[], total: number) => (
    <Table
      label="Accounts"
      columns={serverColumns}
      data={data}
      total={total}
      rowKey={rowKey}
      pageSize={2}
      onPageChange={onPageChange}
    />
  );
  const screen = await render(table(accounts.slice(0, 2), 4));
  await screen.getByRole('button', { name: 'Next' }).click();

  await screen.rerender(table([], 2));
  expect(onPageChange).toHaveBeenLastCalledWith(1);
  await screen.rerender(table(accounts.slice(0, 2), 2));
  await expect.element(screen.getByText('Halliwell Freight')).toBeVisible();
});

test('shows the order that the app sets', async () => {
  const table = (direction: 'ascending' | 'descending') => (
    <Table
      label="Accounts"
      columns={columns}
      data={accounts}
      rowKey={rowKey}
      sort={{ key: 'seats', direction }}
    />
  );
  const screen = await render(table('descending'));
  const cells = screen.getByRole('table');
  await expect.element(cells).toMatchTextContent(/Ardent.*Vantage.*Corbel/);

  // It stays until the app changes it.
  await screen.getByRole('button', { name: 'Seats' }).click();
  await expect.element(cells).toMatchTextContent(/Ardent.*Vantage.*Corbel/);

  await screen.rerender(table('ascending'));
  await expect.element(cells).toMatchTextContent(/Corbel.*Vantage.*Ardent/);
});

test('names the checkbox of a row after its first column', async () => {
  const screen = await render(<SelectableTable />);

  await expect
    .element(
      screen.getByRole('checkbox', {
        name: 'Select row Halliwell Freight',
        exact: true,
      }),
    )
    .toBeVisible();
});

test('leaves an empty value blank in a column without a title', async () => {
  const screen = await render(
    <Table
      label="Accounts"
      columns={[
        { key: 'name', title: 'Account' },
        {
          key: 'actions',
          title: 'Actions',
          hideTitle: true,
          render: () => false,
        },
      ]}
      data={accounts.slice(0, 1)}
      rowKey={rowKey}
    />,
  );

  await expect
    .element(screen.getByRole('row', { name: /Halliwell/ }))
    .toHaveTextContent('Halliwell Freight');
});

test('shows a second line of words in the font for words', async () => {
  const table = (detailMono?: boolean) => (
    <Table
      label="Accounts"
      columns={[
        {
          key: 'name',
          title: 'Account',
          detail: () => 'Second line',
          detailMono,
        },
      ]}
      data={accounts.slice(0, 1)}
      rowKey={rowKey}
    />
  );
  const screen = await render(table());
  const fontOf = () =>
    getComputedStyle(screen.getByText('Second line').element()).fontFamily;
  expect(fontOf()).toContain('Mono');

  await screen.rerender(table(false));
  expect(fontOf()).not.toContain('Mono');
});

test('loads as many rows as the app expects', async () => {
  // Wide enough for every value to fit on one line.
  await page.viewport(800, 600);
  const table = (loading: boolean) => (
    <Table
      label="Accounts"
      columns={columns}
      data={loading ? [] : accounts}
      rowKey={rowKey}
      loading={loading}
      loadingRows={accounts.length}
    />
  );
  const screen = await render(table(true));
  const height = screen.container.clientHeight;

  await screen.rerender(table(false));
  await expect.element(screen.getByText('Halliwell Freight')).toBeVisible();
  expect(screen.container.clientHeight).toBe(height);
});

test('fits on paper, with all of its rows and values', async () => {
  const screen = await render(
    <div style={{ width: 480 }}>
      <Table
        label="Accounts"
        columns={[
          { key: 'id', title: 'ID', width: 120 },
          {
            key: 'name',
            title: 'Account',
            width: 240,
            href: () => '#account',
            render: () =>
              'Halliwell Freight and Cold Storage of the Northern Region',
          },
          { key: 'owner', title: 'Owner', width: 240 },
        ]}
        data={accounts}
        rowKey={(account) => account.id}
        maxHeight={80}
      />
    </div>,
  );
  const table = screen.getByRole('table').element();
  const scroller = table.parentElement!;
  expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth);

  await showAsPrinted();

  expect(table.getBoundingClientRect().width).toBeLessThanOrEqual(480);
  expect(scroller.clientHeight).toBeGreaterThanOrEqual(table.clientHeight);
  // Wraps in its cell, where it is cut off on the screen.
  for (const link of table.querySelectorAll('a')) {
    const cell = link.closest('td')!;
    expect(link.clientHeight).toBeGreaterThan(20);
    expect(link.scrollWidth).toBeLessThanOrEqual(cell.clientWidth);
  }
});
