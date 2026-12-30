import { useState, type ReactNode } from 'react';
import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import {
  Button,
  Checkbox,
  Combobox,
  DatePicker,
  DateRangePicker,
  Field,
  FileUpload,
  Input,
  RadioGroup,
  Select,
  Textarea,
  useErrorFocus,
} from 'cledger';

function Form(props: { children: (error: string | false) => ReactNode }) {
  const [showErrors, setShowErrors] = useState(false);
  const { formRef, focusFirstError } = useErrorFocus();
  return (
    <form
      ref={formRef}
      onSubmit={(event) => {
        event.preventDefault();
        setShowErrors(true);
        focusFirstError();
      }}
    >
      {props.children(showErrors && 'Fill this in.')}
      <Button type="submit">Save</Button>
    </form>
  );
}

const options = [
  { value: 'eu', label: 'EU West' },
  { value: 'us', label: 'US East' },
];

test('moves to the first error each time the check fails', async () => {
  const screen = await render(
    <Form>
      {(error) => (
        <>
          <Field label="Contact">
            <Input />
          </Field>
          <Field label="Name" error={error}>
            <Input />
          </Field>
          <Field label="Reason" error={error}>
            <Textarea />
          </Field>
        </>
      )}
    </Form>,
  );
  const save = screen.getByRole('button', { name: 'Save' });
  const name = screen.getByRole('textbox', { name: 'Name' });

  await save.click();
  await expect.element(name).toHaveFocus();

  await save.click();
  await expect.element(name).toHaveFocus();
});

test.each([
  ['Select', <Select key="control" options={options} />, 'combobox'],
  ['Combobox', <Combobox key="control" options={options} />, 'combobox'],
  ['DatePicker', <DatePicker key="control" />, 'combobox'],
  ['DateRangePicker', <DateRangePicker key="control" />, 'combobox'],
  ['RadioGroup', <RadioGroup key="control" options={options} />, 'radio'],
] as const)('moves into a %s', async (_, control, role) => {
  const screen = await render(
    <Form>
      {(error) => (
        <Field label="Region" error={error}>
          {control}
        </Field>
      )}
    </Form>,
  );

  await screen.getByRole('button', { name: 'Save' }).click();

  await expect.element(screen.getByRole(role).first()).toHaveFocus();
});

test('does not choose an option of a RadioGroup', async () => {
  const screen = await render(
    <Form>
      {(error) => (
        <Field label="Region" error={error}>
          <RadioGroup options={options} />
        </Field>
      )}
    </Form>,
  );

  await screen.getByRole('button', { name: 'Save' }).click();

  const first = screen.getByRole('radio').first();
  await expect.element(first).toHaveFocus();
  await expect.element(first).not.toBeChecked();
});

test('moves to a file upload or a checkbox', async () => {
  const screen = await render(
    <Form>
      {(error) => (
        <>
          <Field label="Contract" error={error}>
            <FileUpload />
          </Field>
          <Checkbox error={error}>I accept the terms</Checkbox>
        </>
      )}
    </Form>,
  );

  await screen.getByRole('button', { name: 'Save' }).click();

  await expect.element(screen.getByLabelText('Contract')).toHaveFocus();
});

test('skips a control that is disabled', async () => {
  const screen = await render(
    <Form>
      {(error) => (
        <>
          <Field label="Name" error={error}>
            <Input disabled />
          </Field>
          <Checkbox error={error}>I accept the terms</Checkbox>
        </>
      )}
    </Form>,
  );

  await screen.getByRole('button', { name: 'Save' }).click();

  await expect.element(screen.getByRole('checkbox')).toHaveFocus();
});
