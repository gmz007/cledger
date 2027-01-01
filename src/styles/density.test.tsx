import {
  Button,
  Checkbox,
  DatePicker,
  Input,
  RadioGroup,
  Select,
  Switch,
  Table,
  type TableColumn,
} from 'cledger';
import { beforeEach, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { expectAccessible } from '../test/accessibility';

const root = document.documentElement;
const heightOf = (element: Element) => element.getBoundingClientRect().height;
const clickHeightOf = (element: Element, area: '::before' | '::after') =>
  parseFloat(getComputedStyle(element, area).height);

beforeEach(() => {
  root.dataset.clDensity = 'compact';
  return () => {
    delete root.dataset.clDensity;
  };
});

test('lowers controls, and the options they open', async () => {
  const screen = await render(
    <>
      <Button>Save</Button>
      <Input aria-label="Name" />
      <Select
        aria-label="Plan"
        options={[{ value: 'growth', label: 'Growth' }]}
      />
      <DatePicker aria-label="Due date" />
    </>,
  );
  const save = screen.getByRole('button', { name: 'Save' }).element();
  const plan = screen.getByRole('combobox', { name: 'Plan' });

  expect(heightOf(save)).toBe(24);
  expect(getComputedStyle(save).fontSize).toBe('11.5px');
  expect(heightOf(screen.getByLabelText('Name').element().parentElement!)).toBe(
    24,
  );
  expect(heightOf(plan.element())).toBe(24);
  expect(heightOf(screen.getByLabelText('Due date').element())).toBe(24);
  await expectAccessible(screen.container);

  // The list opens at the end of the page, outside the control.
  await plan.click();
  const option = screen.getByRole('option', { name: 'Growth' });
  await expect.element(option).toBeVisible();
  expect(getComputedStyle(option.element()).fontSize).toBe('12px');
  expect(getComputedStyle(option.element()).paddingTop).toBe('6px');
});

test('keeps the click area of small marks as tall as a control', async () => {
  const screen = await render(
    <>
      <Checkbox>Send a copy</Checkbox>
      <Switch>Alerts</Switch>
      <RadioGroup
        aria-label="Period"
        options={[{ value: 'month', label: 'Monthly' }]}
      />
    </>,
  );

  const checkbox = screen.getByRole('checkbox').element();
  expect(clickHeightOf(checkbox, '::before')).toBe(24);
  expect(clickHeightOf(screen.getByRole('switch').element(), '::after')).toBe(
    24,
  );
  expect(clickHeightOf(screen.getByRole('radio').element(), '::before')).toBe(
    24,
  );
});

test('lowers the rows of a table', async () => {
  const oneLine: TableColumn<{ name: string }>[] = [
    { key: 'name', title: 'Account' },
  ];
  const twoLines = [{ ...oneLine[0]!, detail: () => 'ACC-4471' }];
  const heights = async (
    columns: TableColumn<{ name: string }>[],
    density?: 'compact',
  ) => {
    const { container, unmount } = await render(
      <Table
        label="Accounts"
        columns={columns}
        data={[{ name: 'Halliwell Freight' }]}
        rowKey={({ name }) => name}
        density={density}
      />,
    );
    const rows = [...container.querySelectorAll('tr')].map(heightOf);
    await unmount();
    return rows;
  };

  expect(await heights(oneLine)).toEqual([27, 37]);
  expect(await heights(twoLines)).toEqual([27, 45]);
  expect(await heights(oneLine, 'compact')).toEqual([27, 31]);
});
