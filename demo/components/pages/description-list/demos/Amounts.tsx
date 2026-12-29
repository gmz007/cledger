import { DescriptionList } from 'cledger';

export function Amounts() {
  return (
    <DescriptionList
      layout="rows"
      items={[
        { label: 'Seats on Growth', value: '640', mono: true },
        { label: 'Price per seat and month', value: '× $24', mono: true },
        { label: 'Months', value: '× 3', mono: true },
        { label: 'Total', value: '$46,080', mono: true, total: true },
      ]}
    />
  );
}
