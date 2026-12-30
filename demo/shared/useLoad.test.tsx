import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { reloadScreen, useLoad } from './useLoad';

/** A load that is answered by hand, in any order. */
function answerByHand() {
  const waiting: { page: number; answer: (text: string | Error) => void }[] =
    [];
  const load = (page: number) =>
    new Promise<string>((resolve, reject) => {
      const answer = (text: string | Error) =>
        typeof text === 'string' ? resolve(text) : reject(text);
      waiting.push({ page, answer });
    });
  return { load, waiting };
}

function Page(props: {
  page: number;
  load: (page: number) => Promise<string>;
}) {
  const { page, load } = props;
  const { data, latestData, error, isLoading, retry } = useLoad(
    () => load(page),
    [page],
  );
  return (
    <>
      <p>Now: {isLoading ? 'loading' : (error?.message ?? data)}</p>
      <p>Latest: {latestData ?? 'none'}</p>
      <button onClick={retry}>Try again</button>
    </>
  );
}

test('ignores an older answer that arrives after a newer one', async () => {
  const { load, waiting } = answerByHand();
  const screen = await render(<Page page={1} load={load} />);
  waiting[0]!.answer('one');
  await expect.element(screen.getByText('Now: one')).toBeVisible();

  await screen.rerender(<Page page={2} load={load} />);
  await expect.element(screen.getByText('Now: loading')).toBeVisible();
  await expect.element(screen.getByText('Latest: one')).toBeVisible();
  await screen.rerender(<Page page={3} load={load} />);
  expect(waiting.map(({ page }) => page)).toEqual([1, 2, 3]);

  waiting[2]!.answer('three');
  await expect.element(screen.getByText('Now: three')).toBeVisible();
  waiting[1]!.answer('two');
  await new Promise((resolve) => setTimeout(resolve, 50));
  await expect.element(screen.getByText('Now: three')).toBeVisible();
  await expect.element(screen.getByText('Latest: three')).toBeVisible();
});

test('tries again after an error, and keeps what it has if a reload fails', async () => {
  const { load, waiting } = answerByHand();
  const screen = await render(<Page page={1} load={load} />);
  waiting[0]!.answer(new Error('no luck'));
  await expect.element(screen.getByText('Now: no luck')).toBeVisible();

  await screen.getByRole('button', { name: 'Try again' }).click();
  await expect.element(screen.getByText('Now: loading')).toBeVisible();
  waiting[1]!.answer('one');
  await expect.element(screen.getByText('Now: one')).toBeVisible();

  const reloaded = reloadScreen();
  waiting[2]!.answer(new Error('no luck'));
  await reloaded;
  await expect.element(screen.getByText('Now: one')).toBeVisible();
});
