export interface Demo {
  /** The name of its folder in demo/, and so its address. */
  id: string;
  name: string;
  summary: string;
}

/** Every demo, in the order that the start page and the menu list them. */
export const demos: Demo[] = [
  {
    id: 'components',
    name: 'Components',
    summary: 'Every component, with live examples, its code and its options.',
  },
  {
    id: 'dashboard',
    name: 'Meridian dashboard',
    summary:
      'An admin app for a fictional company, with its own customers, invoices and support tickets.',
  },
];
