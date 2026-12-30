import { HttpError, route } from '../../shared/mockServer';
import type { NewSavedView } from '../views/views';
import { db, find } from './database';

export const viewRoutes = [
  route('GET', '/views', ({ query }) =>
    db.views.filter(({ list }) => list === query.get('list')),
  ),
  route<NewSavedView>('POST', '/views', ({ body }) => {
    const isTaken = db.views.some(
      ({ list, name }) => list === body.list && name === body.name,
    );
    if (isTaken) {
      throw new HttpError(422, 'Another view has this name.', 'name');
    }
    db.views = [...db.views, { ...body, id: crypto.randomUUID() }];
  }),
  route('DELETE', '/views/:id', ({ id }) => {
    const view = find(db.views, (other) => other.id === id);
    db.views = db.views.filter((other) => other !== view);
  }),
];
