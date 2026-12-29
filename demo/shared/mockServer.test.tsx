import { beforeEach, expect, test } from 'vitest';
import { ApiError, createClient } from './apiClient';
import { createServer, HttpError, route, setConnection } from './mockServer';

const shelf = { id: 'a/b', books: ['Emma'] };

const request = createClient(
  createServer([
    route('GET', '/shelves/:id', ({ id }) => {
      if (id !== shelf.id) throw new HttpError(404, 'No such shelf.');
      return shelf;
    }),
    route('GET', '/search', ({ query }) => query.get('q')),
    route<{ title: string }>('POST', '/books', ({ body }) => {
      if (!body.title) throw new HttpError(422, 'Enter a title.', 'title');
    }),
    route('GET', '/broken', () => {
      throw new TypeError('A mistake in the code');
    }),
  ]),
);

beforeEach(() => setConnection('instant'));

test('answers with a copy, so that changing it changes no record', async () => {
  const path = `/shelves/${encodeURIComponent(shelf.id)}`;
  const answer = await request<typeof shelf>('GET', path);
  expect(answer).toEqual(shelf);

  answer.books.push('Persuasion');
  expect(shelf.books).toEqual(['Emma']);
});

test('reads the query, and answers nothing with nothing', async () => {
  expect(await request('GET', '/search?q=tea%20%26%20milk')).toBe('tea & milk');
  expect(await request('POST', '/books', { title: 'Emma' })).toBeUndefined();
});

test('says what is wrong, and with which field', async () => {
  const error = await request('POST', '/books', { title: '' }).catch(
    (reason: unknown) => reason,
  );
  expect(error).toBeInstanceOf(ApiError);
  expect(error).toMatchObject({
    status: 422,
    message: 'Enter a title.',
    field: 'title',
  });
  await expect(request('GET', '/shelves/c')).rejects.toMatchObject({
    status: 404,
    field: undefined,
  });
});

test('knows only its own methods and paths', async () => {
  for (const [method, path] of [
    ['DELETE', '/books'],
    ['GET', '/shelves'],
    ['GET', '/shelves/a/b'],
  ] as const) {
    await expect(request(method, path)).rejects.toMatchObject({ status: 404 });
  }
});

test('doesn’t hide a mistake in the code', async () => {
  await expect(request('GET', '/broken')).rejects.toBeInstanceOf(TypeError);
});

test('fails every request, or takes its time, when told to', async () => {
  setConnection('failing');
  await expect(request('GET', '/search?q=tea')).rejects.toMatchObject({
    status: 503,
  });

  setConnection('normal');
  const start = performance.now();
  await request('GET', '/search?q=tea');
  // Timers may fire a moment early.
  expect(performance.now() - start).toBeGreaterThan(190);
});
