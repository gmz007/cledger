export interface Account {
  id: string;
  name: string;
  owner: string | null;
  plan: string;
  seats: number;
}

export const accounts: Account[] = [
  {
    id: 'ACC-4471',
    name: 'Halliwell Freight',
    owner: 'A. Whitfield',
    plan: 'Enterprise',
    seats: 312,
  },
  {
    id: 'ACC-4302',
    name: 'Ardent Health Systems',
    owner: 'J. Okafor',
    plan: 'Enterprise',
    seats: 1840,
  },
  {
    id: 'ACC-4518',
    name: 'Corbel Retail Group',
    owner: null,
    plan: 'Growth',
    seats: 96,
  },
  {
    id: 'ACC-4120',
    name: 'Brightwater Utilities and Water Authority',
    owner: 'R. Sandoval',
    plan: 'Standard',
    seats: 540,
  },
];
