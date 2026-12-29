import { Table } from 'cledger';

const controls = [
  { name: 'Input', path: '/components/input', use: 'A single line of text' },
  {
    name: 'Textarea',
    path: '/components/textarea',
    use: 'Several lines of text',
  },
  { name: 'Select', path: '/components/select', use: 'One option from a list' },
];

export function Links() {
  return (
    <Table
      label="Form controls"
      columns={[
        {
          key: 'name',
          title: 'Component',
          width: '32%',
          href: (control) => `#${control.path}`,
        },
        { key: 'use', title: 'Holds' },
      ]}
      data={controls}
      rowKey={(control) => control.name}
    />
  );
}
