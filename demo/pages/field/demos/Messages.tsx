import { Field, Input } from 'cledger';

export function Messages() {
  return (
    <>
      <Field label="Provider name" help="Shown on the sign-in screen.">
        <Input defaultValue="Okta" />
      </Field>
      <Field label="Metadata URL" required error="Endpoint returned 404.">
        <Input defaultValue="https://meridian.okta.com/app/exk1" />
      </Field>
      <Field
        label="Signing certificate"
        warning="Expires in 21 days. Rotate it before 22 Sep 2026."
      >
        <Input defaultValue="meridian-prod.pem" />
      </Field>
    </>
  );
}
