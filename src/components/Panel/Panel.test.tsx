import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { Button, Pagination, Panel, Table } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

test('is a region named after its title', async () => {
  const screen = await render(
    <Panel title="Identity provider" extra="Last verified 12 Aug 2026">
      Okta
    </Panel>,
  );

  await expect
    .element(screen.getByRole('region', { name: 'Identity provider' }))
    .toMatchTextContent('Okta');
  await expectAccessible(screen.container);
});

test('has no heading without a title', async () => {
  const screen = await render(<Panel extra="30-day window">18,411</Panel>);

  await expect.element(screen.getByText('30-day window')).toBeVisible();
  expect(screen.container.querySelector('h2')).toBeNull();
  await expectAccessible(screen.container);
});

test('draws one line around and between flush content', async () => {
  const screen = await render(
    <Panel title="Accounts" flush>
      <Table
        label="Accounts"
        columns={[{ key: 'name', title: 'Account' }]}
        data={[{ name: 'Halliwell Freight' }]}
        rowKey={(account) => account.name}
      />
      <Pagination page={1} pageSize={1} total={3} onPageChange={() => {}} />
    </Panel>,
  );
  const panel = screen.getByRole('region').element();
  const table = screen.getByRole('table').element();
  const pagination = screen.getByRole('navigation').element();

  // Only the panel's border lies between its edge and the table.
  expect(table.getBoundingClientRect().left).toBe(
    panel.getBoundingClientRect().left + 1,
  );
  expect(getComputedStyle(pagination).borderTopWidth).toBe('1px');
});

test('has a header of the same height with and without buttons', async () => {
  const screen = await render(
    <>
      <Panel title="Activity" extra="Today">
        4 events
      </Panel>
      <Panel title="Invoices" extra={<Button>Export</Button>}>
        6 overdue
      </Panel>
      <Panel title="Members" extra={<Button variant="text">Invite</Button>}>
        12 members
      </Panel>
    </>,
  );

  const heights = screen
    .getByRole('heading')
    .elements()
    .map((title) => title.parentElement!.getBoundingClientRect().height);
  expect(heights).toEqual([43, 43, 43]);
});
