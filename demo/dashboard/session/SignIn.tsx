import { useState } from 'react';
import { Banner, Button, Field, Input } from 'cledger';
import { signIn } from '../api/api';
import { fieldError, useChange } from '../api/useChange';
import { openScreen } from '../screens';
import type { Session } from './session';

/** Signs in as any member of the example. Nothing else is checked. */
export function SignIn({ workspace }: { workspace: Session['workspace'] }) {
  const { singleSignOn, providerName } = workspace;
  const [email, setEmail] = useState('a.whitfield@meridian.example');
  const enter = useChange(async () => {
    await signIn(email);
    // Before the app is back, so that it doesn't show the last screen first.
    openScreen('overview');
  });

  return (
    <main className="session" tabIndex={-1}>
      <form
        className="sign-in"
        onSubmit={(event) => {
          event.preventDefault();
          enter.mutate();
        }}
      >
        <div>
          <h1>Sign in to Meridian</h1>
          <p>Accounts, billing, usage and support in one place.</p>
        </div>
        <Field label="Work email" required error={fieldError(enter.error)}>
          <Input
            type="email"
            autoComplete="off"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (enter.isError) enter.reset();
            }}
          />
        </Field>
        <Button type="submit" variant="primary" loading={enter.isPending}>
          {singleSignOn ? `Continue with ${providerName}` : 'Email me a link'}
        </Button>
        <Banner
          status="info"
          title="This is an example"
          description="Any address from Users & roles works, and the role decides which screens open. Try s.nakamura@meridian.example, who can’t open Billing."
        />
      </form>
    </main>
  );
}
