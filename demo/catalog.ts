import type { ComponentType } from 'react';
import { ButtonPage } from './pages/button/ButtonPage';

export interface CatalogEntry {
  name: string;
  summary: string;
  /** Components without a page yet are listed as planned. */
  page?: { path: string; component: ComponentType };
}

export interface CatalogGroup {
  name: string;
  entries: CatalogEntry[];
}

export const catalog: CatalogGroup[] = [
  {
    name: 'Actions',
    entries: [
      {
        name: 'Button',
        summary: 'Starts an action, such as saving or deleting.',
        page: { path: '/components/button', component: ButtonPage },
      },
      { name: 'Dropdown menu', summary: 'A list of actions behind a trigger.' },
    ],
  },
  {
    name: 'Forms',
    entries: [
      { name: 'Field', summary: 'Label, help text and error for a control.' },
      { name: 'Input', summary: 'A single line of text.' },
      { name: 'Textarea', summary: 'Several lines of text.' },
      { name: 'Select', summary: 'Picks one option from a list.' },
      { name: 'Checkbox', summary: 'Turns an option on, or selects rows.' },
      { name: 'Toggle', summary: 'Switches a setting on or off.' },
    ],
  },
  {
    name: 'Data',
    entries: [
      { name: 'Table', summary: 'Dense rows with sorting and selection.' },
      { name: 'Pagination', summary: 'Moves through a long list.' },
      { name: 'Badge', summary: 'Shows the status of a record.' },
      { name: 'Stat tile', summary: 'One headline number with its change.' },
      { name: 'Progress bar', summary: 'How much of a quota is used.' },
    ],
  },
  {
    name: 'Overlays',
    entries: [
      { name: 'Modal', summary: 'A focused task above the page.' },
      { name: 'Confirm dialog', summary: 'Guards a destructive action.' },
      { name: 'Drawer', summary: 'Record detail beside the list.' },
      { name: 'Toast', summary: 'Reports the result of an action.' },
      { name: 'Tooltip', summary: 'Names a control on hover or focus.' },
    ],
  },
  {
    name: 'Feedback',
    entries: [
      { name: 'Banner', summary: 'States a problem with the whole page.' },
      { name: 'Empty state', summary: 'Says what belongs in an empty list.' },
      { name: 'Error state', summary: 'Says what failed, with a trace ID.' },
      { name: 'Skeleton', summary: 'Holds the layout while data loads.' },
    ],
  },
  {
    name: 'Layout',
    entries: [
      { name: 'App shell', summary: 'Sidebar, top bar and page header.' },
      { name: 'Panel', summary: 'Groups related content in a box.' },
      { name: 'Tabs', summary: 'Switches between views of one record.' },
      { name: 'Breadcrumb', summary: 'Shows where the page sits.' },
    ],
  },
];
