import { createRef, useState, type Ref } from 'react';
import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render, type RenderResult } from 'vitest-browser-react';
import { Field, FileUpload, type FileUploadProps } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

const pdf = (name: string, size = 1) =>
  new File(['x'.repeat(size)], name, {
    type: 'application/pdf',
    lastModified: 0,
  });

/** Keeps the files, as an app would. */
function Invoices({
  initial = [],
  inputRef,
  onChange,
  ...props
}: Partial<FileUploadProps> & {
  initial?: File[];
  inputRef?: Ref<HTMLInputElement>;
}) {
  const [files, setFiles] = useState(initial);
  return (
    <FileUpload
      ref={inputRef}
      aria-label="Invoices"
      {...props}
      value={files}
      onChange={(files) => {
        setFiles(files);
        onChange?.(files);
      }}
    />
  );
}

/** By its label, which the text in the area comes after. */
const getInput = (screen: RenderResult) =>
  screen.getByRole('button', { name: /^Invoices/ });

/** Sends a drag event with files, and says whether the browser's own reaction is off. */
function drag(type: 'dragover' | 'drop', target: Element, files: File[]) {
  const dataTransfer = new DataTransfer();
  for (const file of files) dataTransfer.items.add(file);
  const event = new DragEvent(type, {
    bubbles: true,
    cancelable: true,
    dataTransfer,
  });
  target.dispatchEvent(event);
  return event.defaultPrevented;
}

const names = (container: Element) =>
  [...container.querySelectorAll('li')].map(
    (row) => row.querySelector('span')!.textContent,
  );

test('takes its label, help and error from a Field', async () => {
  const field = (error?: string) => (
    <Field label="Invoices" help="PDF only." error={error}>
      <FileUpload value={[]} onChange={() => {}} />
    </Field>
  );
  const screen = await render(field());
  const input = getInput(screen);

  await expect.element(input).toHaveAccessibleDescription('PDF only.');

  await screen.rerender(field('Attach an invoice.'));
  await expect.element(input).toHaveAttribute('aria-invalid', 'true');
  await expect.element(input).toHaveAccessibleDescription('Attach an invoice.');
  await expectAccessible(screen.container);
});

test('has the text in the area in its name, after its label', async () => {
  const screen = await render(
    <>
      <Field label="Contract">
        <FileUpload value={[pdf('a.pdf')]} />
      </Field>
      <FileUpload aria-label="Invoices" multiple />
    </>,
  );
  const [contract, invoices] = screen.container.querySelectorAll('input');

  await expect
    .element(contract!)
    .toHaveAccessibleName('Contract Choose another file or drop it here');
  await expect
    .element(invoices!)
    .toHaveAccessibleName('Invoices Choose files or drop them here');
});

test('adds the chosen files to the ones already there', async () => {
  const onChange = vi.fn();
  const screen = await render(<Invoices multiple onChange={onChange} />);
  const input = getInput(screen);

  await userEvent.upload(input, [pdf('a.pdf', 2048), pdf('b.pdf')]);
  await userEvent.upload(input, pdf('c.pdf'));

  await expect.element(screen.getByText('c.pdf')).toBeVisible();
  expect(names(screen.container)).toEqual(['a.pdf', 'b.pdf', 'c.pdf']);
  await expect.element(screen.getByText('2 KB')).toBeVisible();
  expect(onChange).toHaveBeenCalledTimes(2);
  await expectAccessible(screen.container);
});

test('replaces the file when it takes only one', async () => {
  const screen = await render(<Invoices />);
  const input = getInput(screen);

  await userEvent.upload(input, pdf('a.pdf'));
  await expect.element(screen.getByText('Choose another file')).toBeVisible();
  await userEvent.upload(input, pdf('b.pdf'));

  await expect.element(screen.getByText('b.pdf')).toBeVisible();
  expect(names(screen.container)).toEqual(['b.pdf']);
});

test('takes dropped files', async () => {
  const screen = await render(<Invoices multiple />);
  const input = getInput(screen).element();

  expect(drag('dragover', input, [pdf('a.pdf')])).toBe(true);
  expect(drag('drop', input, [pdf('a.pdf'), pdf('b.pdf')])).toBe(true);

  await expect.element(screen.getByText('b.pdf')).toBeVisible();
  expect(names(screen.container)).toEqual(['a.pdf', 'b.pdf']);
});

test('takes one dropped file at a time without multiple', async () => {
  const onChange = vi.fn();
  const screen = await render(<Invoices onChange={onChange} />);
  const input = getInput(screen).element();

  drag('drop', input, [pdf('a.pdf'), pdf('b.pdf')]);

  await expect
    .element(screen.getByText('Only one file can be added.'))
    .toBeVisible();
  expect(onChange).not.toHaveBeenCalled();
});

test('turns away files of the wrong type or size, and says why', async () => {
  const screen = await render(
    <Invoices multiple accept=".pdf, image/*" maxSize={1024} />,
  );
  const input = getInput(screen).element();

  drag('drop', input, [
    pdf('UPPER.PDF', 1024),
    new File(['x'], 'photo', { type: 'image/png' }),
    new File(['x'], 'notes.txt', { type: 'text/plain' }),
    pdf('large.pdf', 1025),
  ]);

  const typeProblem = screen.getByText(
    'notes.txt is not an accepted type of file.',
  );
  await expect.element(typeProblem).toBeVisible();
  await expect
    .element(screen.getByText('large.pdf is larger than 1 KB.'))
    .toBeVisible();
  expect(names(screen.container)).toEqual(['UPPER.PDF', 'photo']);

  // The next choice starts afresh.
  drag('drop', input, [pdf('b.pdf')]);
  await expect.element(typeProblem).not.toBeInTheDocument();
});

test('removes a file and keeps the focus nearby', async () => {
  const screen = await render(
    <Invoices multiple initial={[pdf('a.pdf'), pdf('b.pdf')]} />,
  );

  await screen.getByRole('button', { name: 'Remove a.pdf' }).click();

  await expect.element(screen.getByText('a.pdf')).not.toBeInTheDocument();
  expect(names(screen.container)).toEqual(['b.pdf']);
  await expect.element(getInput(screen)).toHaveFocus();
});

test('gives a form every file, and a ref to the input', async () => {
  const ref = createRef<HTMLInputElement>();
  const screen = await render(
    <form data-testid="form">
      <Invoices inputRef={ref} multiple required name="invoices" />
    </form>,
  );
  const form = screen.getByTestId('form').element() as HTMLFormElement;
  const sent = () =>
    new FormData(form).getAll('invoices').map((file) => (file as File).name);
  expect(form.checkValidity()).toBe(false);

  await userEvent.upload(ref.current!, pdf('a.pdf'));
  await userEvent.upload(ref.current!, pdf('b.pdf'));
  await expect.poll(sent).toEqual(['a.pdf', 'b.pdf']);
  expect(form.checkValidity()).toBe(true);

  await screen.getByRole('button', { name: 'Remove a.pdf' }).click();
  await expect.poll(sent).toEqual(['b.pdf']);
});

test('keeps the files itself without a value, until the form is reset', async () => {
  const screen = await render(
    <form data-testid="form">
      <FileUpload aria-label="Invoices" name="invoices" accept=".pdf" />
      <button type="reset">Reset</button>
    </form>,
  );
  const form = screen.getByTestId('form').element() as HTMLFormElement;
  const input = getInput(screen);
  await userEvent.upload(input, pdf('a.pdf'));
  await expect.element(screen.getByText('a.pdf')).toBeVisible();
  drag('drop', input.element(), [new File(['x'], 'notes.txt')]);
  await expect.element(screen.getByText(/^notes.txt is not/)).toBeVisible();

  await screen.getByRole('button', { name: 'Reset' }).click();

  await expect.element(screen.getByText('a.pdf')).not.toBeInTheDocument();
  await expect
    .element(screen.getByText(/^notes.txt is not/))
    .not.toBeInTheDocument();
  expect((new FormData(form).get('invoices') as File).name).toBe('');
});

test('still sends the files of the app after the form is reset', async () => {
  const screen = await render(
    <form data-testid="form">
      <Invoices name="invoices" initial={[pdf('a.pdf')]} />
      <button type="reset">Reset</button>
    </form>,
  );
  const form = screen.getByTestId('form').element() as HTMLFormElement;
  const reset = new Promise((resolve) =>
    form.addEventListener('reset', resolve),
  );

  await screen.getByRole('button', { name: 'Reset' }).click();
  await reset;

  await expect.element(screen.getByText('a.pdf')).toBeVisible();
  await expect
    .poll(() => (new FormData(form).get('invoices') as File).name)
    .toBe('a.pdf');
});

test('renders without DataTransfer, as in jsdom', async () => {
  vi.stubGlobal('DataTransfer', undefined);
  try {
    const screen = await render(<Invoices initial={[pdf('a.pdf')]} />);
    await expect.element(screen.getByText('a.pdf')).toBeVisible();
    await screen.unmount();
  } finally {
    vi.unstubAllGlobals();
  }
});

test('shows how each upload is going', async () => {
  const sending = pdf('sending.pdf');
  const failed = pdf('failed.pdf');
  const screen = await render(
    <Invoices
      multiple
      initial={[pdf('sent.pdf'), sending, failed]}
      uploadState={(file) =>
        file === sending
          ? { progress: 63.6 }
          : file === failed
            ? { error: 'The upload failed.' }
            : undefined
      }
    />,
  );

  const progress = screen.getByRole('progressbar');
  await expect.element(progress).toHaveAccessibleName('Uploading sending.pdf');
  await expect.element(progress).toHaveAttribute('aria-valuenow', '64');
  await expect.element(screen.getByText('64%')).toBeVisible();
  await expect.element(screen.getByText('The upload failed.')).toBeVisible();
  await expectAccessible(screen.container);
});

test('a disabled one ignores files, but keeps the browser from opening them', async () => {
  const onChange = vi.fn();
  const upload = (
    <Invoices initial={[pdf('a.pdf')]} onChange={onChange} disabled />
  );
  const screen = await render(upload);
  const check = () => {
    const input = getInput(screen);
    const { x, y, width, height } = input.element().getBoundingClientRect();
    const area = document.elementFromPoint(x + width / 2, y + height / 2)!;
    // Browsers don't send drag events to a disabled input.
    expect(area).not.toBe(input.element());
    expect(drag('dragover', area, [pdf('b.pdf')])).toBe(true);
    expect(drag('drop', area, [pdf('b.pdf')])).toBe(true);
    expect(onChange).not.toHaveBeenCalled();
  };

  check();
  await expect
    .element(screen.getByRole('button', { name: 'Remove a.pdf' }))
    .toBeDisabled();

  await screen.rerender(
    <fieldset disabled>
      <Invoices onChange={onChange} />
    </fieldset>,
  );
  check();
});

test('leaves out a file that is already in the list', async () => {
  const onChange = vi.fn();
  const screen = await render(
    <Invoices multiple initial={[pdf('march.pdf')]} onChange={onChange} />,
  );
  const input = getInput(screen).element();

  drag('drop', input, [pdf('march.pdf'), pdf('april.pdf')]);
  await expect.poll(() => onChange).toHaveBeenCalled();
  expect(onChange.mock.lastCall![0].map((file: File) => file.name)).toEqual([
    'march.pdf',
    'april.pdf',
  ]);
  await expect
    .element(screen.getByText('march.pdf is already in the list.'))
    .toBeVisible();

  // The same name with other contents is another file.
  drag('drop', input, [pdf('march.pdf', 2)]);
  expect(onChange.mock.lastCall![0]).toHaveLength(3);
});
