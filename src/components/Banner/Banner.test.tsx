import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { Banner, Button } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

test('reads out errors at once and the rest politely', async () => {
  const screen = await render(
    <>
      <Banner
        status="error"
        title="9 invoices are overdue"
        actions={<Button>View invoices</Button>}
      >
        Totalling $47K across 9 accounts.
      </Banner>
      <Banner title="Billing is read-only until 03:00 UTC" />
    </>,
  );

  await expect
    .element(screen.getByRole('alert'))
    .toMatchTextContent('9 invoices are overdue');
  await expect
    .element(screen.getByRole('status'))
    .toMatchTextContent('Billing is read-only');
  await expectAccessible(screen.container);
});
