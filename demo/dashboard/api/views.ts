import {
  FieldError,
  simulateLoad,
  simulateSave,
} from '../../shared/connection';
import type { ListId, NewSavedView, SavedView } from '../views/views';
import { db } from './database';

export async function getViews(list: ListId): Promise<SavedView[]> {
  await simulateLoad();
  return db.views.filter((view) => view.list === list);
}

export async function addView(view: NewSavedView): Promise<void> {
  await simulateSave();
  const isTaken = db.views.some(
    ({ list, name }) => list === view.list && name === view.name,
  );
  if (isTaken) throw new FieldError('name', 'Another view has this name.');
  db.views = [...db.views, { ...view, id: crypto.randomUUID() }];
}

export async function deleteView({ id }: SavedView): Promise<void> {
  await simulateSave();
  db.views = db.views.filter((view) => view.id !== id);
}
