import type { ComponentType } from 'react';
import { FieldPage } from './pages/field/FieldPage';
import { FieldRowsPage } from './pages/field-rows/FieldRowsPage';
import { InputPage } from './pages/input/InputPage';
import { SelectPage } from './pages/select/SelectPage';
import { ComboboxPage } from './pages/combobox/ComboboxPage';
import { DatePickerPage } from './pages/date-picker/DatePickerPage';
import { ModalPage } from './pages/modal/ModalPage';
import { TablePage } from './pages/table/TablePage';
import { ButtonPage } from './pages/button/ButtonPage';
import { TextareaPage } from './pages/textarea/TextareaPage';
import { RadioGroupPage } from './pages/radio-group/RadioGroupPage';
import { CheckboxPage } from './pages/checkbox/CheckboxPage';
import { SwitchPage } from './pages/switch/SwitchPage';
import { FileUploadPage } from './pages/file-upload/FileUploadPage';
import { SaveBarPage } from './pages/save-bar/SaveBarPage';
import { DropdownMenuPage } from './pages/dropdown-menu/DropdownMenuPage';
import { ConfirmDialogPage } from './pages/confirm-dialog/ConfirmDialogPage';
import { DescriptionListPage } from './pages/description-list/DescriptionListPage';
import { DrawerPage } from './pages/drawer/DrawerPage';
import { ToastPage } from './pages/toast/ToastPage';
import { TooltipPage } from './pages/tooltip/TooltipPage';
import { TimelinePage } from './pages/timeline/TimelinePage';
import { PaginationPage } from './pages/pagination/PaginationPage';
import { BadgePage } from './pages/badge/BadgePage';
import { StatTilesPage } from './pages/stat-tiles/StatTilesPage';
import { ProgressBarPage } from './pages/progress-bar/ProgressBarPage';
import { BannerPage } from './pages/banner/BannerPage';
import { EmptyStatePage } from './pages/empty-state/EmptyStatePage';
import { ErrorStatePage } from './pages/error-state/ErrorStatePage';
import { SkeletonPage } from './pages/skeleton/SkeletonPage';
import { StepsPage } from './pages/steps/StepsPage';
import { AppShellPage } from './pages/app-shell/AppShellPage';
import { PanelPage } from './pages/panel/PanelPage';
import { TabsPage } from './pages/tabs/TabsPage';
import { CollapsiblePage } from './pages/collapsible/CollapsiblePage';
import { SubNavPage } from './pages/sub-nav/SubNavPage';
import { BreadcrumbPage } from './pages/breadcrumb/BreadcrumbPage';

export interface CatalogEntry {
  name: string;
  summary: string;
  page: { path: string; component: ComponentType };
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
        name: 'Combobox',
        summary: 'Finds one option in a long list as you type.',
        page: { path: '/components/combobox', component: ComboboxPage },
      },
      {
        name: 'Date picker',
        summary: 'Picks a day or a range of days.',
        page: { path: '/components/date-picker', component: DatePickerPage },
      },
      {
        name: 'Radio group',
        summary: 'Picks one of a few options that stay in view.',
        page: { path: '/components/radio-group', component: RadioGroupPage },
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
      {
        name: 'Field rows',
        summary: 'A short list that people build inside a form.',
        page: { path: '/components/field-rows', component: FieldRowsPage },
      },
      {
        name: 'File upload',
        summary: 'Attaches files, by choosing or dropping them.',
        page: { path: '/components/file-upload', component: FileUploadPage },
      },
      {
        name: 'Save bar',
        summary: 'Keeps saving in view while there are changes.',
        page: { path: '/components/save-bar', component: SaveBarPage },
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
      {
        name: 'Pagination',
        summary: 'Moves through a long list.',
        page: { path: '/components/pagination', component: PaginationPage },
      },
      {
        name: 'Description list',
        summary: 'The names and values of a record.',
        page: {
          path: '/components/description-list',
          component: DescriptionListPage,
        },
      },
      {
        name: 'Timeline',
        summary: 'What happened to a record, in order.',
        page: { path: '/components/timeline', component: TimelinePage },
      },
      {
        name: 'Badge',
        summary: 'Shows the status of a record.',
        page: { path: '/components/badge', component: BadgePage },
      },
      {
        name: 'Stat tiles',
        summary: 'A row of headline numbers.',
        page: { path: '/components/stat-tiles', component: StatTilesPage },
      },
      {
        name: 'Progress bar',
        summary: 'How much of a quota is used.',
        page: { path: '/components/progress-bar', component: ProgressBarPage },
      },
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
      {
        name: 'Banner',
        summary: 'States a problem with the whole page.',
        page: { path: '/components/banner', component: BannerPage },
      },
      {
        name: 'Empty state',
        summary: 'Says what belongs in an empty list.',
        page: { path: '/components/empty-state', component: EmptyStatePage },
      },
      {
        name: 'Error state',
        summary: 'Says what failed, with a trace ID.',
        page: { path: '/components/error-state', component: ErrorStatePage },
      },
      {
        name: 'Skeleton',
        summary: 'Holds the layout while data loads.',
        page: { path: '/components/skeleton', component: SkeletonPage },
      },
    ],
  },
  {
    name: 'Layout',
    entries: [
      {
        name: 'App shell',
        summary: 'Sidebar, top bar and page header.',
        page: { path: '/components/app-shell', component: AppShellPage },
      },
      {
        name: 'Panel',
        summary: 'Groups related content in a box.',
        page: { path: '/components/panel', component: PanelPage },
      },
      {
        name: 'Tabs',
        summary: 'Switches between views of one record.',
        page: { path: '/components/tabs', component: TabsPage },
      },
      {
        name: 'Collapsible',
        summary: 'Hides detail until someone asks for it.',
        page: { path: '/components/collapsible', component: CollapsiblePage },
      },
      {
        name: 'Sub-nav',
        summary: 'A vertical menu for the sections of a page.',
        page: { path: '/components/sub-nav', component: SubNavPage },
      },
      {
        name: 'Steps',
        summary: 'How far someone is in a form, or a record in its process.',
        page: { path: '/components/steps', component: StepsPage },
      },
      {
        name: 'Breadcrumb',
        summary: 'Shows where the page sits.',
        page: { path: '/components/breadcrumb', component: BreadcrumbPage },
      },
    ],
  },
];
