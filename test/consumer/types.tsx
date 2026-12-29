// Checks the published types. Each @ts-expect-error fails the check if
// TypeScript stops catching the mistake below it.
import { createRef } from 'react';
import { Button, Combobox, RadioGroup, Select, Table } from 'cledger';

interface Account {
  id: string;
  seats: number | null;
  created: Date;
  active: boolean;
}

const accounts: Account[] = [];
const rowKey = (account: Account) => account.id;

export const variants = (
  <>
    <Button variant="primary" />
    {/* @ts-expect-error There is no such variant. */}
    <Button variant="nope" />
  </>
);

export const columns = (
  <>
    <Table
      label="Accounts"
      data={accounts}
      rowKey={rowKey}
      columns={[
        { key: 'id', title: 'ID' },
        { key: 'seats', title: 'Seats' },
        {
          key: 'created',
          title: 'Created',
          render: (account) => account.created.toISOString(),
        },
        { key: 'actions', title: 'Actions', render: () => 'Edit' },
      ]}
    />
    <Table
      label="Accounts"
      data={accounts}
      rowKey={rowKey}
      // @ts-expect-error A date can't be shown without render.
      columns={[{ key: 'created', title: 'Created' }]}
    />
    <Table
      label="Accounts"
      data={accounts}
      rowKey={rowKey}
      // @ts-expect-error Neither can true or false.
      columns={[{ key: 'active', title: 'Active' }]}
    />
  </>
);

const plans = [
  { value: 'standard', label: 'Standard' },
  { value: 'growth', label: 'Growth' },
] as const;

export const select = (
  <Select
    ref={createRef<HTMLButtonElement>()}
    options={plans}
    onChange={(plan: 'standard' | 'growth') => plan}
  />
);

export const combobox = (
  <Combobox
    ref={createRef<HTMLInputElement>()}
    options={plans}
    onChange={(plan: 'standard' | 'growth' | null) => plan}
  />
);

export const radioGroup = (
  <RadioGroup
    ref={createRef<HTMLDivElement>()}
    options={plans}
    onChange={(plan: 'standard' | 'growth') => plan}
  />
);
