import { change, FieldError, load } from '../../shared/loadAndChange';
import type { ListId, NewSavedView, SavedView } from '../views/views';
import { db } from './database';

export const viewsQuery = (list: ListId) =>
  load(['views', list], () => db.views.filter((view) => view.list === list));

export const addView = change((view: NewSavedView) => {
  const isTaken = db.views.some(
    ({ list, name }) => list === view.list && name === view.name,
  );
  if (isTaken) throw new FieldError('name', 'Another view has this name.');
  db.views = [...db.views, { ...view, id: crypto.randomUUID() }];
});

export const deleteView = change(({ id }: SavedView) => {
  db.views = db.views.filter((view) => view.id !== id);
});
