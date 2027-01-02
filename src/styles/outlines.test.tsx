import { Checkbox, Input, RadioGroup, Switch } from 'cledger';
import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';

/** How much a colour stands out from white, as WCAG works it out. */
function contrastWithWhite(color: string) {
  const [red, green, blue] = color.match(/\d+/g)!.map((value) => {
    const part = Number(value) / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 1.05 / (0.2126 * red! + 0.7152 * green! + 0.0722 * blue! + 0.05);
}

test('has lines on controls that WCAG finds dark enough', async () => {
  const screen = await render(
    <>
      <Input aria-label="Name" />
      <Checkbox>Agree</Checkbox>
      <RadioGroup
        aria-label="Plan"
        options={[{ value: 'growth', label: 'Growth' }]}
      />
      <Switch aria-label="Alerts" />
    </>,
  );

  for (const role of ['textbox', 'checkbox', 'radio', 'switch'] as const) {
    const control = screen.getByRole(role).element();
    // The line of a text field is under the box around the input.
    const outlined =
      role === 'textbox'
        ? (control.closest('[class*=box]') ?? control)
        : control;
    expect(
      contrastWithWhite(getComputedStyle(outlined).borderBottomColor),
    ).toBeGreaterThanOrEqual(3);
  }
});
