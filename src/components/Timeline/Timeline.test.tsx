import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { Timeline, type TimelineItem } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

const event = (title: string, date: string, time: string): TimelineItem => ({
  title,
  by: 'A. Whitfield',
  date,
  time,
});

const events = [
  event('Paid', '31 Aug 2026', '14:20'),
  event('Opened', '31 Aug 2026', '14:05'),
  event('Sent', '30 Aug 2026', '14:02'),
  event('Written', '30 Aug 2026', '13:58'),
];

const colorOf = (element: Element) => getComputedStyle(element).color;

const markColors = (container: Element) =>
  [...container.querySelectorAll('li > span:empty')].map(
    (mark) => getComputedStyle(mark, '::before').backgroundColor,
  );

test('lists the events of each day under its date', async () => {
  const screen = await render(<Timeline items={events} />);

  const titlesOf = (date: string) =>
    [
      ...screen
        .getByRole('list', { name: date })
        .element()
        .querySelectorAll('li'),
    ].map((item) => item.textContent);
  expect(titlesOf('31 Aug 2026')).toEqual([
    '14:20PaidA. Whitfield',
    '14:05OpenedA. Whitfield',
  ]);
  expect(titlesOf('30 Aug 2026')).toEqual([
    '14:02SentA. Whitfield',
    '13:58WrittenA. Whitfield',
  ]);
  await expectAccessible(screen.container);
});

test('fades over the two latest events, on any day', async () => {
  const screen = await render(<Timeline items={events} />);
  const [first, second, third, fourth] = markColors(screen.container);
  expect(new Set([first, second, third]).size).toBe(3);
  expect(fourth).toBe(third);

  const [paid, opened, sent, written] = events.map(({ title }) =>
    colorOf(screen.getByText(title as string).element()),
  );
  expect(new Set([paid, opened, sent]).size).toBe(3);
  expect(written).toBe(sent);

  // The second latest event can also be the first of its day.
  await screen.rerender(<Timeline items={events.slice(1)} />);
  expect(markColors(screen.container)).toEqual([first, second, third]);
});

test('marks a problem in red and says what it was', async () => {
  const failed = { ...events[3]!, problem: 'denied' };
  const screen = await render(
    <Timeline items={[...events.slice(0, 3), failed]} />,
  );

  const problem = screen.getByText('denied', { exact: true });
  await expect.element(problem).toBeVisible();
  expect(markColors(screen.container)[3]).toBe(colorOf(problem.element()));
  await expectAccessible(screen.container);
});

test('lines up the marks of all days when times differ in length', async () => {
  const screen = await render(
    <Timeline
      items={[
        event('Paid', '31 Aug 2026', '2:20 PM'),
        event('Sent', '30 Aug 2026', '11:02 AM'),
      ]}
    />,
  );
  const lefts = [...screen.container.querySelectorAll('li > span:empty')].map(
    (mark) => mark.getBoundingClientRect().left,
  );
  expect(lefts[0]).toBe(lefts[1]);
});

test('keeps its height when events replace the bars', async () => {
  const today = events.slice(0, 2);
  const heightOf = () =>
    screen.container.firstElementChild!.getBoundingClientRect().height;

  const screen = await render(<Timeline items={[]} loading loadingItems={2} />);
  const loadingHeight = heightOf();
  expect(screen.getByRole('listitem').elements()).toHaveLength(0);

  await screen.rerender(<Timeline items={today} />);
  expect(heightOf()).toBe(loadingHeight);
});

test('says when there is nothing to show', async () => {
  const screen = await render(<Timeline items={[]} />);
  await expect.element(screen.getByText('No activity')).toBeVisible();

  await screen.rerender(<Timeline items={[]} empty="Nothing since Monday." />);
  await expect.element(screen.getByText('Nothing since Monday.')).toBeVisible();
  expect(screen.getByRole('list').elements()).toHaveLength(0);
});
