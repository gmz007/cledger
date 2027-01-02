import {
  Button,
  Checkbox,
  Pagination,
  RadioGroup,
  Switch,
  type PaginationProps,
} from 'cledger';
import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';

const pagination: PaginationProps = {
  page: 1,
  pageSize: 10,
  total: 10,
  onPageChange: () => {},
};

test('has a solid ring around a focused control that is already blue', async () => {
  await render(
    <>
      <Button variant="primary">Save</Button>
      <Checkbox defaultChecked>Agree</Checkbox>
      <Checkbox indeterminate>All</Checkbox>
      <RadioGroup
        aria-label="Plan"
        defaultValue="growth"
        options={[{ value: 'growth', label: 'Growth' }]}
      />
      <Switch aria-label="Alerts" defaultChecked />
      <Pagination {...pagination} />
    </>,
  );

  for (let index = 0; index < 6; index++) {
    await userEvent.tab();
    await expect
      .poll(() => getComputedStyle(document.activeElement!).boxShadow)
      .toBe(
        'rgb(255, 255, 255) 0px 0px 0px 1px, color(xyz-d65 0.142573 0.151232 0.323016) 0px 0px 0px 3px',
      );
  }
});
