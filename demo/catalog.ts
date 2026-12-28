import type { ComponentType } from 'react';
import { FieldPage } from './pages/field/FieldPage';
import { InputPage } from './pages/input/InputPage';
import { SelectPage } from './pages/select/SelectPage';
import { ModalPage } from './pages/modal/ModalPage';
import { TablePage } from './pages/table/TablePage';
import { ButtonPage } from './pages/button/ButtonPage';
import { TextareaPage } from './pages/textarea/TextareaPage';
import { CheckboxPage } from './pages/checkbox/CheckboxPage';
import { SwitchPage } from './pages/switch/SwitchPage';
import { DropdownMenuPage } from './pages/dropdown-menu/DropdownMenuPage';
import { ConfirmDialogPage } from './pages/confirm-dialog/ConfirmDialogPage';
import { DrawerPage } from './pages/drawer/DrawerPage';
import { ToastPage } from './pages/toast/ToastPage';
import { TooltipPage } from './pages/tooltip/TooltipPage';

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
      {
        name: 'Dropdown menu',
        summary: 'A list of actions behind a button.',
        page: {
          path: '/components/dropdown-menu',
          component: DropdownMenuPage,
        },
      },
    ],
  },
  {
    name: 'Forms',
    entries: [
      {
        name: 'Field',
        summary: 'Label, help text and error for a control.',
        page: { path: '/components/field', component: FieldPage },
      },
      {
        name: 'Input',
        summary: 'A single line of text.',
        page: { path: '/components/input', component: InputPage },
      },
      {
        name: 'Textarea',
        summary: 'Several lines of text.',
        page: { path: '/components/textarea', component: TextareaPage },
      },
      {
        name: 'Select',
        summary: 'Picks one option from a list.',
        page: { path: '/components/select', component: SelectPage },
      },
      {
        name: 'Checkbox',
        summary: 'Turns an option on, or selects several.',
        page: { path: '/components/checkbox', component: CheckboxPage },
      },
      {
        name: 'Switch',
        summary: 'Turns a setting on or off.',
        page: { path: '/components/switch', component: SwitchPage },
      },
    ],
  },
  {
    name: 'Data',
    entries: [
      {
        name: 'Table',
        summary: 'Dense rows with sorting and selection.',
        page: { path: '/components/table', component: TablePage },
      },
      { name: 'Pagination', summary: 'Moves through a long list.' },
      { name: 'Badge', summary: 'Shows the status of a record.' },
      { name: 'Stat tile', summary: 'One headline number with its change.' },
      { name: 'Progress bar', summary: 'How much of a quota is used.' },
    ],
  },
  {
    name: 'Overlays',
    entries: [
      {
        name: 'Modal',
        summary: 'A focused task above the page.',
        page: { path: '/components/modal', component: ModalPage },
      },
      {
        name: 'Confirm dialog',
        summary: 'Guards a destructive action.',
        page: {
          path: '/components/confirm-dialog',
          component: ConfirmDialogPage,
        },
      },
      {
        name: 'Drawer',
        summary: 'Record detail beside the list.',
        page: { path: '/components/drawer', component: DrawerPage },
      },
      {
        name: 'Toast',
        summary: 'Reports the result of an action.',
        page: { path: '/components/toast', component: ToastPage },
      },
      {
        name: 'Tooltip',
        summary: 'Explains a control on hover or focus.',
        page: { path: '/components/tooltip', component: TooltipPage },
      },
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
