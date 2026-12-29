/** The filters of a list, by the name of the field. */
export type Filters = Record<string, string>;

/** Filters that are saved under a name, for everyone in the workspace. */
export interface SavedView {
  id: string;
  list: ListId;
  name: string;
  filters: Filters;
}

/** The lists that can have saved views. */
export type ListId = 'accounts' | 'tickets';

export type NewSavedView = Omit<SavedView, 'id'>;

export const haveSameFilters = (a: Filters, b: Filters) =>
  Object.keys(a).every((name) => a[name] === b[name]);
