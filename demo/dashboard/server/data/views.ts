import type { SavedView } from '../../views/views';

export const initialViews: SavedView[] = [
  {
    id: 'renewals-due',
    list: 'accounts',
    name: 'Renewals due',
    filters: { query: '', status: 'Renewal due', owner: 'all', region: 'all' },
  },
  {
    id: 'american-accounts',
    list: 'accounts',
    name: 'Active in the Americas',
    filters: {
      query: '',
      status: 'Active',
      owner: 'all',
      region: 'Americas',
    },
  },
  {
    id: 'unassigned-tickets',
    list: 'tickets',
    name: 'Nobody’s tickets',
    filters: {
      query: '',
      priority: 'all',
      assignee: 'nobody',
      status: 'Open',
    },
  },
  {
    id: 'urgent-tickets',
    list: 'tickets',
    name: 'Urgent',
    filters: { query: '', priority: 'Urgent', assignee: 'all', status: 'Open' },
  },
];
